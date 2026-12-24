package net.koma.bridge;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import org.bukkit.Bukkit;
import org.bukkit.Statistic;
import org.bukkit.entity.Player;
import org.bukkit.event.EventHandler;
import org.bukkit.event.Listener;
import org.bukkit.event.player.PlayerJoinEvent;
import org.bukkit.event.player.PlayerQuitEvent;
import org.bukkit.plugin.java.JavaPlugin;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.util.HexFormat;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CompletableFuture;

/**
 * KOMA Bridge sends minimal, server-authoritative player data and dispatches
 * explicitly configured product-delivery commands. All HTTP requests use
 * timestamped HMAC-SHA256 signatures; the shared secret never leaves the server.
 */
public final class KomaBridge extends JavaPlugin implements Listener {
    private HttpClient http;
    private String endpoint;
    private String deliveryPullEndpoint;
    private String deliveryAckEndpoint;
    private String secret;
    private int requestTimeoutSeconds;

    @Override
    public void onEnable() {
        saveDefaultConfig();
        endpoint = getConfig().getString("backend-url", "").trim();
        deliveryPullEndpoint = getConfig().getString("delivery-pull-url", "").trim();
        deliveryAckEndpoint = getConfig().getString("delivery-ack-url", "").trim();
        secret = getConfig().getString("shared-secret", "").trim();
        int connectTimeout = Math.max(2, getConfig().getInt("connect-timeout-seconds", 5));
        requestTimeoutSeconds = Math.max(2, getConfig().getInt("request-timeout-seconds", 8));
        if (endpoint.isBlank() || deliveryPullEndpoint.isBlank() || deliveryAckEndpoint.isBlank() || secret.length() < 32 || secret.startsWith("CHANGE_ME")) {
            getLogger().severe("Bridge is not configured. Set all API URLs and a unique 32+ character shared-secret in config.yml.");
            getServer().getPluginManager().disablePlugin(this);
            return;
        }
        http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(connectTimeout)).build();
        getServer().getPluginManager().registerEvents(this, this);
        int interval = Math.max(60, getConfig().getInt("sync-interval-seconds", 300));
        int deliveryInterval = Math.max(30, getConfig().getInt("delivery-poll-interval-seconds", 60));
        getServer().getScheduler().runTaskTimer(this, this::syncOnlinePlayers, 40L, interval * 20L);
        getServer().getScheduler().runTaskTimerAsynchronously(this, this::pollDeliveries, 80L, deliveryInterval * 20L);
        getLogger().info("KOMA Bridge enabled. Stats sync: " + interval + "s; delivery poll: " + deliveryInterval + "s.");
    }

    @Override
    public void onDisable() {
        secret = null;
    }

    @EventHandler
    public void onJoin(PlayerJoinEvent event) {
        Bukkit.getScheduler().runTaskLater(this, () -> sendPlayer(event.getPlayer(), "PLAYER_JOIN", true), 40L);
    }

    @EventHandler
    public void onQuit(PlayerQuitEvent event) {
        sendPlayer(event.getPlayer(), "PLAYER_QUIT", false);
    }

    private void syncOnlinePlayers() {
        for (Player player : Bukkit.getOnlinePlayers()) sendPlayer(player, "PLAYER_SYNC", true);
    }

    private void sendPlayer(Player player, String eventType, boolean online) {
        if (!isEnabled()) return;
        String username = escape(player.getName());
        String uuid = player.getUniqueId().toString();
        long playtimeSeconds = Math.max(0L, player.getStatistic(Statistic.PLAY_ONE_MINUTE) / 20L);
        int kills = Math.max(0, player.getStatistic(Statistic.PLAYER_KILLS));
        int deaths = Math.max(0, player.getStatistic(Statistic.DEATHS));
        String body = "{" +
                "\"eventId\":\"koma-" + UUID.randomUUID() + "\"," +
                "\"eventType\":\"" + eventType + "\"," +
                "\"player\":{" +
                "\"username\":\"" + username + "\"," +
                "\"uuid\":\"" + uuid + "\"," +
                "\"playtimeSecs\":" + playtimeSeconds + "," +
                "\"kills\":" + kills + "," +
                "\"deaths\":" + deaths + "," +
                "\"online\":" + online +
                "}}";
        postSigned(endpoint, body);
    }

    private void pollDeliveries() {
        if (!isEnabled()) return;
        postSignedWithResponse(deliveryPullEndpoint, "{\"limit\":10}").thenAccept(response -> {
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                getLogger().warning("Delivery pull returned HTTP " + response.statusCode() + ".");
                return;
            }
            try {
                JsonObject root = JsonParser.parseString(response.body()).getAsJsonObject();
                JsonArray jobs = root.getAsJsonArray("jobs");
                if (jobs == null) return;
                for (JsonElement element : jobs) {
                    JsonObject job = element.getAsJsonObject();
                    String id = job.get("id").getAsString();
                    String player = job.get("username").getAsString();
                    String slug = job.get("productSlug").getAsString();
                    int quantity = job.get("quantity").getAsInt();
                    Bukkit.getScheduler().runTask(this, () -> executeDelivery(id, player, slug, quantity));
                }
            } catch (Exception error) {
                getLogger().warning("Could not parse delivery response: " + error.getClass().getSimpleName());
            }
        }).exceptionally(error -> {
            getLogger().warning("Delivery poll failed: " + error.getClass().getSimpleName());
            return null;
        });
    }

    private void executeDelivery(String jobId, String username, String productSlug, int quantity) {
        List<String> commands = getConfig().getStringList("delivery-commands." + productSlug);
        if (commands.isEmpty()) {
            acknowledgeDelivery(jobId, false, "No delivery command is configured for product slug: " + productSlug);
            return;
        }
        boolean success = true;
        for (String template : commands) {
            String command = template.replace("{player}", username).replace("{quantity}", Integer.toString(quantity)).trim();
            if (command.isBlank() || !Bukkit.dispatchCommand(Bukkit.getConsoleSender(), command)) success = false;
        }
        acknowledgeDelivery(jobId, success, success ? "Delivered by KOMA Bridge." : "One or more configured server commands failed.");
    }

    private void acknowledgeDelivery(String jobId, boolean success, String message) {
        String body = "{\"jobId\":\"" + escape(jobId) + "\",\"status\":\"" + (success ? "DELIVERED" : "FAILED") + "\",\"message\":\"" + escape(message) + "\"}";
        postSigned(deliveryAckEndpoint, body);
    }

    private void postSigned(String targetEndpoint, String body) {
        postSignedWithResponse(targetEndpoint, body).thenAccept(response -> {
            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                getLogger().warning("Website request returned HTTP " + response.statusCode() + ". Check website and Bridge logs.");
            }
        }).exceptionally(error -> {
            getLogger().warning("Website request failed: " + error.getClass().getSimpleName());
            return null;
        });
    }

    private CompletableFuture<HttpResponse<String>> postSignedWithResponse(String targetEndpoint, String body) {
        try {
            String timestamp = Long.toString(System.currentTimeMillis());
            String signature = hmacSha256(secret, timestamp + "." + body);
            HttpRequest request = HttpRequest.newBuilder(URI.create(targetEndpoint))
                    .timeout(Duration.ofSeconds(requestTimeoutSeconds))
                    .header("Content-Type", "application/json")
                    .header("User-Agent", "KOMA-Bridge/1.0")
                    .header("X-Koma-Timestamp", timestamp)
                    .header("X-Koma-Signature", signature)
                    .POST(HttpRequest.BodyPublishers.ofString(body, StandardCharsets.UTF_8))
                    .build();
            return http.sendAsync(request, HttpResponse.BodyHandlers.ofString());
        } catch (Exception error) {
            return CompletableFuture.failedFuture(error);
        }
    }

    private static String hmacSha256(String key, String message) throws Exception {
        Mac mac = Mac.getInstance("HmacSHA256");
        mac.init(new SecretKeySpec(key.getBytes(StandardCharsets.UTF_8), "HmacSHA256"));
        return HexFormat.of().formatHex(mac.doFinal(message.getBytes(StandardCharsets.UTF_8)));
    }

    private static String escape(String value) {
        return value.replace("\\", "\\\\").replace("\"", "\\\"")
                .replace("\n", "\\n").replace("\r", "\\r");
    }
}

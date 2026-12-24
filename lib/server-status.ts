export type MinecraftStatus = {
  configured: boolean;
  online: boolean | null;
  host: string | null;
  port: number;
  players?: { online: number; max: number; sample: { name: string; uuid?: string }[] };
  version?: string;
  latencyMs?: number;
  motd?: string;
  checkedAt: string;
  error?: string;
};

export async function getMinecraftStatus(): Promise<MinecraftStatus> {
  let host = process.env.MINECRAFT_SERVER_HOST?.trim();
  let port = Number(process.env.MINECRAFT_SERVER_PORT || 25565);
  let configuredVersion = process.env.MINECRAFT_SERVER_VERSION || '';
  try {
    const { prisma } = await import('@/lib/prisma');
    const rows = await prisma.siteSetting.findMany({ where: { key: { in: ['serverHost', 'serverPort', 'serverVersion'] } } });
    const config = Object.fromEntries(rows.map((row) => [row.key, row.value]));
    if (typeof config.serverHost === 'string' && config.serverHost.trim()) host = config.serverHost.trim();
    if (typeof config.serverPort === 'number') port = config.serverPort;
    if (typeof config.serverVersion === 'string') configuredVersion = config.serverVersion;
  } catch { /* Database is optional for the public status endpoint; environment remains the fallback. */ }
  const checkedAt = new Date().toISOString();
  if (!host) {
    return { configured: false, online: null, host: null, port, checkedAt, error: 'Minecraft server host is not configured.' };
  }
  try {
    const url = `https://api.mcstatus.io/v2/status/java/${encodeURIComponent(host)}:${port}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(6500), cache: 'no-store' });
    if (!response.ok) throw new Error(`Status provider returned HTTP ${response.status}.`);
    const payload = await response.json();
    const online = Boolean(payload.online);
    return {
      configured: true,
      online,
      host,
      port,
      ...(online ? {
        players: {
          online: Number(payload.players?.online ?? 0),
          max: Number(payload.players?.max ?? 0),
          sample: Array.isArray(payload.players?.list) ? payload.players.list.slice(0, 12).map((p: { name_clean?: string; name?: string; uuid?: string }) => ({ name: p.name_clean || p.name || 'Player', uuid: p.uuid })) : []
        },
        version: payload.version?.name_clean || payload.version?.name || configuredVersion || 'Unknown',
        latencyMs: typeof payload.round_trip === 'number' ? Math.round(payload.round_trip) : undefined,
        motd: payload.motd?.clean?.join(' ') || undefined
      } : {
        version: configuredVersion || undefined
      }),
      checkedAt
    };
  } catch (error) {
    return {
      configured: true,
      online: null,
      host,
      port,
      checkedAt,
      error: error instanceof Error ? error.message : 'Unable to query Minecraft server status.'
    };
  }
}

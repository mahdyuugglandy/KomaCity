# KOMA — Premium Minecraft Network Website

A dark, purple-lit Next.js App Router website for a Minecraft network. The project includes a cinematic responsive homepage, scroll experience, account system, store catalog, player profiles, leaderboard, news, rules, FAQ, support tickets, role-protected admin APIs, PostgreSQL/Prisma models, and an optional Paper/Spigot Bridge plugin.

> **Production note:** This repository is a working application foundation, not a deployed Minecraft network. The actual Minecraft host, payment provider, email delivery, production database, and server-side delivery commands must be configured for a live launch. The application intentionally does not invent player counts, payment confirmations, or purchased ownership.

## Stack

- Next.js 16.5.3 / React 19 / TypeScript
- Tailwind CSS 4 + custom component CSS
- Framer Motion, Lucide React
- PostgreSQL + Prisma 7 + `@prisma/adapter-pg`
- Argon2id password hashing, opaque HttpOnly database sessions
- Paper plugin (`KomaBridge`) for signed, server-authoritative player-stat sync

## Local setup

Requirements: Node.js 20.9+ (Node 22 LTS recommended), PostgreSQL 15+, and (to build the Bridge) Java 21 + Maven.

1. Install dependencies:

   ```bash
   npm install
   ```

2. Create a PostgreSQL database named `koma`, copy `.env.example` to `.env`, and set `DATABASE_URL`, `SESSION_SECRET`, and the initial owner credentials. Generate secrets instead of keeping the example values:

   ```bash
   openssl rand -base64 48
   openssl rand -hex 32
   ```

3. Generate the Prisma client and create the schema:

   ```bash
   npm run db:generate
   npm run db:migrate -- --name init
   npm run db:seed
   ```

   The seed command creates the owner account only when the configured email does not exist. If the account already exists, it promotes that account to `OWNER` without changing its password.

4. Start the application:

   ```bash
   npm run dev
   ```

   Open `http://localhost:3000`.

5. Before production, build and run:

   ```bash
   npm run typecheck
   npm run build
   npm start
   ```


## GitHub and online preview

This is a full-stack Next.js application (API routes, authentication, PostgreSQL, and Prisma). **GitHub stores the source code; GitHub Pages cannot host the complete application.** Use the included GitHub Pages preview to see the visual homepage, or deploy the full Next.js application to Vercel to run its server-side features.

### Push from Windows PowerShell

Run these commands from the project folder after the first successful dependency install has created `package-lock.json`:

```powershell
git init -b main
git add .
git status
git commit -m "Initial KOMA website"
git remote add origin https://github.com/YOUR-USERNAME/koma-website.git
git push -u origin main
```

Create an empty repository on GitHub first, then replace the remote URL above with its HTTPS URL. Check `git status` before committing: `.env`, `.env.local`, `node_modules`, `.next`, and build output are ignored. Never force-add secrets.

### See the visual preview on GitHub Pages

A self-contained homepage preview is included in `docs/`. It reuses KOMA's visual styling and includes the animated hero, navigation, section reveals, scroll progress, back-to-top button, mobile menu, and copy-IP interaction. It lets you preview the design from GitHub Pages without installing npm dependencies on your PC.

**Important:** GitHub Pages serves only the static visual preview in `docs/`. It does not run the Next.js backend, API routes, authentication, PostgreSQL, checkout, admin APIs, or live Minecraft status. Those full-stack features require the Next.js server deployment described below. The preview deliberately shows an unconfigured server state instead of fake player counts.

1. Push the repository to its `main` or `master` branch.
2. On GitHub, open **Settings → Pages**.
3. Under **Build and deployment → Source**, select **GitHub Actions**.
4. The workflow `.github/workflows/pages.yml` publishes the `docs/` folder automatically after a push. Open the **Actions** tab and wait for **Deploy KOMA visual preview to GitHub Pages** to finish successfully.
5. Open **Settings → Pages → Visit site**. The URL is usually `https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/` for a project repository.

Future changes to `docs/` are published automatically after pushing. GitHub notes that a published update can take several minutes to become available.

### Deploy the complete full-stack website with Vercel

1. Sign in to Vercel with GitHub and choose **Add New → Project**.
2. Import the KOMA repository. Keep the detected Next.js framework settings and the default build command (`npm run build`).
3. Create a PostgreSQL database (for example, on Neon or Supabase) and add the production environment variables from `.env.example` in the Vercel project settings. At minimum, set `DATABASE_URL` and a newly generated `SESSION_SECRET`; also set the real Minecraft host/port and the Bridge secret before enabling those integrations. Never use the example secrets in production.
4. Deploy. For database schema changes, run `npm run db:deploy` against the production database as part of your release process.

The site will be available at the Vercel URL after a successful deployment. Each push to the connected production branch triggers a new deployment. Preview deployments are created for pull requests.

### Run it on this PC

```powershell
npm run dev
```

Then open `http://localhost:3000`. The public homepage can render without a configured database, but database-backed features (accounts, store administration, tickets, and statistics) require PostgreSQL and the `.env` values. The live server widget uses the configured Minecraft host and reports an unavailable/unconfigured state rather than inventing player counts.

### If `npm install` is slow on Windows

The first install downloads Next.js, Prisma, React, and native Argon2 binaries. It may take several minutes on a slow connection. Use:

```powershell
npm install --no-audit --no-fund
```

Do not run a second install while the first is still active. If it makes no progress for several minutes, cancel with `Ctrl+C`, check `node -v` (Node 22 is recommended), then run `npm install --verbose --no-audit --no-fund` to identify whether it is waiting on the npm registry or a native package. Keep the generated `package-lock.json` and commit it; future installs should use `npm ci --no-audit --no-fund`.

## Minecraft status

Set these server-side environment variables:

```env
MINECRAFT_SERVER_HOST="play.example.net"
MINECRAFT_SERVER_PORT="25565"
MINECRAFT_SERVER_VERSION=""
```

`GET /api/server/status` queries the actual Java server through the public `mcstatus.io` status endpoint. It returns an unconfigured state when no host is set, and an unavailable state when the status provider cannot be reached. It does not substitute sample player counts. The homepage polls the endpoint every 30 seconds.

The admin settings API stores the website's server connection settings in PostgreSQL. The current status reader prefers those stored values when available and falls back to environment variables.

## KOMA Bridge (Paper)

The plugin source is in `bridge/`. It synchronizes online player UUIDs and basic server-authoritative statistics using signed HTTP requests.

1. Build the jar:

   ```bash
   cd bridge
   mvn package
   ```

2. Copy `bridge/target/koma-bridge-1.0.0.jar` to the Paper server's `plugins/` directory and start the server once.
3. Edit `plugins/KomaBridge/config.yml`:

   ```yaml
   backend-url: "https://YOUR-DOMAIN/api/bridge/sync"
   shared-secret: "SAME_RANDOM_32_PLUS_CHARACTER_VALUE_AS_BRIDGE_SHARED_SECRET"
   sync-interval-seconds: 300
   ```

4. Set the exact same secret in the website's `BRIDGE_SHARED_SECRET`. Restart Paper.

The API signs `timestamp + "." + rawBody` using HMAC-SHA256. It rejects timestamps older than 60 seconds and deduplicates event IDs. Never expose the Bridge secret in client-side code or a public repository.

### Current Bridge coverage

- UUID and username association
- Online-player synchronization
- Playtime, kills, deaths, and last-seen data
- Event signing, timestamp checks, and duplicate protection

Wins, economy balance, ranks, achievements, and purchase-command delivery need to be mapped to the exact plugins/data format running on your server. The website does not guess those values.

## Store and payments

Products are database-backed and can be added from `/admin` → Store products. Prices are stored in integer minor units (for example, `1299` = USD 12.99), and checkout recalculates all prices from PostgreSQL.

The payment adapter in `lib/payment.ts` is intentionally fail-closed. Configure a real gateway that supports your operating country and implement its server-to-server create-payment call plus signed webhook verification before enabling payments. A successful browser redirect must never set an order to `PAID`. A verified webhook must validate provider signature, order number, amount, currency, and event id before inventory is granted.

No payment provider was selected in the brief, so no provider-specific credentials or fake success path are included.

## Authentication and security

- Passwords are hashed with Argon2id.
- Sessions use random opaque tokens; only SHA-256 token hashes are stored in PostgreSQL.
- Session cookies are HttpOnly, SameSite=Lax, and Secure in production.
- Admin and staff endpoints enforce roles on the server.
- Product price, catalog availability, cart quantities, and order ownership are validated server-side.
- Admin writes are recorded in `AuditLog` for supported operations.
- Bridge traffic is HMAC-signed and time-bounded.

Before public launch, add a production rate limiter (Redis or an edge/WAF layer), email verification and password-reset delivery, CSRF/origin checks for any cookie-authenticated cross-site deployment, attachment storage/scanning for support, and monitoring/backup policies.

## Main routes

- `/` — homepage and live server widget
- `/store` — database-backed store and cart
- `/login`, `/register`, `/account` — authentication and player account
- `/player/[username]` — public Minecraft player profile
- `/leaderboard` — verified database statistics
- `/news`, `/news/[slug]` — published announcements
- `/rules`, `/faq`, `/support`, `/staff`
- `/admin` — role-protected operations view and product/server settings

## API overview

- `GET /api/server/status`
- `POST /api/auth/register`, `/api/auth/login`, `/api/auth/logout`
- `GET /api/me`, `/api/account/orders`, `/api/account/inventory`
- `GET /api/store/products`, `POST /api/checkout`
- `GET /api/leaderboard`, `GET /api/news`
- `GET/POST /api/tickets`, `POST /api/tickets/[id]/messages`
- `/api/admin/*` — role-protected admin operations
- `POST /api/bridge/sync` — HMAC-authenticated Minecraft Bridge endpoint

## Important launch checklist

- [ ] Configure a real PostgreSQL database and strong secrets.
- [ ] Set the public site URL and actual Minecraft host/port.
- [ ] Build and install KomaBridge on the Paper server.
- [ ] Map KOMA Bridge fields to your economy, permissions, wins, and achievements plugins.
- [ ] Select a payment gateway supported in your jurisdiction and implement create-payment + signed webhooks + delivery queue.
- [ ] Configure email verification, password reset, and support notifications.
- [ ] Set up rate limiting, HTTPS, backups, monitoring, and log retention.
- [ ] Review final server-specific rules and legal policies before opening registrations.

## License and Minecraft trademark

Project source is provided as a starter implementation for the KOMA network. Minecraft is a trademark of Mojang Studios. This project is not affiliated with or endorsed by Mojang or Microsoft.

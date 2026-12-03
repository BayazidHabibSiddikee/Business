# Software distribution business — working plan

## Goal

- Sell/distribute installers customers install themselves: **AppImage, .deb (Linux), .exe, .msi (Windows)**, more later.
- No hosted application instances. The website manages **users, licenses, products and downloads**.
- **Mailflare** handles support and transactional email.
- First app to package: **Sword-CLI**. FluidSim is deferred (no repo found under the GitHub account).

## Current state

- `mailflare/` populated from the GitHub tarball (`git clone` was too slow on this connection).
- `.env.docker` created from the example with `APP_URL=http://localhost:3000`.
- Prebuilt GHCR image pull running in background.
- Website stack chosen: **Next.js + SQLite (local) / PostgreSQL (production)**.

## Phase 1 — Mailflare (container running)

1. Container is up and healthy: `docker compose -f docker-compose.image.yml ps`
   - Web/JMAP: `http://localhost:3000`, SMTP inbound: port 25.
   - 108 migrations applied; `/setup` returns HTTP 200.
2. Open `http://localhost:3000/setup`, create admin account.
3. Configure an outbound sending provider before sending real mail (Resend / Amazon SES / Cloudflare Email Sending / any SMTP relay). Receiving needs a domain pointed at this host (or Cloudflare Email Routing).
4. Optional: put behind reverse proxy and set `TRUST_PROXY=1`, `APP_URL=https://mail.<domain>`.

## Phase 2 — Business website

- **Now live:** `site/` — dependency-free static marketing site. Deploy as-is; set `WAITLIST_ENDPOINT` in `site/app.js` first.
- **Full strategy:** see `BUSINESS_PLAN.md` (positioning, ICP, funnel, pricing, channels, 90-day roadmap, metrics, risks).
- **Phase 2b (Next.js):** App Router, Drizzle ORM, SQLite locally / Postgres in production, Auth.js or Better Auth for accounts, payment webhook from Stripe or Lemon Squeezy.
  - Public: product catalog, product detail (screenshots, features, changelog), pricing, docs/download instructions.
  - Account area: orders, license keys, download history, devices, invoices.
  - Admin area: products, releases/artifacts, users, orders, email templates.
  - Downloads: license-gated; signed URLs only. Never expose artifacts to anonymous users.
  - License keys: Ed25519-signed keys containing product + entitlements + expiry; apps validate offline.

## Phase 3 — Packaging pipeline (on hold)

Do not touch Sword-CLI — the user is actively developing it. The pipeline below is planned, not started.

- GitHub Actions matrix producing artifacts per release:
  - Linux: AppImage + `.deb` (+ Flatpak later)
  - Windows: NSIS `.exe` + WiX `.msi`
  - macOS (optional): `.dmg` / `.pkg` (requires a Mac runner and signing)
- Artifacts attached to GitHub Releases and synced to website storage.
- Sword-CLI note: TypeScript/Node CLI — need to inspect the repo before choosing between a compiled single binary (`pkg`/`nexe`/Node SEA) and a launcher script plus bundled runtime.

## Open decisions

- Payment provider and pricing model (one-time vs subscription).
- License strictness: offline validation only, or per-device online activation.
- Domain and hosting for the website.
- Final list of the 5–6 apps (candidates: Sword-CLI, SwordFM, SwordFish, SwordNote, SwordForge, SwordWM).
- FluidSim source, when revisited.

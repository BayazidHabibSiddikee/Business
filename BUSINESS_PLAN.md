# SwordCLI — customer acquisition & business plan

_Working document. Grounded in `/home/bayazid/Documents/Characters` (README, PROJECT.md, docs/COMPARISON.md, docs/current_state.md). No files in the Characters project were modified._

## 1. Positioning

**One line:** A local-first AI coding assistant that lives in your terminal, routes between providers, calls real tools over MCP, and can put several specialist agents on one problem.

**Category:** Developer tools / AI coding assistant / CLI. Not a chatbot, not a hosted platform.

**Positioning statement:** For developers who work in a terminal and don't want to paste their codebase into a browser, SwordCLI is an AI assistant that works where the code already is — with approval gates, persistent sessions, MCP tools and multi-agent teamwork. Unlike browser-based assistants, it is local-first, provider-agnostic and MIT licensed.

**Proof points already true in the codebase:**
- Multi-provider routing with a free built-in fallback (g4f), plus OpenAI-compatible endpoints and local models.
- Native MCP client (`sword mcp add/list/test`).
- Hybrid RAG: BM25 + TF-IDF cosine + FTS5; DuckDuckGo web search.
- Ten personas; four engineering specialists with 26–28 tools each.
- Approval gates with path validation, unified diffs, session-scoped grants, loop detection and declared degraded mode.
- 330+ regression tests, MIT license, Node.js 22+.
- Optional self-hosted companion stack (Express + SQLite + React UI).

**Do not claim (yet):** signed production installers, hosted governance/audit dashboards, auto-update, Windows/macOS support, SLA. Those are on the roadmap, not shipped.

## 2. Who we're selling to

| Segment | Pain | Why SwordCLI wins |
|---|---|---|
| Independent developers | Can't afford several AI subscriptions; hate context switching | Free fallback, local-first, one CLI for everything |
| AI / agent engineers | Need MCP and multi-agent orchestration in a real workflow | Native MCP client, `/team`, LangGraph-based personas |
| Embedded / robotics students and engineers | Work across C++, Python, CAD scripts; need tool execution without cloud | Local execution, tool approvals, no hosted dependency |
| Small teams / tech leads | Want shared conventions without giving up developer control | Shared personas and routines (Team tier), local data |

**Primary beachhead:** independent developers and AI engineers who already use a terminal daily. Embedded/robotics is a supporting story, not the headline — consistent with the Fiverr positioning (Software & AI Developer first).

## 3. Funnel

```
Search / GitHub / community post
        ↓
Marketing site (business/site) — hero, real screenshots, demo video
        ↓
   Two CTAs:  "View on GitHub" (free)  |  "Join waitlist" (Pro)
        ↓
Waitlist capture  →  confirmation email  →  nurture (release notes, tips)
        ↓
Installer release  →  download  →  first-run guide  →  active user
        ↓
Feedback / issue  →  testimonial / case study  →  referral
```

The site is built to convert at two points: a low-friction GitHub visit for the open-source crowd, and an email capture for people who want packaged installers and support.

## 4. Offer & pricing

| Tier | Price | What it is | Status |
|---|---|---|---|
| Community | $0 | Full MIT-licensed CLI | Live |
| Pro | TBA | Packaged installers (AppImage, .deb, .exe, .msi), signed updates, docs, priority support | Waitlist — price set with early users |
| Team | Custom | Shared personas/routines, central policy and audit trail, onboarding | Waitlist |

**Rule:** never put core features behind a paywall. The paid value is convenience, packaging, support and governance. This keeps the GitHub community as the top of the funnel.

## 5. Acquisition channels (ordered by effort-to-result)

1. **GitHub discoverability** — polish README badges, topics, screenshots, a short demo GIF; keep `docs/robots.txt` and `docs/sitemap.xml` at the root of the public site.
2. **Developer communities** — Reddit (r/LocalLLaMA, r/programming), Hacker News Show HN, Discord/Slack communities for MCP and local AI. Post the *problem*, not the feature list.
3. **Technical content** — articles that solve a specific problem: "Run an MCP client in your terminal", "Hybrid RAG with BM25 + FTS5", "Approval gates for AI agents that edit files". Each article links to the site.
4. **Short-form demos** — 30–60 second terminal recordings of `/team`, MCP setup and diff approval. Terminal content performs well when it is visual and fast.
5. **Fiverr gigs as a service funnel** — "AI coding assistant setup & customisation" gig; deliver diagnostic and configuration work, point clients at the free CLI and Pro installers. Positioning stays Software & AI Developer; robotics is supporting evidence only.

## 6. 90-day roadmap

### Days 1–14 — Storefront live
- Deploy `site/` (static) on Cloudflare Pages, Netlify or GitHub Pages; custom domain.
- Wire `WAITLIST_ENDPOINT` in `site/app.js` to a real collector (Formspree/Make, or a Mailflare-backed route).
- Add analytics (privacy-friendly: Plausible/Umami) and a conversion goal on the waitlist form.
- Publish `docs/robots.txt` and `docs/sitemap.xml` at the site root.

### Days 15–45 — Proof and audience
- Publish 3 technical articles + 3 short demo clips.
- One Show HN and two community posts with a working install guide.
- Collect first 50 waitlist emails; send a short survey on what Pro must include.
- Turn 2–3 real sessions into anonymised case studies with screenshots.

### Days 46–90 — Productise
- Packaging pipeline (separate repo/workflow; **do not touch the Characters CLI during active development**): AppImage + .deb first, then NSIS .exe + WiX .msi.
- Next.js app: accounts, license keys, gated downloads, admin panel (SQLite locally → Postgres in production).
- Set Pro price from survey results; launch to the waitlist with a founding-user discount.
- Add signed updates and a first-run setup guide.

## 7. Website architecture (phase 2)

The current `site/` is deliberately dependency-free so it can be deployed today. The Next.js upgrade keeps the same pages and adds:

- **Public:** catalog, product detail, pricing, docs, changelog.
- **Accounts:** email/password or passkeys, orders, licenses, download history.
- **Admin:** products, releases/artifacts, users, orders, email templates.
- **Licensing:** Ed25519-signed keys with product, entitlements and expiry; offline validation in the app. Add per-device activation only if customers ask for it.
- **Downloads:** signed URLs; artifacts never exposed anonymously.
- **Email:** Mailflare for transactional mail (welcome, release notes, license delivery) once a sending provider is configured.

## 8. Metrics

| Metric | Target by day 90 |
|---|---|
| Waitlist signups | 250 |
| GitHub stars | +100 |
| Waitlist → installer download | ≥ 25% once installers ship |
| Technical articles published | 6 |
| Case studies / testimonials | 3 |
| Bounce rate on hero | < 55% |

Review weekly: signups by source, hero CTA click-through, article → signup conversion, and which features people mention in replies.

## 9. Risks & mitigations

| Risk | Mitigation |
|---|---|
| CLI changes while development continues | Site is a separate directory; no Characters files touched. Marketing claims limited to verified features. |
| Free tier cannibalises Pro | Paid value is packaging/support/governance, never core features. |
| No sending provider configured | Start with waitlist storage + Formspree; connect Mailflare later. |
| Slow network / heavy installs | Static site has zero runtime dependencies; deploy small assets first, demo video lazy-loaded. |
| Overpromising | Pricing shows "TBA"; claims taken from docs, not aspirational roadmap. |

## 10. What exists now

- `Business/site/` — complete static marketing site: nav, animated terminal hero, problem/solution, six feature cards, interactive workflow tabs, persona roster, screenshot gallery, demo video link, comparison table, pricing, FAQ, waitlist form and footer. Responsive, accessible, reduced-motion aware.
- `Business/site/assets/` — real screenshots and demo video copied from the Characters docs.
- `Business/PLAN.md` — execution status for Mailflare and the distribution business.

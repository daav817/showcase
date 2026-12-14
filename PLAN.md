# Showcase: plan

A public site under `energiapower.llc` that demonstrates the apps I have built
without exposing any business, customer, financial or personal data.

## 1. Principles

1. **The showcase never touches production.** It is a static site with no database, no API routes
   and no credentials. A strict CSP blocks any connection to anything but its own origin.
2. **Sensitive apps are shown only through synthetic data.** ebroker, Energia CRM and Investco
   appear only as walkthroughs (screens/video) captured from seeded demo instances. Later they may
   become sandboxes: separate deployments with their own database, filled with fictional data.
3. **Guardrails run in code, not just in policy.** `scripts/check-content.mts` runs before every
   build and fails it if:
   - a sensitive app uses a live demo or links to a production host;
   - any media of a sensitive app is not marked `synthetic: true`;
   - copy contains a private IP, a `nip.io` host, an email address (other than `example.*`) or something shaped like a secret;
   - a media file is missing or sits outside `public/media/<slug>/`.
4. **Same platform as everything else.** GitHub Actions → GHCR → Argo CD → k3s → Traefik → Cloudflare Tunnel.

## 2. App inventory and demo tiers

| App | Source | Data | Phase 1 (now) | Target |
|---|---|---|---|---|
| ebroker | `ebroker-ai` | **Sensitive** | Walkthrough from the built-in **demo brokerage** (already exists: synthetic, resettable, simulator) | Public sandbox: per-visitor demo login (listed as "not in this step" in `ebroker-ai/docs/plans/DEMO.md`) |
| Energia CRM | `energia-app` | **Sensitive** | Walkthrough from a local instance with a **new synthetic seed** | Walkthrough only |
| Investco | `investco` | **Sensitive** | Walkthrough from a local instance with a **new synthetic seed** | Walkthrough only |
| Petros AI | `petros-simulation` (+ `petros-prime`) | Public (all simulated) | Walkthrough | **Sandbox**: read-only Gym runs on canned scenarios |
| Energia website | `energia-website` | Public | **Live link** | Live link |
| PDF Edit | `pdf-edit` | Public | Walkthrough | **Sandbox**: auth off, sample PDFs only, size/rate limits, nothing stored |
| Virus Scan | `virus-scan` | Public code, but the dashboard shows home-network device and share names | Walkthrough with **staged/redacted** screens | Walkthrough only. Never expose the real dashboard |

## 3. Phases

### Phase 1: Framework ✅

### Phase 1b: Personal branding ✅ (2026-12-14)
- Site leads with David Gregory for hiring managers; `content/profile.ts` holds name, roles, LinkedIn, email.
- Every app page has a "What I did" section (`role` in `content/apps.ts`).
- The content check allows only `profile.email` and also scans profile and platform copy.
- Next.js 16 + Tailwind 4 static site: home grid, one page per app, platform page.
- Content registry `content/apps.ts` and the content guardrail.
- Dockerfile, k8s manifests, Argo CD Application, CI workflow (not yet applied or pushed).

### Phase 2: Media capture (sensitive apps first)
- [x] ebroker screens (2026-12-14): 8 reviewed screenshots in `public/media/ebroker/`. Captured with Playwright from a
  throwaway copy: committed code only, its own Postgres (container `showcase-ebroker-pg`, port 5446), mock AI, dev mail,
  no real keys. Brokerage renamed "Sample Energy Brokerage", broker "Jordan Avery".
- [ ] ebroker: record a 60–90 s video of a deal using Auto-play.
- [ ] energia-app: write `prisma/seed-demo.ts` (fictional customers, suppliers, contracts, commissions); run it on a **throwaway local DB** only; capture dashboard, contract, RFP and scheduler screens. Use no Google integration, or a test Google account.
- [ ] investco: write a synthetic seed (fictional brokerage + bank accounts, generated transactions); capture the dashboard, import-mapping dialog and rules.
- [ ] Petros: capture a Gym run (chart of inventory, cash and ROIC) and the agent decision log.
- [ ] PDF Edit: capture redaction before/after using a public sample PDF.
- [ ] Virus Scan: stage the dashboard with fake host names (or redact them) before capture.
- [ ] Review checklist for every capture: no real names, emails, addresses, account numbers, IPs, hostnames or browser tabs/bookmarks in the frame. Raw captures go in `captures/` (git-ignored); only reviewed files move to `public/media/<slug>/`.

### Phase 3: Launch
- [x] Subdomain: `showcase.energiapower.llc`.
- [x] GitHub repo `daav817/showcase` (public), created by the owner 2026-12-14. Push, let CI build the image.
- [x] `ghcr-pull-secret` copied into the `showcase` namespace (2026-12-14).
- [x] Argo CD Application registered; Synced and Healthy (2026-12-14).
- [ ] Add the Cloudflare Tunnel route: HTTPS → `traefik.traefik.svc.cluster.local:443`, No TLS Verify (Traefik redirects HTTP to HTTPS). No Authentik: the site is public.
- [ ] Link from www.energiapower.llc (footer or "Technology" page), if wanted.

### Phase 4: Interactive sandboxes (optional, one at a time)
Each sandbox is a **separate deployment** in its own namespace with its own database. It has no
shared secrets or shared sign-in with production and is covered by network policies that deny
egress to production namespaces.
- [ ] Petros Gym sandbox (lowest risk: all data simulated).
- [ ] PDF Edit sandbox (stateless; add rate limiting and a file-size cap; no OCR abuse).
- [ ] ebroker public demo (per-visitor copy, AI caps, nightly reset). This is the most work, and its building blocks already exist in `lib/demo/`.

### Later ideas
- Short case-study write-ups per app ("why I built it, what was hard").
- A "tech radar" across the apps (stack overlap, testing approach).
- Optional privacy-friendly analytics (self-hosted) if visitor counts matter.

## 4. Decisions (owner)
1. **Subdomain:** `showcase.energiapower.llc` (decided 2026-12-14).
2. **Audience:** people hiring for a software engineer, AI engineer or technical leader role
   (decided 2026-12-14). Copy should show engineering judgment and leadership, not sell the products.
3. **Sensitive apps (Investco, Energia CRM, ebroker):** shown only from fake, synthetic data;
   never from real data (decided 2026-12-14). Already enforced by the content guardrail.
4. **Branding:** open. Personal (your name as the headline, with a contact link) or company-only.

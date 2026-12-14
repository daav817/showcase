// Single source of truth for every app on the showcase.
// Rules (enforced by scripts/check-content.mts at build time):
//  - A "sensitive" app may never use demo.kind "live" or link to its production host.
//  - Every media item of a "sensitive" app must be marked synthetic: true
//    (captured from a seeded/demo instance, never from production).
//  - Media files must live under public/media/<slug>/.
// Keep this file free of relative imports: the check script runs it with Node's type stripping.

export type Sensitivity = "sensitive" | "public";

export type DemoKind =
  | "live" // link straight to the running public app
  | "sandbox" // separate public instance with synthetic data / no persistence
  | "walkthrough"; // screenshots + video captured from synthetic data only

export type MediaItem = {
  src: string; // /media/<slug>/file.png|webp|mp4
  alt: string;
  caption?: string;
  kind: "image" | "video";
  synthetic: boolean; // true = captured from synthetic/demo data
};

export type ShowcaseApp = {
  slug: string;
  name: string;
  tagline: string;
  category: "Energy brokerage" | "AI & simulation" | "Finance" | "Productivity" | "Security" | "Marketing";
  sensitivity: Sensitivity;
  status: "Production" | "Beta" | "Prototype";
  summary: string;
  // What I did: shown on the app page for hiring managers. Facts only.
  role: { title: string; timeline: string; did: string[] };
  problem: string;
  highlights: string[];
  workflow?: string[]; // rendered as a step-by-step flow
  stack: { layer: string; items: string[] }[];
  engineering: string[]; // notable engineering decisions worth showing off
  demo: {
    kind: DemoKind;
    url?: string;
    note: string;
    planned?: DemoKind; // where we intend to take it next
  };
  media: MediaItem[];
};

export const apps: ShowcaseApp[] = [
  {
    slug: "ebroker",
    name: "ebroker",
    tagline: "Agent-assisted energy procurement, from bill upload to signed contract.",
    category: "Energy brokerage",
    sensitivity: "sensitive",
    status: "Beta",
    summary:
      "A multi-tenant platform for commercial and industrial energy brokerages. Customers upload utility bills through a portal; a licensed broker, assisted by AI agents, runs the full procurement loop: RFP, quote normalization, comparison, decision, contract check, e-signature and close-out.",
    role: {
      title: "Sole engineer: product, architecture, AI agents, infrastructure",
      timeline: "Nov 2026 – present",
      did: [
        "Designed the deal lifecycle as one state machine, from bill upload to signed contract and renewal",
        "Built the AI layer: bill and quote extraction, packet splitting and contract checks, behind a provider-agnostic client with a scripted mock for tests",
        "Put a human approval gate in front of every outbound message, so the agents assist and the broker decides",
        "Enforced tenant isolation in PostgreSQL with row-level security and wrote integration tests against a real database",
        "Built the e-signature module, the demo brokerage and its customer/supplier simulator",
        "Set up CI, end-to-end tests and GitOps delivery to Kubernetes",
      ],
    },
    problem:
      "Brokerage work is a long chain of emails, spreadsheets and PDFs. Every hand-off is a chance to lose a deal or misquote a rate. ebroker turns that chain into one audited, state-machine-driven workflow with a human approving anything that leaves the building.",
    highlights: [
      "AI reads utility bills and supplier quote sheets, and splits multi-bill PDF packets",
      "Outbound approval gate: no email to a customer or supplier is sent without broker sign-off",
      "Automated contract check against the accepted quote, with a corrections loop",
      "Built-in e-signature (ebroker Sign) with consent, signed PDF certificate and verify page",
      "Branded comparison PDFs and customer decision via portal or email",
      "Resettable demo brokerage with a simulator that plays customers and suppliers",
    ],
    workflow: [
      "Bill upload",
      "AI extraction",
      "RFP to suppliers",
      "Quote normalization",
      "Comparison",
      "Customer decision",
      "Contract check",
      "E-signature",
      "Close-out & renewal",
    ],
    stack: [
      { layer: "App", items: ["Next.js 16", "TypeScript (strict)", "React 19"] },
      { layer: "Data", items: ["PostgreSQL 17 + row-level security", "Prisma 7", "SeaweedFS (S3)"] },
      { layer: "Jobs", items: ["Postgres job queue (SKIP LOCKED)", "Retries + dead-letter"] },
      { layer: "AI", items: ["Provider-agnostic LLMClient", "Scripted mock for tests & demo"] },
      { layer: "Quality", items: ["Vitest", "Playwright", "Integration tests on a real DB"] },
      { layer: "Delivery", items: ["GHCR", "Kustomize overlays", "Argo CD"] },
    ],
    engineering: [
      "Tenant isolation enforced in the database with row-level security, using a runtime role that cannot bypass it",
      "Deal lifecycle as one explicit state machine that rejects illegal transitions",
      "Every state change, approval, outbound message and AI decision written to an audit log",
      "Money and rates stored as decimals with explicit units; uncertain extractions go to a review queue",
      "Idempotent webhook and inbound-email handlers",
    ],
    demo: {
      kind: "walkthrough",
      note: "Shown with the built-in demo brokerage: a fictional brokerage, customers and suppliers on reserved .example domains. No production data appears.",
      planned: "sandbox",
    },
    media: [
      {
        src: "/media/ebroker/dashboard.webp",
        alt: "Broker dashboard with deal counts, contract book income and upcoming renewals",
        caption: "Dashboard: active deals, approvals waiting, open escalations and the contract book at a glance.",
        kind: "image",
        synthetic: true,
      },
      {
        src: "/media/ebroker/pipeline.webp",
        alt: "Pipeline of active deals, each with a progress bar across nine stages",
        caption: "Pipeline: every deal on one state machine, with the stage it is in and any problem flagged.",
        kind: "image",
        synthetic: true,
      },
      {
        src: "/media/ebroker/bill-review.webp",
        alt: "Bill review queue listing a bill with two low-confidence fields",
        caption: "Review queue: when the AI is unsure about a bill, nothing is used until a broker approves it.",
        kind: "image",
        synthetic: true,
      },
      {
        src: "/media/ebroker/deal.webp",
        alt: "Deal page showing stage, RFP timing window and utility accounts",
        caption: "Deal page: the AI runs the deal, and every outbound step waits for the broker.",
        kind: "image",
        synthetic: true,
      },
      {
        src: "/media/ebroker/approvals.webp",
        alt: "Outbound approval of an AI-drafted email asking a supplier to correct a contract rate",
        caption: "Approval gate: the AI drafted this correction email; it is not sent until a broker approves it.",
        kind: "image",
        synthetic: true,
      },
      {
        src: "/media/ebroker/contract-check.webp",
        alt: "Contract check table comparing the accepted quote with the supplier contract, with the rate flagged as different",
        caption: "Contract check: the supplier contract is compared field by field with the accepted quote, and a wrong rate is caught.",
        kind: "image",
        synthetic: true,
      },
      {
        src: "/media/ebroker/deal-closed.webp",
        alt: "Closed deal delivered to the customer and moved into contract management",
        caption: "Close-out: the signed contract is delivered and becomes a contract record with a renewal reminder.",
        kind: "image",
        synthetic: true,
      },
      {
        src: "/media/ebroker/customer-portal.webp",
        alt: "Customer portal home with upload, questions, contracts and a renewal notice",
        caption: "Customer portal: customers upload bills, ask questions, see contracts and pick an offer.",
        kind: "image",
        synthetic: true,
      },
    ],
  },
  {
    slug: "petros",
    name: "Petros AI",
    tagline: "A gym for supply-chain AI: stochastic simulation plus reinforcement-learning agents.",
    category: "AI & simulation",
    sensitivity: "public",
    status: "Prototype",
    summary:
      "Petros is a stochastic digital twin for supply-chain financial risk. The Gym simulates variable lead times, spoilage and demand spikes. Petros Prime, a reinforcement-learning agent, plays thousands of simulated years to learn how to manage cash, inventory and missed sales.",
    role: {
      title: "Creator: research, simulation engine, RL agents, control plane",
      timeline: "Jan 2026 – present",
      did: [
        "Designed the stochastic supply-chain simulator with deterministic replay",
        "Trained PPO agents against risk-adjusted ROIC and exported them to ONNX",
        "Built the multi-agent pipeline, the MCP data gateway and the staged-autonomy model",
        "Built the Next.js control plane, the FastAPI service and the CI quality gate",
      ],
    },
    problem:
      "Most inventory planning runs on averages, and averages hide the tail events that cause stockouts and spoilage. Petros moves planning from fixed rules to probabilistic intelligence measured on risk-adjusted return on invested capital.",
    highlights: [
      "Stochastic physics engine with deterministic replay (fixed seeds reproduce a scenario exactly)",
      "Headless runs at more than 1,000 steps per second for fast RL training",
      "PPO agent optimizing risk-adjusted ROIC, with safety-stock awareness",
      "Multi-agent pipeline: demand → inventory → procurement → logistics",
      "Staged autonomy, from view-only through recommend and execute-with-approval to full autonomy",
      "MCP data gateway that gives agents ERP, weather and shipment data",
    ],
    workflow: ["Campaign & scenario", "Chaos events", "Agent decision", "Physics step", "P&L / ROIC", "Replay & compare"],
    stack: [
      { layer: "Simulation", items: ["Python", "Pandas", "NumPy", "SQLAlchemy"] },
      { layer: "AI", items: ["Stable-Baselines3 (PPO)", "Gymnasium", "ONNX Runtime", "MCP"] },
      { layer: "Control plane", items: ["Next.js", "TypeScript", "Tailwind CSS", "Recharts"] },
      { layer: "API & data", items: ["FastAPI", "PostgreSQL"] },
      { layer: "Delivery", items: ["Docker", "GitHub Actions", "Kubernetes"] },
    ],
    engineering: [
      "Stateless engine between requests: state persists in Postgres or rides in the payload",
      "Every agent decision is audit-logged: a 'glass box', not a black box",
      "No magic numbers: spoilage, lead times and every other simulation parameter is configurable per scenario",
    ],
    demo: {
      kind: "walkthrough",
      note: "All Petros data is simulated, so this is the best candidate for an interactive public sandbox.",
      planned: "sandbox",
    },
    media: [],
  },
  {
    slug: "energia-app",
    name: "Energia CRM",
    tagline: "The operations hub for an energy brokerage.",
    category: "Energy brokerage",
    sensitivity: "sensitive",
    status: "Production",
    summary:
      "A CRM built for brokerage day-to-day work: customers, suppliers, contracts, commissions, tasks, scheduling, RFPs and quotes. It is wired into Gmail, Drive, Contacts, Calendar and Tasks so communication lives next to the deal.",
    role: {
      title: "Sole engineer: product, architecture, integrations, delivery",
      timeline: "Mar 2026 – present",
      did: [
        "Gathered requirements from day-to-day brokerage work and turned them into a workflow-first CRM",
        "Modeled customers, suppliers, contracts and commissions in PostgreSQL with Prisma",
        "Integrated Gmail, Drive, Contacts, Calendar and Tasks over OAuth",
        "Designed the shared sign-in that the company's other internal tools reuse",
        "Containerized it and moved it onto the GitOps platform",
      ],
    },
    problem:
      "Off-the-shelf CRMs don't model energy contracts, renewals or supplier commissions. Energia CRM puts expiring contracts, renewals and new-customer onboarding in one workflow-first dashboard.",
    highlights: [
      "Workflow-first dashboard: expiring contracts, renewals, activity and quick links",
      "Contract and commission tracking per customer and supplier",
      "Gmail inbox and rich compose inside the app",
      "RFP and quote management with supplier selection and margin preview",
      "Scheduler and calendar linked to contracts, customers and contacts",
      "Shared sign-in that other in-house tools (like PDF Edit) reuse",
    ],
    stack: [
      { layer: "App", items: ["Next.js 16", "React", "TypeScript", "Tailwind CSS", "Radix UI"] },
      { layer: "Data", items: ["PostgreSQL", "Prisma"] },
      { layer: "Integrations", items: ["Gmail", "Google Drive", "Contacts", "Calendar", "Tasks (OAuth)"] },
      { layer: "Delivery", items: ["Docker", "GHCR", "Kubernetes", "Argo CD"] },
    ],
    engineering: [
      "REST-style route handlers colocated with the UI",
      "Parallel feature branches with a defined merge order to keep Prisma migrations conflict-free",
      "Issues HS256 session tokens that sibling services verify, so staff have one login",
    ],
    demo: {
      kind: "walkthrough",
      note: "Screens are captured from a separate instance seeded with synthetic customers and contracts.",
    },
    media: [],
  },
  {
    slug: "pdf-edit",
    name: "PDF Edit",
    tagline: "An in-house replacement for Acrobat, with true redaction.",
    category: "Productivity",
    sensitivity: "public",
    status: "Production",
    summary:
      "Edit text in place, permanently redact, split, merge, organize and export PDFs and images. It replaced three earlier single-purpose tools, and files are processed in memory for one request and never stored.",
    role: {
      title: "Sole engineer: design, redaction engine, delivery",
      timeline: "Nov 2026 (about two weeks)",
      did: [
        "Replaced three single-purpose tools with one app",
        "Implemented true redaction that removes the content underneath, and wrote the test suite that proves it",
        "Designed service tokens with a separate signing secret so other apps can call it safely",
      ],
    },
    problem:
      "Painting a black box over text is not redaction: the words are still in the file. PDF Edit deletes the text, image pixels, drawings, annotations, form fields, bookmarks and metadata under each area, then rewrites the whole file so no earlier copy survives.",
    highlights: [
      "True redaction by region, search term or pattern (SSN, phone, email, long numbers)",
      "Edit words in place on the page",
      "Split, merge (PDF + JPG/PNG), reorder, rotate, delete and extract pages",
      "Export to TXT, DOCX, HTML, Markdown, JSON or RTF, with OCR for scanned pages",
      "Single sign-on with the Energia CRM; short-lived service tokens for other apps",
    ],
    stack: [
      { layer: "Client", items: ["React 19", "Vite", "PDF.js", "pdf-lib"] },
      { layer: "Server", items: ["Python", "FastAPI", "PyMuPDF", "Tesseract OCR"] },
      { layer: "Delivery", items: ["Single Docker image", "Kubernetes", "Cloudflare Tunnel"] },
    ],
    engineering: [
      "The redaction test suite checks every removal path, including rotated and cropped pages",
      "Service tokens use a separate signing secret, so a service can never mint staff sessions",
      "Nothing is persisted: each PDF lives in memory for one request",
    ],
    demo: {
      kind: "walkthrough",
      note: "The production tool is staff-only. A public sandbox using sample PDFs is planned.",
      planned: "sandbox",
    },
    media: [],
  },
  {
    slug: "virus-scan",
    name: "Virus Scan",
    tagline: "A self-hosted antivirus platform for a Kubernetes home lab.",
    category: "Security",
    sensitivity: "public",
    status: "Production",
    summary:
      "A hybrid antivirus and anti-malware control plane. ClamAV and YARA scanning run in the cluster, a lightweight Go agent runs on Windows 11 PCs, and NAS shares are scanned read-only. Everything is managed from one dashboard behind SSO.",
    role: {
      title: "Sole engineer: architecture, agent, control plane, release process",
      timeline: "Dec 2026",
      did: [
        "Designed the hybrid model: in-cluster engine, outbound-only Windows agents and read-only NAS scanning",
        "Wrote the Go agent with signed-hash self-updates",
        "Built the FastAPI control plane, the dashboard and the SemVer release pipeline",
      ],
    },
    problem:
      "Consumer antivirus is per-device and opaque. This platform centralizes detections from PCs and network storage, updates its own agents and proves itself with built-in EICAR self-tests.",
    highlights: [
      "ClamAV engine plus a YARA ruleset synced daily",
      "Windows Go agent: a single static binary that runs as a background service with Defender telemetry",
      "Agents self-update over the air after SHA-256 verification",
      "Incremental NAS scanning (SHA-256 + mtime/size cache), mounted strictly read-only",
      "One-click enrollment bundles; EICAR self-test and health summary endpoints",
    ],
    stack: [
      { layer: "Engine", items: ["ClamAV (clamd)", "YARA-Forge rules"] },
      { layer: "Control plane", items: ["Python", "FastAPI", "WebSockets", "PostgreSQL 16"] },
      { layer: "Agent", items: ["Go (zero CGO)", "Windows Service", "Pure-Go SQLite"] },
      { layer: "Dashboard", items: ["React", "Vite", "Tailwind CSS"] },
      { layer: "Delivery", items: ["SemVer release tags", "GitHub Actions", "Argo CD", "Authentik SSO"] },
    ],
    engineering: [
      "The scanning engine is cluster-internal only; agents connect outbound-only",
      "Releases are immutable SemVer tags that roll the cluster and the fleet together",
    ],
    demo: {
      kind: "walkthrough",
      note: "The dashboard shows real device and network names, so it is shown only through redacted or staged screenshots.",
    },
    media: [],
  },
  {
    slug: "investco",
    name: "Investco",
    tagline: "Personal investment and banking tracker with brokerage sync.",
    category: "Finance",
    sensitivity: "sensitive",
    status: "Production",
    summary:
      "Tracks brokerage and bank accounts in one place: transactions, balances, income and expense categories, rules, screeners and signals, with dashboard rollups across every account.",
    role: {
      title: "Sole engineer: design, data model, ingestion, operations",
      timeline: "Sep 2026 – present",
      did: [
        "Designed a format-agnostic import pipeline: parse, map columns, preview, then load",
        "Built the categorization rules engine and the cross-account dashboard rollups",
        "Ran it in production on Kubernetes with CronJobs, network policies, backups and monitoring",
      ],
    },
    problem:
      "Each brokerage and bank exports data in its own shape, and none of them shows the whole picture. Investco ingests any export through a mapping step and rolls everything up into one view.",
    highlights: [
      "Generic CSV / XML / JSON import with a column-mapping preview, with no hard-coded bank formats",
      "Per-account API keys for automated ingestion",
      "Rules engine for categorizing bank income and expenses",
      "Dashboard rollups grouped by account",
      "Scheduled jobs for brokerage sync, balance builds, screeners and signals",
    ],
    stack: [
      { layer: "App", items: ["Next.js 16", "TypeScript", "Tailwind CSS"] },
      { layer: "Data", items: ["PostgreSQL 17 (StatefulSet)", "Prisma", "Longhorn volumes"] },
      { layer: "Ops", items: ["Kubernetes CronJobs", "Network policies", "Automated DB backups", "Monitoring"] },
      { layer: "Delivery", items: ["GHCR", "Argo CD (auto-sync + self-heal)", "Cloudflare Tunnel"] },
    ],
    engineering: [
      "Client-side parsing into flat records, mapped by the user onto a unified schema before import",
      "Postgres locked down with a network policy so only the app can reach it",
      "GitOps deploys: push to main and the cluster rolls itself forward",
    ],
    demo: {
      kind: "walkthrough",
      note: "Screens are captured from a seeded instance with fictional accounts and transactions.",
    },
    media: [],
  },
  {
    slug: "energia-website",
    name: "Energia Power website",
    tagline: "Marketing site with live energy-market tools.",
    category: "Marketing",
    sensitivity: "public",
    status: "Production",
    summary:
      "The public website for Energia Power LLC, an Ohio commercial energy brokerage. It replaced a Google Sites page with a self-hosted app and adds a Tools section: a wholesale market dashboard, rate benchmarks and contract-expiration reminders.",
    role: {
      title: "Sole engineer: design, build, delivery",
      timeline: "Aug 2026 – present",
      did: [
        "Replaced a hosted site builder with a self-hosted Next.js site",
        "Built the market-data tools on the EIA open-data API and the reminder sign-up flow",
        "Wired CI to pin each image tag in the manifests, so every deploy is a reviewable commit",
      ],
    },
    problem:
      "A hosted site builder gave no control over content, forms or data. The new site is fully owned, ships through the same GitOps pipeline as the internal apps and turns visitors into leads.",
    highlights: [
      "Full-bleed, photo-led redesign with fluid typography",
      "Market data and rate benchmarks from the EIA open-data API (server-side key)",
      "Contract-expiration reminder sign-up with confirmation email",
      "Contact form stored in PostgreSQL",
    ],
    stack: [
      { layer: "App", items: ["Next.js 14", "TypeScript", "Tailwind CSS", "Recharts"] },
      { layer: "Data", items: ["PostgreSQL", "Prisma"] },
      { layer: "Services", items: ["EIA API", "Resend email"] },
      { layer: "Delivery", items: ["GitHub Actions", "GHCR", "Argo CD", "Cloudflare Tunnel"] },
    ],
    engineering: [
      "CI pins the new image tag in the Kustomize manifest, so every deploy is an auditable commit",
      "API keys stay server-side; the browser never sees them",
    ],
    demo: { kind: "live", url: "https://www.energiapower.llc", note: "The live production site." },
    media: [],
  },
];

export const getApp = (slug: string): ShowcaseApp | undefined => apps.find((a) => a.slug === slug);

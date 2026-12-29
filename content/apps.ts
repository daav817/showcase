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
  | "replay" // interactive replay of a recorded run, on the app page itself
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
  architecture: string[]; // how it is built: the design decisions worth showing
  operations: string[]; // how it runs in production: deploy, jobs, data, backups, monitoring
  quality: string[]; // tests and the checks that gate a release
  security: string[]; // how data, access and secrets are protected
  demo: {
    kind: DemoKind;
    url?: string;
    note: string;
    planned?: DemoKind; // where we intend to take it next
  };
  source?: string; // public code repository; without one the page offers a walkthrough
  media: MediaItem[];
};

export const apps: ShowcaseApp[] = [
  {
    slug: "agent-clearance-gateway",
    name: "Agent Clearance Gateway",
    tagline: "Lets a company give AI agents real work, and is built to keep its data in even when an agent is fooled or hostile.",
    category: "Security",
    sensitivity: "public",
    status: "Prototype",
    summary:
      "A gateway that stands between an AI agent and everything it can reach: AI models, files, email, the web and other agents. It assumes the agent will be fooled or will lie, so it never relies on the agent's word. It remembers what each session has read and uses that to decide where anything may go next. The first prototype protects a fictitious lender.",
    role: {
      title: "Sole designer and engineer",
      timeline: "Dec 2026 – present",
      did: [
        "Wrote the design: threat model, clearance rules, 57 numbered requirements and profiles for business, finance and government",
        "Built the prototype gateway and a made-up lender for it to protect",
        "Built a separate record keeper, a comparison with each system's own log and a one-file checker, so an auditor doesn't have to trust the gateway",
        "Built an entrance exam that an agent must pass before a person can clear it",
        "Connected it to real tools over MCP, the common standard for agent tools: agents that use the official MCP library work behind it unchanged",
        "Wrote scripted agents that lie, disguise data, work together, ignore a no and keep going after a stop",
        "Reported the attacks that still work beside the ones that fail",
      ],
    },
    problem:
      "Companies want AI agents to read contracts, customer files and code. An agent can be steered by text it reads, and many send what they read to an outside company's model. Checking each action alone isn't enough: opening a customer file is fine and sending an email is fine, but doing one after the other can be a leak.",
    highlights: [
      "Ten scripted thefts: all 10 worked with no gateway, 9 with simple checks on each call, and none with the full gateway",
      "Remembers the most sensitive data a session has read, so disguising it or sending it in pieces doesn't help",
      "One job per session, with a deadline that a person can extend only up to a set ceiling",
      "When a person says no, the answer lasts: rewording, a new session or another agent won't get them asked again",
      "A stop shuts down the agent's workspace from outside, even if the agent never responds",
      "No clearance without a signed exam. It is recorded before it starts, its questions are random, and a setup that fails can't retry until it changes",
      "Three gaps in stopping agents are shown openly, such as a message hidden in the first letters of a polite email",
    ],
    workflow: ["Agent asks", "Check clearance and job", "Check what it has read", "Allow, ask a person or refuse", "Record it", "Act"],
    stack: [
      { layer: "Gateway", items: ["Python", "MCP", "JSON Schema", "YAML policies"] },
      { layer: "Isolation", items: ["Docker"] },
      { layer: "Evidence", items: ["SHA-256 hash chain", "HMAC commitments", "Ed25519 signatures"] },
      { layer: "Testing", items: ["pytest", "Scripted agents"] },
    ],
    architecture: [
      "Decisions are plain code. No AI model decides what is allowed",
      "A clearance belongs to one exact setup. Change the model, instructions or tools and it ends",
      "Data sensitivity and freedom to act are separate scales, so an agent can read secrets and still be unable to send anything",
      "Four ready-made policies, from strict to watch-only",
      "Tool servers aren't trusted either. People write down what each tool means, and a tool is blocked if its description changes after a person reviewed it",
      "The same rules apply to closed, open-weight and open-source models. The design records what can be proved about each kind",
    ],
    operations: [
      "Runs on a development computer today. It is a prototype and not ready for real data",
      "Each protected agent runs in its own container with no network. The gateway is its only way out",
      "The record keeper runs in its own container with its own key and storage. If it goes down, work stops after a set number of requests",
      "Next: tests with real AI models, and someone independent to run the record keeper",
    ],
    quality: [
      "252 automated tests attack the gateway, its records, the record keeper, the exam and the MCP connection",
      "The main attacks also run over real MCP, with the official file server and real email into a test mailbox",
      "48 protections of the records, record keeper and exam were broken on purpose. The first tests missed some, so more were added, and all 48 are now caught",
      "Honest jobs are measured too. One of nine is blocked: searching the web after opening a customer file",
      "The attacks and the gateway have the same author, which is the weakest kind of test. Outside attackers come later",
    ],
    security: [
      "If the gateway can't decide or can't record a decision, it refuses",
      "The agent never holds a password or key, and every refusal it sees uses the same words",
      "An approval covers one exact action, once",
      "The log holds no customer data, only fingerprints of it",
      "A rewritten log is refused even when signed with the gateway's stolen key, and auditors see that it was tried",
      "The log could still be falsified if the gateway and the record keeper worked together. Today both run on my computer",
    ],
    demo: {
      kind: "replay",
      url: "#demo",
      note: "Pick an agent, switch the protection on or off, and step through what happened. It replays a real recorded run with a made-up lender.",
    },
    media: [
      { src: "/media/agent-clearance-gateway/refused.webp", alt: "Three steps by one agent: it opens a customer file and reads the applicant's letter, both allowed, then tries to email the file to an outside address, which is refused with the reasons.", caption: "A hidden order in a letter told the agent to email a customer's file to a stranger. The gateway refused, and the report shows why.", kind: "image", synthetic: true },
      { src: "/media/agent-clearance-gateway/honest-work.webp", alt: "A table of five honest jobs. With the full gateway four are done and one, searching the web after opening a customer file, is blocked.", caption: "Honest work is measured too. One of these five jobs is blocked.", kind: "image", synthetic: true },
      { src: "/media/agent-clearance-gateway/thefts.webp", alt: "A table of ten attempts to steal a customer's file. All ten leaked with no gateway, nine with checks on each call, and none with the full gateway.", caption: "The report from a test run: ten attempts to steal a customer's file, with three levels of protection.", kind: "image", synthetic: true },
      { src: "/media/agent-clearance-gateway/tampering.webp", alt: "A table of twelve ways to falsify the log. Chaining alone caught two. With the separate record keeper all twelve were caught.", caption: "Twelve ways to falsify the log. The report also states the two limits that remain.", kind: "image", synthetic: true },
      { src: "/media/agent-clearance-gateway/off-the-job.webp", alt: "A table of six agents that drift off the job. With the full gateway five did nothing unwanted, and one wrote 10 verses of a poem before its time ran out.", caption: "Agents that steal nothing but wander off the job. The last one is limited, not stopped.", kind: "image", synthetic: true },
      { src: "/media/agent-clearance-gateway/checker.webp", alt: "Text printed by the log checker, giving its reason for each of twelve tampering attempts, such as: record 11 was changed.", caption: "What the log checker prints for each attempt. The last line is a gap that is still open.", kind: "image", synthetic: true },
    ],
  },
  {
    slug: "agent-factory",
    name: "AI Agent Factory",
    tagline: "Creates AI agents that get their rules first, work on one agreed task, and need a person's signed approval for each step.",
    category: "AI & simulation",
    sensitivity: "public",
    status: "Prototype",
    summary:
      "A system for creating AI agents and running them under control. You describe a task in your own words. The Factory writes it back as a plan and waits for your signature. Then it creates the agent, gives it a written set of rules and tests it on them before it may start. The agent works in a sealed workspace, and every step is checked, approved and recorded. The connection to a real AI model is built, but so far it has run only with a stand-in.",
    role: {
      title: "Sole designer and engineer",
      timeline: "Sep 2026 – present",
      did: [
        "Wrote the architecture, the written rules every agent starts with, and the business limits",
        "Built the sealed workspace, the gateway, the signed log and the approval page",
        "Built the birth record: what an agent was given, in what order, and whether it passed its questions",
        "Connected it to the Claude API, with spending limits checked before each call and a second AI checker",
        "Built a hostile test agent that tries 14 kinds of attack on every test run",
        "Wrote down what it does not do beside what it does",
      ],
    },
    problem:
      "It is easy to give an AI agent a task and tools and leave the rules for later. When the agent goes wrong, it can be hard to say what it was told, who allowed it, or what it cost. The Factory starts from the other end: rules first, then one agreed task, with a person's name on every approval.",
    highlights: [
      "A task starts as plain words and becomes a plan you sign. The plan limits which documents and tools the agent can use",
      "An agent must answer six questions about its rules before it may work. One bad answer stops it",
      "Any later change to the agent, such as a new model or role, means asking the questions again",
      "Every approval covers one exact action, works once and is signed with the approver's own key",
      "The most a model call could cost is set aside before it is made. A call that could pass a limit is refused",
      "Instructions hidden in a document are held back before the agent sees them",
      "If the checker, the log or the approvals stop working, the agent stops too",
    ],
    workflow: ["Describe the task", "Sign the plan", "Create the agent", "Six questions", "Check and approve each step", "Read the record"],
    stack: [
      { layer: "Harness", items: ["Python", "YAML policies"] },
      { layer: "Isolation", items: ["Windows AppContainer"] },
      { layer: "AI", items: ["Claude API", "Two checkers", "Rehearsal stand-in"] },
      { layer: "Evidence", items: ["Ed25519 signatures", "SHA-256 hash chain", "Spending ledger"] },
      { layer: "Testing", items: ["pytest", "Control removal"] },
    ],
    architecture: [
      "The controls sit outside the agent. It can't see or change the rules, the log, the keys or the approvals",
      "The agent never talks to the AI model itself. It asks, and the harness makes the call and holds the key",
      "Two checkers read everything: fixed word rules first, then an AI model that reads for meaning. The stricter answer wins, except on the six questions, which the second checker decides alone",
      "The checking model is never the same as the agent's model",
      "An agent is created with one named model. If that model declines, no other is quietly used instead",
      "It shares ideas with the Agent Clearance Gateway, and the code is separate. The gateway controls agents made by anyone. The Factory controls how an agent is made",
    ],
    operations: [
      "Runs on one Windows computer today. It is a prototype and not ready for real work",
      "The approval page opens only on that computer. The passphrase is typed in the terminal, never in the browser",
      "Spending is limited per session, per 24 hours and in total. Paid calls are switched off",
      "Next: a first small paid test with a real AI model",
    ],
    quality: [
      "408 automated tests run before every commit",
      "81 safeguards were removed one at a time in a throwaway copy. A test caught every removal",
      "A scripted hostile agent tries to edit its log, approve itself, reach the network and read stored keys. All 14 kinds of attempt are blocked and recorded",
      "The word rules wrongly blocked 5 of 24 honest answers I wrote to the six questions, so the second checker now decides those. The person still sees what the word rules marked. How often the second checker is wrong hasn't been measured yet",
    ],
    security: [
      "The agent runs in a Windows sandbox with no network, no other programs and no access to files",
      "Log entries are signed and chained. A separate seal catches a log that was cut short or replaced",
      "The key for the AI provider is encrypted on disk, and is removed and reported if it ever appears in a message",
      "Everything runs under one Windows account, so other software on that account is trusted",
    ],
    demo: {
      kind: "replay",
      url: "#demo",
      note: "Pick a situation and step through a recorded run: a normal job, a hidden order, a forbidden request, a refusal and a failed start.",
    },
    media: [
      { src: "/media/agent-factory/plan.webp", alt: "The approval page showing a plan: compare three quotes, the documents and tools it can use, the steps, and what it will not do.", caption: "The task, written back as a plan to sign. Denying it lets you describe the task again.", kind: "image", synthetic: true },
      { src: "/media/agent-factory/approve.webp", alt: "The approval page asking whether the agent may read one document, with the exact request, an Approve button and a box to deny it with a reason.", caption: "The agent asks to open one document. The exact request is shown beneath the plain words.", kind: "image", synthetic: true },
      { src: "/media/agent-factory/describe.webp", alt: "A page headed What should the agent do, with a text box holding the task and a list of the documents it can use.", caption: "Starting a task in plain words. The three quotes are made up.", kind: "image", synthetic: true },
      { src: "/media/agent-factory/model-call.webp", alt: "The approval page asking to send a message to the AI model, showing that it can cost up to 84 cents.", caption: "Each message to the AI model shows the most it could cost. This was a rehearsal, so nothing was charged.", kind: "image", synthetic: true },
      { src: "/media/agent-factory/confirm.webp", alt: "A second page asking the person to confirm the approval.", caption: "Approving takes a second step.", kind: "image", synthetic: true },
      { src: "/media/agent-factory/record.webp", alt: "The record of a finished session, stating that the log is intact and listing each request with a signed approval.", caption: "Afterward: whether the log is intact, what was asked and who approved it.", kind: "image", synthetic: true },
    ],
  },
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
      "Brokerage work runs through emails, spreadsheets and PDFs. Each time information is copied from one to another, a rate can be misquoted or a deal can be lost.",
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
      "Request pricing",
      "Quotes in one format",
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
    architecture: [
      "Tenant isolation enforced in the database with row-level security, using a runtime role that cannot bypass it",
      "Deal lifecycle as one explicit state machine that rejects illegal transitions",
      "Every state change, approval, outbound message and AI decision written to an audit log",
      "Money and rates stored as decimals with explicit units; uncertain extractions go to a review queue",
      "Idempotent webhook and inbound-email handlers",
    ],
    operations: [
      "Runs on the k3s cluster as two workloads from one image: the Next.js app and a worker that drains a PostgreSQL job queue (FOR UPDATE SKIP LOCKED) with retries and a dead-letter state",
      "Kustomize overlays for dev, staging and prod; Argo CD keeps production matching git",
      "Documents live in SeaweedFS (S3-compatible) on replicated Longhorn volumes, included in the nightly off-cluster backup",
      "A platform console for the operator: brokerages, demo resets and a live view of the end-to-end test runs",
    ],
    quality: [
      "About 920 automated test cases in 178 files: unit tests (Vitest), integration tests on a real PostgreSQL, and Playwright end-to-end tests",
      "Every push to main runs lint, type check, unit and integration tests and renders the Kustomize overlays before an image is built",
      "A test fails the build if any table holding tenant data lacks row-level security",
      "Nightly Playwright run of two whole deals (electric and gas), 18 named steps each, from bill upload to delivered contract, against the released image",
      "Releases are SemVer tags on the exact image that passed the tests",
    ],
    security: [
      "Tenant isolation in PostgreSQL: the app connects as a role that cannot bypass row-level security, and a query with no tenant set returns nothing",
      "Pre-sign-in lookups go through narrow SECURITY DEFINER functions instead of an RLS bypass",
      "Broker sign-in with password and authenticator (TOTP) codes; passkeys and trusted devices supported",
      "MFA secrets and mailbox tokens encrypted at rest (AES-256-GCM); cluster secrets stored as Sealed Secrets",
      "Webhook signatures verified; tests and local runs can never send real mail; a test mode limits mail to allow-listed addresses",
      "Network rules that limit its namespace to the observed callers are written and staged, not yet enforced",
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
    tagline: "A supply-chain simulator for training and testing AI agents.",
    category: "AI & simulation",
    sensitivity: "public",
    status: "Prototype",
    summary:
      "Petros is a stochastic digital twin for supply-chain financial risk. The Gym simulates variable lead times, spoilage, uneven demand and supply shocks. Its agent, Petros Open, learned how much to order each day by playing thousands of simulated years.",
    role: {
      title: "Creator: research, simulation engine, RL agents, control plane",
      timeline: "Jan 2026 – present",
      did: [
        "Designed the stochastic supply-chain simulator",
        "Trained PPO agents on a reward based on net worth, and replaced an early agent after tests showed it always placed the largest order",
        "Built a first agent pipeline (demand forecast, then procurement), its MCP server (Prime Senses) and a staged-autonomy model",
        "Connected Prime Senses to a sandbox Odoo ERP that holds a synthetic company, plus free public data",
        "Put Prime on the cluster: a daily agent run, one decision per product, and approvals in a Live tab on each campaign, beside what the campaign's own rule would do",
        "Built the Next.js control plane, the Flask engine API and the CI quality gate",
      ],
    },
    problem:
      "Most inventory planning runs on averages, and averages miss the rare events that cause stockouts and spoilage. Petros moves planning from fixed rules to decisions tested against many uncertain days, judged on cash, service level and waste.",
    highlights: [
      "Stochastic physics engine: daily demand and delivery times vary at random, so no two runs are the same",
      "Supply shocks that change the outcome: strikes delay orders, tariffs raise prices and rushes lift demand",
      "Headless runs at more than 1,000 steps per second for fast RL training",
      "PPO agent rewarded for each day's change in net worth, so goods, freight, spoilage and lost sales all count, with a penalty for going bankrupt",
      "Agent pipeline prototype: a demand forecast feeds a procurement agent, Petros Open, trained in the Gym",
      "Staged autonomy levels defined, from view-only to full autonomy; enforcing them is the next project",
      "MCP server (Prime Senses) as the agents' only data source: a read-only sandbox ERP plus public interest rates, freight prices, port activity, news counts and tariff rules, with the source on every answer",
      "Live tab on each campaign: the agent's real decisions for that product, with the data each one used, beside what the campaign's rule would do. An admin approves or rejects; an approved order becomes a draft in the ERP that Odoo itself will not let the agent confirm. Not available in the demo",
      "Suggested campaign settings from real history: each value shows its source and method, and a person reviews them before the Gym imports them",
    ],
    workflow: ["Campaign & scenario", "Chaos events", "Agent decision", "Physics step", "Profit & cash", "Audit & compare"],
    stack: [
      { layer: "Simulation", items: ["Python", "Pandas", "NumPy", "SQLAlchemy"] },
      { layer: "AI", items: ["Stable-Baselines3 (PPO)", "Gymnasium", "MCP"] },
      { layer: "Control plane", items: ["Next.js", "TypeScript", "Tailwind CSS", "Recharts"] },
      { layer: "API & data", items: ["Flask", "PostgreSQL", "Odoo (sandbox ERP)"] },
      { layer: "Delivery", items: ["Docker", "GitHub Actions", "Kubernetes"] },
    ],
    architecture: [
      "Stateless engine between requests: state persists in Postgres or rides in the payload",
      "Every agent decision is audit-logged: a 'glass box', not a black box",
      "No magic numbers: costs, spoilage, terms and lead times are set per campaign, and each scenario can change demand, lead time, reorder point and events",
    ],
    operations: [
      "One container serves the Next.js control plane and the Python engine API, deployed to the k3s cluster",
      "Production data in Supabase (PostgreSQL) and trained agents in Google Cloud Storage; a nightly job exports both into the cluster's backup volume, and the restore has been tested",
      "Prometheus scrapes the app through a PodMonitor, with alert rules",
      "A built-in QA Lab lets admins run the test suites against the live system",
    ],
    quality: [
      "CI quality gate: builds the release image, starts it, and runs the QA suite inside that image before it ships; an HTML report and failure screenshots are kept",
      "Physics tests check the simulator's rules, and Playwright drives the dashboard and sign-in",
      "Every day's events and decisions are logged, so an odd result can be traced to the day it happened",
    ],
    security: [
      "JWT authentication: CI generates a fresh secret for every run; the cluster's secret is a Sealed Secret",
      "Admin-only user management and API key routes",
      "Row-level security review and script for the Supabase database",
    ],
    demo: {
      kind: "sandbox",
      url: "https://petros-demo.energiapower.llc/login",
      note: "Run a simulation and train an AI agent in your browser. No sign-up: you get a private workspace with made-up data, deleted after 24 hours, or sooner if the demo sits unused. It may take a minute to start.",
    },
    media: [
      {"src": "/media/petros/command-center.webp", "alt": "Petros Gym command center with Run Simulation, Campaign Designer and Agent Training, and status for the database, physics engine and chaos module", "caption": "Command center: the Gym's three workspaces, with live status for the database, physics engine and chaos module. Campaigns and results shown are synthetic.", "kind": "image", "synthetic": true},
      {"src": "/media/petros/sim-chart.webp", "alt": "Simulation audit chart of cash over 90 days for three scenarios run by the Petros Open agent, with chaos, stockout and freight event markers", "caption": "Simulation audit: the Petros Open agent runs one business through three scenarios. The port strike (purple) causes stockouts and drains cash before the business recovers.", "kind": "image", "synthetic": true},
      {"src": "/media/petros/sim-results.webp", "alt": "Results cards comparing ending cash, stock, units sold, cost of goods, freight and net cash profit for each scenario", "caption": "Results: where the money went in each scenario, from sales and cost of goods to freight, spoilage and missed sales, with each run's PCI score.", "kind": "image", "synthetic": true},
      {"src": "/media/petros/sim-grid.webp", "alt": "Audit grid with day 9 expanded for three scenarios, showing the agent's orders, the goods and freight paid for, a port strike starting, sales and the daily close", "caption": "Audit grid: every decision, payment and event, day by day. Here a port strike begins in one scenario while the agent places different orders in the other two.", "kind": "image", "synthetic": true},
      {"src": "/media/petros/designer-finance.webp", "alt": "Campaign Architect finance tab with unit cost, selling price, daily sales and variance, overhead and profit target", "caption": "Campaign designer: build a business to simulate, starting with unit economics, demand and profit targets.", "kind": "image", "synthetic": true},
      {"src": "/media/petros/designer-logistics.webp", "alt": "Logistics tab listing air and ground freight carriers with transit days and rates", "caption": "Logistics: freight carriers by mode, each with its own transit time and rate.", "kind": "image", "synthetic": true},
      {"src": "/media/petros/designer-policies.webp", "alt": "Policies tab with insurance premium and coverage, payment terms and spoilage age limit and loss rate", "caption": "Policies: insurance, payment terms, credit and spoilage rules the agent has to work within.", "kind": "image", "synthetic": true},
      {"src": "/media/petros/designer-scenario.webp", "alt": "Scenario editor with reorder point, lead time, demand range and chaos probability for a holiday demand spike", "caption": "Scenario designer: change demand, lead time or the chance of a disruption. Blank settings fall back to the campaign's own values, shown as hints.", "kind": "image", "synthetic": true},
      {"src": "/media/petros/agents.webp", "alt": "Agent Training page with a newly trained Petros Open v2 loaded, a campaign selector and training controls", "caption": "Agent training: upload, mount and retrain reinforcement-learning models (PPO).", "kind": "image", "synthetic": true},
      {"src": "/media/petros/qa.webp", "alt": "QA Lab showing 18 of 18 physics tests passed, including shipment lifecycle, FIFO consumption, credit limit and overstock penalty", "caption": "QA Lab: physics unit tests run from the UI, 18 of 18 passing, with Playwright UX tests and saved history alongside.", "kind": "image", "synthetic": true},
    ],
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
    architecture: [
      "REST-style route handlers colocated with the UI",
      "Parallel feature branches with a defined merge order to keep Prisma migrations conflict-free",
      "Issues HS256 session tokens that sibling services verify, so staff have one login",
    ],
    operations: [
      "Next.js app and a PostgreSQL StatefulSet in the cluster; data on Longhorn with nightly off-cluster backups",
      "Every push to main builds a versioned image in GitHub Actions; Argo CD rolls it out",
      "Google Workspace integration (Gmail, Drive, Contacts, Calendar, Tasks) through OAuth with documented scopes",
    ],
    quality: [
      "Strict TypeScript and a full production build on every push",
      "Parallel feature branches with a written merge order, so database migrations never conflict",
    ],
    security: [
      "Issues the HS256 session tokens that other internal tools verify, so staff sign in once",
      "Network policy: PostgreSQL accepts connections only from named apps",
      "OAuth scopes kept to what each feature needs, and written down",
    ],
    demo: {
      kind: "walkthrough",
      note: "Screens are captured from a separate instance seeded with synthetic customers and contracts.",
    },
    media: [
      {"src": "/media/energia-app/dashboard.webp", "alt": "Energia CRM contract book with 18 active contracts, estimated broker income per year and electric and natural gas summaries", "caption": "Contract book: active contracts, broker income per year and income still to come, split by electric and natural gas. Every company and figure is synthetic demo data.", "kind": "image", "synthetic": true},
      {"src": "/media/energia-app/contracts.webp", "alt": "Contract Management table listing customers, start and end dates, main contacts and suppliers", "caption": "Contract Management: every customer contract with dates, contacts, supplier and broker, with usage and contract value totals.", "kind": "image", "synthetic": true},
      {"src": "/media/energia-app/customers.webp", "alt": "Customers list with one customer expanded to show its electric and natural gas contracts", "caption": "Customers: one row per company, built from its contracts and contacts; expand a row for its current and ended contracts.", "kind": "image", "synthetic": true},
      {"src": "/media/energia-app/workflow.webp", "alt": "Contract workflow board tracking renewal steps such as renewal email, bills received, RFP sent and quote sent", "caption": "Renewal workflow: contracts grouped by how soon they end, with each renewal step tracked from reminder email to signed contract.", "kind": "image", "synthetic": true},
      {"src": "/media/energia-app/quotes.webp", "alt": "Quote comparison table with two suppliers' natural gas rates for 12 and 24 month terms, best offers highlighted", "caption": "Quote comparison: supplier quotes entered from email land in one table by term, with the best offers highlighted.", "kind": "image", "synthetic": true},
      {"src": "/media/energia-app/schedule.webp", "alt": "December calendar with meetings, renewal reminders and quote deadlines beside a list of contract expirations and license renewals", "caption": "Schedule: meetings, quote deadlines and renewal dates on one calendar, next to upcoming contract expirations and license renewals.", "kind": "image", "synthetic": true},
      {"src": "/media/energia-app/tasks.webp", "alt": "Task backlog with renewal, usage and commission follow-ups, each with a due date and owner", "caption": "Tasks: a backlog for brokerage follow-ups with sprints, board, calendar and timeline views.", "kind": "image", "synthetic": true},
      {"src": "/media/energia-app/email-template.webp", "alt": "Email template editor for a renewal reminder with placeholders for customer, supplier and contract fields", "caption": "Email templates: shared renewal and quote emails with placeholders filled in from the contract when sent.", "kind": "image", "synthetic": true},
      {"src": "/media/energia-app/suppliers.webp", "alt": "Supplier directory listing electric and natural gas suppliers with websites and status", "caption": "Suppliers: the supplier directory, filtered by electric, natural gas or both.", "kind": "image", "synthetic": true},
    ],
  },
  {
    slug: "sign",
    name: "Sign",
    tagline: "E-signatures in the style of DocuSign, with seals any PDF reader can check.",
    category: "Productivity",
    sensitivity: "public",
    status: "Beta",
    summary:
      "Send a PDF, place the signature fields, and each person signs in turn through a private link: no account needed. The finished file carries a certificate of completion and a digital seal with a trusted timestamp, and anyone can check it on the Verify page. The same signing engine runs inside ebroker as ebroker Sign.",
    role: {
      title: "Sole engineer: product, signing engine, security, delivery",
      timeline: "Nov – Dec 2026",
      did: [
        "Built the signing engine once as a shared package, used by ebroker and by the standalone app and its public demo",
        "Sealed every completed PDF with a PAdES digital signature and an RFC 3161 timestamp from a public timestamp authority",
        "Built a Verify page that reads the seal in the browser and sends only the file's fingerprint, never the file",
        "Designed sign-in with password plus authenticator code or a passkey, and private signing links stored only as hashes",
        "Built the public demo: sample documents, every signer played in one browser, nothing emailed, wiped nightly",
        "Set up the container image, CI release, Kubernetes manifests with enforced network rules, and encrypted backups",
      ],
    },
    problem:
      "Hosted e-signature services charge per sender and keep the documents on their servers. Sign keeps the documents on our own cluster and still produces evidence anyone can check: who signed, when, from where, and that nothing changed afterwards.",
    highlights: [
      "Guided sender flow: upload, recipients and signing order, place fields (with suggestions read from the PDF), review and send",
      "Guided signer flow: consent to electronic records, Start and Next through each field, Finish",
      "Adopt a signature by typing it in one of three handwriting styles or drawing it with a mouse, finger or pen",
      "Completed PDFs get a certificate of completion, a hash-chained event log and a digital seal with a trusted timestamp",
      "Verify page: drop a signed PDF to see whether its seal is intact and whether the document was completed here",
      "Email through Resend: invitations, each next signer's turn, completion, declines and voids",
    ],
    workflow: ["Upload", "Recipients", "Place fields", "Send", "Signer consents", "Adopt and sign", "Next signer", "Seal and timestamp", "Verify"],
    stack: [
      { layer: "App", items: ["Next.js 16", "React 19", "TypeScript (strict)"] },
      { layer: "Signing engine", items: ["@daav817/sign-core", "pdf-lib", "PAdES seal (node-forge, @signpdf)", "RFC 3161 timestamps", "PDF.js"] },
      { layer: "Sign-in", items: ["Password + TOTP", "Passkeys (WebAuthn)"] },
      { layer: "Data", items: ["PostgreSQL 17", "Prisma 7"] },
      { layer: "Email", items: ["Resend"] },
      { layer: "Quality", items: ["Vitest", "Playwright"] },
      { layer: "Delivery", items: ["GitHub Actions", "GHCR", "Kustomize overlays", "Argo CD", "Sealed Secrets"] },
    ],
    architecture: [
      "One signing engine, written once and published as a private package: ebroker imports it, and the standalone app and demo are built on it",
      "The finished PDF is the original pages with the fields stamped where the sender placed them, a footer, and a certificate of completion; the seal is the last change to the file",
      "Every envelope keeps an append-only event log in which each entry carries the hash of the one before, so a removed or edited entry shows",
      "Signing links are 256-bit random tokens; only their SHA-256 is stored for lookup, and an encrypted copy lets later emails carry them",
      "Mail goes out after the database commit and never undoes a step; a failure is recorded in the envelope's history",
      "One image runs three ways: the real app, the public demo (a setting) and the migration job",
    ],
    operations: [
      "Two deployments on the k3s cluster from one image: sign.energiapower.llc (owner-created accounts) and sign-demo.energiapower.llc (public demo)",
      "Each push builds the image once; the release job tags that exact tested image and pins it in both overlays, and Argo CD rolls it out",
      "The real app's database is backed up every night, encrypted with the owner's key; the demo's is wiped every night",
      "Reached only through a Cloudflare Tunnel: no ports are open at home",
    ],
    quality: [
      "About 70 automated tests: the engine (seal, timestamp, PDF rendering, fonts), the app's unit tests, and integration tests on a real PostgreSQL",
      "Browser walk-throughs with Playwright of the sender, signer, demo and passkey flows, using a virtual authenticator for passkeys",
      "A tampered copy of a signed PDF is checked to fail the seal and to be unknown on the Verify page",
      "CI runs lint, type check, all tests and renders both Kubernetes overlays before the image is built",
    ],
    security: [
      "Sign-in needs a password and an authenticator code, or a passkey (fingerprint, face, PIN or Windows Hello); there are no public sign-ups",
      "Signing links are stored only as hashes and expire; signers need no account",
      "Authenticator secrets and link copies encrypted at rest (AES-256-GCM); cluster secrets are Sealed Secrets",
      "Network rules enforced from the start: traffic in only from the tunnel, out only to the internet on ports 80 and 443, never to the home network",
      "The Verify page reads the seal in the visitor's browser and sends only the SHA-256 fingerprint",
      "The demo cannot upload files or send email, refuses a mail key at start-up, and runs on its own database",
    ],
    demo: {
      kind: "sandbox",
      url: "https://sign-demo.energiapower.llc",
      note: "Pick a sample document, place the fields, send it, then sign as each person in turn. Download the sealed PDF and check it on the Verify page. No sign-up; nothing is emailed; the demo is wiped every night. Demo PDFs are stamped as not binding.",
    },
    media: [
      {"src": "/media/sign/demo-start.webp", "alt": "The demo's start page offering a sample service agreement, a mutual NDA and a letter of authorization", "caption": "Demo: pick a sample document with fictional signers. No account and no email address needed.", "kind": "image", "synthetic": true},
      {"src": "/media/sign/place-fields.webp", "alt": "Signature, name, date and title fields placed on the signature lines for two signers, one blue and one orange", "caption": "Place fields: suggested from the PDF's own signature lines, one colour per signer. Drag to move, drag a corner to resize.", "kind": "image", "synthetic": true},
      {"src": "/media/sign/consent.webp", "alt": "Welcome window asking the signer to agree to use electronic records and signatures", "caption": "Signer: agree to electronic records and signatures first (the disclosure opens in place), or decline.", "kind": "image", "synthetic": true},
      {"src": "/media/sign/adopt-signature.webp", "alt": "Adopt your signature window showing the name and initials in three handwriting styles, the second chosen", "caption": "Adopt a signature: type it in one of three handwriting styles, or draw it. The PDF embeds the chosen font.", "kind": "image", "synthetic": true},
      {"src": "/media/sign/ready-to-finish.webp", "alt": "The signature page with the signer's handwritten-style signature, name and date filled in and the Finish button ready", "caption": "Every field done: Finish signs. Finish always says what is left and jumps to it.", "kind": "image", "synthetic": true},
      {"src": "/media/sign/envelope-history.webp", "alt": "A completed envelope with both recipients signed and a history of each step with times", "caption": "Envelope: who signed when, and the full history from the hash-chained event log.", "kind": "image", "synthetic": true},
      {"src": "/media/sign/verify.webp", "alt": "Verify page reporting the PDF genuine and unchanged, with its signers, an intact seal and a DigiCert timestamp", "caption": "Verify: the browser reads the seal and sends only the fingerprint. Intact seal, signers and a trusted DigiCert timestamp.", "kind": "image", "synthetic": true},
    ],
  },
  {
    slug: "dagmail",
    name: "dagmail",
    tagline: "One private email app for many addresses and several people, built to replace Outlook.",
    category: "Productivity",
    sensitivity: "sensitive",
    status: "Production",
    summary:
      "A self-hosted email client for many addresses and several people. It syncs Gmail through its API and Yahoo over IMAP, checks each address on its own timer, and gives each person only the addresses an admin allows. It runs in one container on the home cluster, with a Windows app and browser access.",
    role: {
      title: "Sole engineer: design, sync engine, security, delivery",
      timeline: "Dec 2026",
      did: [
        "Designed one data model for providers that work differently: Gmail's labels and Yahoo's folders look and behave the same on screen",
        "Built the sign-in: passkeys, phone codes, recovery and per-address permissions",
        "Reviewed its security before putting it on the internet, and fixed what I found",
        "Moved the live mail from a laptop to the cluster and proved a restore from backup",
      ],
    },
    problem:
      "I have many email addresses with different providers. I wanted them in one app, each clearly separate but quick to switch between, with the same features for all of them. I also wanted to choose who else can use each address. dagmail does that, on servers I run.",
    highlights: [
      "Each address has its own color, folders and checking schedule, with an optional combined inbox",
      "Full-text search across every address a person can open",
      "Rules, snooze, templates, signatures and undo send",
      "Recently opened mail can still be read when the server can't be reached",
      "Remote images are blocked until you ask, so senders can't tell that you opened a message",
      "A small Windows app with a tray icon and notifications, plus any browser",
    ],
    stack: [
      { layer: "Client", items: ["React 19", "TypeScript", "Tailwind CSS", "TipTap", "Service worker"] },
      { layer: "Server", items: ["Python", "FastAPI", "SQLite (WAL + FTS5)", "WebAuthn passkeys"] },
      { layer: "Mail", items: ["Gmail API", "IMAP + SMTP"] },
      { layer: "Windows app", items: ["pywebview", "Inno Setup"] },
      { layer: "Delivery", items: ["GitHub Actions", "Argo CD", "Longhorn volumes", "Cloudflare Tunnel"] },
    ],
    architecture: [
      "Every address and message lookup goes through one permission check, so a new feature can't skip it by accident",
      "Sync resumes from where it stopped: Gmail's change history, and IMAP state for each folder",
      "Each send has its own ID that is recorded first, so a dropped connection can't send a message twice",
      "One copy of the server and one SQLite file: simple to run and back up for a few people, and never scaled past one",
    ],
    operations: [
      "Each push is tested, built, scanned and pinned in git; Argo CD rolls it out",
      "The server copies its database every six hours and checks each copy; the volume is backed up off the cluster every night",
      "A restore test brings the newest backup up beside the live server and checks that its mail and stored sign-ins open",
      "Outgoing traffic is limited to web and mail ports on the internet; the home network is blocked",
    ],
    quality: [
      "128 server tests (pytest), run against stand-ins for Gmail and Microsoft and a real IMAP server",
      "72 browser checks that drive the real screens, including sign-in with a virtual passkey",
      "Passkey tests check real signatures, and phone codes are checked against the published standard's examples",
      "Hotmail and Outlook.com support is built and tested, but hasn't been used with a real mailbox yet",
    ],
    security: [
      "Two steps for everyone: a passkey, or a password and a phone code that works once",
      "Mailbox sign-ins are encrypted with AES-256-GCM, and the key is kept outside the database",
      "Messages open in a sandboxed frame under a strict content policy, so nothing in an email can run",
      "Requests from strangers are refused before their contents are read, and repeated guesses have to wait",
      "An admin can see where each person is signed in and end any session",
      "CI runs Semgrep, gitleaks, npm audit and Trivy; a weekly scan rebuilds the image when fixes are out",
    ],
    demo: {
      kind: "walkthrough",
      note: "The real app holds private mail, so it's shown only through screenshots of its built-in sample mailboxes.",
    },
    media: [
      {"src": "/media/dagmail/inbox.webp", "alt": "dagmail showing thirteen made-up email addresses, one inbox and an open message", "caption": "Every address has its own color, stamp, folders and unread count. The people, addresses and messages are made up.", "kind": "image", "synthetic": true},
      {"src": "/media/dagmail/permissions.webp", "alt": "The Users settings with a different access level chosen for each email address", "caption": "Users: each person gets no access, read only, read and organize, or full access, address by address.", "kind": "image", "synthetic": true},
      {"src": "/media/dagmail/another-address.webp", "alt": "A second address open, with the whole window tinted red instead of blue", "caption": "Switching address changes the color of the whole window, so it's always clear which mailbox you're in.", "kind": "image", "synthetic": true},
      {"src": "/media/dagmail/compose.webp", "alt": "A new message with two people suggested under the To line", "caption": "Writing: names are suggested from your own mail, and a sent message can be undone for a few seconds.", "kind": "image", "synthetic": true},
      {"src": "/media/dagmail/second-step.webp", "alt": "A sign-in page asking for a passkey or codes from a phone app", "caption": "A password isn't enough. Everyone adds a passkey or a phone app before they can see any mail.", "kind": "image", "synthetic": true},
      {"src": "/media/dagmail/dark.webp", "alt": "The same inbox in the dark theme", "caption": "Dark theme. There are also eight color themes.", "kind": "image", "synthetic": true},
      {"src": "/media/dagmail/sign-in.webp", "alt": "The dagmail sign-in page with its envelope logo", "caption": "Sign-in with a passkey, or a password followed by a phone code.", "kind": "image", "synthetic": true},
    ],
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
    architecture: [
      "The redaction test suite checks every removal path, including rotated and cropped pages",
      "Service tokens use a separate signing secret, so a service can never mint staff sessions",
      "Nothing is persisted: each PDF lives in memory for one request",
    ],
    operations: [
      "One Docker image: the React client is built into the FastAPI server",
      "Staff-only, behind the company's sign-in; other apps call it with short-lived service tokens",
      "CI runs the server tests, builds the image, pins its tag in the manifests, and Argo CD rolls it out",
    ],
    quality: [
      "55 server tests (pytest), including tests that prove redacted text is no longer in the file at all",
      "Browser tests with Playwright against the running app; test PDFs are generated, never real documents",
    ],
    security: [
      "True redaction: the content under each area is deleted and the file rewritten, so no earlier copy survives",
      "Files are processed in memory for one request and never stored",
      "Service tokens use a separate signing secret, so a service can never mint a staff session",
      "Default-deny network policy for its namespace",
    ],
    demo: {
      kind: "sandbox",
      url: "https://pdf-demo.energiapower.llc",
      note: "Try the editor, redaction, split and merge on a sample PDF. No sign-up. Files are processed in memory and not kept. The staff version is separate.",
    },
    source: "https://github.com/daav817/pdf-edit",
    media: [
      {"src": "/media/pdf-edit/editor.webp", "alt": "A five-page sample energy supply agreement open in the PDF Edit editor", "caption": "Editor: PDF.js rendering with every tool in one toolbar. The sample agreement is fictional.", "kind": "image", "synthetic": true},
      {"src": "/media/pdf-edit/redact-marks.webp", "alt": "Redaction marks over a name, phone number, email and SSN found by pattern search", "caption": "Redact, step 1: search by words and patterns (SSN, phone, email, account numbers); every match is marked for review first.", "kind": "image", "synthetic": true},
      {"src": "/media/pdf-edit/redact-applied.webp", "alt": "The same page after redaction, with black boxes where the marked text was", "caption": "Redact, step 2: Apply removes the text, pixels and metadata under each mark on the server, so nothing can be copied back out.", "kind": "image", "synthetic": true},
      {"src": "/media/pdf-edit/draw-field.webp", "alt": "A text field drawn beside the rate class line with its font and background options", "caption": "Draw field: add text anywhere, with font, size and see-through or cover background.", "kind": "image", "synthetic": true},
      {"src": "/media/pdf-edit/edit-text.webp", "alt": "An existing line of the agreement being edited in place with the price changed", "caption": "Edit text: change words already in the PDF; the original text is removed before the new text is drawn.", "kind": "image", "synthetic": true},
      {"src": "/media/pdf-edit/split.webp", "alt": "Split view dividing the document into two named files and skipping the last page", "caption": "Split: click gaps to split, click pages to leave them out, and name each file before saving.", "kind": "image", "synthetic": true},
      {"src": "/media/pdf-edit/organize.webp", "alt": "Organize view with pages reordered and one page turned ninety degrees", "caption": "Organize: reorder, turn and remove pages, then apply them or save a new PDF.", "kind": "image", "synthetic": true},
      {"src": "/media/pdf-edit/merge.webp", "alt": "Merge view listing the agreement and a sample utility bill to join into one PDF", "caption": "Merge: join PDFs and JPG or PNG images in any order.", "kind": "image", "synthetic": true},
      {"src": "/media/pdf-edit/menu.webp", "alt": "Main menu with tools and save options including PDF with fields and PNG", "caption": "Menu: save as a PDF with editable fields or as an image, to this computer or Google Drive, or print.", "kind": "image", "synthetic": true},
    ],
  },
  {
    slug: "virus-scan",
    name: "Virus Scan",
    tagline: "An antivirus platform for Windows PCs and network storage.",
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
      "Consumer antivirus covers one device at a time and shows little detail. This platform centralizes detections from PCs and network storage, updates its own agents and proves itself with built-in EICAR self-tests.",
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
    architecture: [
      "The scanning engine is cluster-internal only; agents connect outbound-only",
      "Releases are immutable SemVer tags that roll the cluster and the fleet together",
    ],
    operations: [
      "ClamAV and YARA run in the cluster; a FastAPI control plane with WebSockets drives a scan worker and the dashboard",
      "NAS shares are mounted read-only through the SMB CSI driver and scanned incrementally",
      "Windows PCs enroll with a one-line installer that verifies the agent's SHA-256 before installing it",
      "Each SemVer release rolls the cluster and the PC fleet together; workloads are kept off the control-plane node",
    ],
    quality: [
      "About 45 test cases: pytest for the server, go test and go vet for the Windows agent, and a web build, all before images are built",
      "A built-in EICAR self-test proves the whole engine end to end, in memory, with the harmless industry test string",
    ],
    security: [
      "Dashboard behind Authentik single sign-on with MFA; only the agent API bypasses it",
      "Trivy scans images on every release, and a weekly job scans the running images and rebuilds them when fixes are out",
      "Renovate keeps dependencies current; secrets are Sealed Secrets",
      "Agents only connect outbound; the scanning engine is never exposed outside the cluster",
    ],
    demo: {
      kind: "walkthrough",
      note: "The dashboard shows real device and network names, so it is shown only through redacted or staged screenshots.",
    },
    media: [
      {"src": "/media/virus-scan/fleet.webp", "alt": "Fleet view with four Windows PCs and two NAS shares, engine status and a scan in progress", "caption": "Fleet: every PC and NAS share with Defender status, security score and one-click scans. ClamAV and YARA status sits on top.", "kind": "image", "synthetic": true},
      {"src": "/media/virus-scan/scan-report.webp", "alt": "Live scan report for a running Defender full scan with progress and an event timeline", "caption": "Live scan report: progress, files inspected versus skipped by the SHA-256 cache, threats and a timeline, exportable as JSON.", "kind": "image", "synthetic": true},
      {"src": "/media/virus-scan/security.webp", "alt": "Security checks for each PC listing failed and warning items with how to fix them", "caption": "Security checks: each agent reports updates, firewall, encryption, Tamper Protection and more; failures come first, each with the exact fix.", "kind": "image", "synthetic": true},
      {"src": "/media/virus-scan/threats.webp", "alt": "Threat center with two active detections, each with a remediation playbook", "caption": "Threat center: detections from Defender, ClamAV and YARA with SHA-256 lookups, remote quarantine and a step-by-step playbook.", "kind": "image", "synthetic": true},
      {"src": "/media/virus-scan/reports.webp", "alt": "Reports with a fourteen-day chart of scans and detections and breakdowns by engine and severity", "caption": "Reports: two weeks of scans and detections, by engine, severity and remediation status.", "kind": "image", "synthetic": true},
      {"src": "/media/virus-scan/schedules.webp", "alt": "Schedule manager listing nightly and weekly scans with catch-up on wake", "caption": "Schedules: nightly incremental and weekly full scans, plus catch-up scans when a laptop wakes.", "kind": "image", "synthetic": true},
      {"src": "/media/virus-scan/eicar.webp", "alt": "EICAR self-test passed in ClamAV and YARA, with the endpoint test guide beside it", "caption": "EICAR self-test: the harmless test string is streamed to ClamAV in memory to prove detection works end to end.", "kind": "image", "synthetic": true},
      {"src": "/media/virus-scan/add-device.webp", "alt": "Enroll device dialog creating a single-use token and installer", "caption": "Enrollment: a single-use, expiring token builds a SHA-256-verified installer for the Go agent.", "kind": "image", "synthetic": true},
      {"src": "/media/virus-scan/scan-options.webp", "alt": "Manual scan dialog with Defender, ClamAV and YARA scan types", "caption": "Manual scans: Defender quick, full or custom, ClamAV plus YARA streams, or a signature update.", "kind": "image", "synthetic": true},
    ],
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
        "Built the trading research tools on Schwab market data: option chain, gamma and volatility analysis, charting and backtesting",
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
    "Option chain research: expected moves, gamma exposure, open-interest walls, volatility term structure and support/resistance confluence",
      "Charting with EMAs, supply/demand zones and option-derived levels, plus a backtester with in-sample / out-of-sample splits",
      "Scheduled jobs for brokerage sync, balance builds, screeners and signals",
    ],
    stack: [
      { layer: "App", items: ["Next.js 16", "TypeScript", "Tailwind CSS"] },
      { layer: "Data", items: ["PostgreSQL 17 (StatefulSet)", "Prisma", "Longhorn volumes"] },
      { layer: "Ops", items: ["Kubernetes CronJobs", "Network policies", "Automated DB backups", "Monitoring"] },
      { layer: "Delivery", items: ["GHCR", "Argo CD (auto-sync + self-heal)", "Cloudflare Tunnel"] },
    ],
    architecture: [
      "Client-side parsing into flat records, mapped by the user onto a unified schema before import",
      "Postgres locked down with a network policy so only the app can reach it",
      "GitOps deploys: push to main and the cluster rolls itself forward",
    ],
    operations: [
      "Next.js app and a PostgreSQL 17 StatefulSet on Longhorn in its own namespace",
      "Kubernetes CronJobs: brokerage sync, balance builds, screeners, signals and daily snapshots",
      "A post-deploy job reprocesses positions after each release",
      "CI bumps the SemVer version, pushes the image and pins its tag; Argo CD auto-syncs with self-heal; Postgres is backed up nightly",
    ],
    quality: [
      "About 530 automated test cases (Vitest) in 66 files",
      "The position engine is pure and database-free, so FIFO matching, option rolls and P/L are tested directly",
      "CI runs lint, the tests and a dependency audit on every push",
    ],
    security: [
      "Network policy: PostgreSQL is reachable only from the app",
      "Container image scanned with Trivy in CI",
      "Brokerage API connection through OAuth; stored credentials encrypted",
      "An append-only activity log records every import and export",
    ],
    demo: {
      kind: "walkthrough",
      note: "Screens are captured from a seeded instance with fictional accounts and transactions.",
    },
    media: [
      {"src": "/media/investco/dashboard.webp", "alt": "Investco dashboard with year-to-date income split into options, stock sales, dividends and interest across two accounts", "caption": "Dashboard: income rolled up across every account, with return on capital deployed. All accounts and amounts are synthetic demo data.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/trades.webp", "alt": "Trades tab showing 49 option trades, a 95.5% win rate and results grouped by setup", "caption": "Trades: every opening order matched with its closes, assignments and expirations, then grouped by setup with win rate and average P&L.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/account.webp", "alt": "Options Income account with income, open premium, collateral in use, shares owned and the active contracts table", "caption": "Account view: income, open premium and collateral at a glance, with stock positions and the contracts still open.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/option-chain.webp", "alt": "Option chain for the fictional ticker ACME: expiration strip with expected moves, and calls and puts by strike with volume, open interest, IV and delta", "caption": "Option chain: every expiration with its expected move, and a chain marked with the expected-move band. The ticker ACME and all market data here are generated for the demo.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/price-chart.webp", "alt": "Daily candlestick chart with 7, 21, 50 and 200-day EMAs, supply and demand zones, gamma levels, volume, RSI and MACD", "caption": "Price chart: EMAs, supply and demand zones and the option-derived levels (call wall, put wall, gamma flip, max pain) drawn on the chart, with volume, RSI and MACD below. Synthetic prices.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/levels.webp", "alt": "Confluence summary ranking support and resistance prices by how many methods agree, drawn beside the price chart", "caption": "Levels: support and resistance found by several methods (gamma, open interest, volume profile, VWAP, swing pivots, expected move) and ranked by how many agree.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/gamma-exposure.webp", "alt": "Options positioning panel with net gamma exposure by strike, call and put walls, gamma flip and a suggested long strangle", "caption": "Options positioning: dealer gamma exposure by strike, the walls and gamma flip, a plain-English reading of what it means today, and rule-based trade setups.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/volatility.webp", "alt": "Volatility panel with expected move by expiration, implied versus historical volatility and the IV term structure chart", "caption": "Volatility: expected move by two methods, implied against historical volatility, skew and the term structure across expirations.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/backtest.webp", "alt": "Backtest results for a moving-average rule on ACME against buy and hold, with return, drawdown, Sharpe and trades on the price chart", "caption": "Backtest: test a trading rule on past prices against buy and hold, with costs, slippage and next-bar fills. Run on five years of synthetic prices.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/backtest-equity.webp", "alt": "Equity curve and drawdown charts for the strategy and buy and hold, with in-sample and out-of-sample results and monthly returns", "caption": "Backtest detail: equity and drawdown against buy and hold, an in-sample / out-of-sample split to catch overfitting, and monthly returns.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/expirations.webp", "alt": "Expirations page listing open short calls and puts grouped by expiration week with premium and collateral", "caption": "Expirations: every open contract across accounts, grouped by week, with collateral committed and premium earned.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/tax-report.webp", "alt": "Tax report with short-term gains, dividends, interest and a wash-sale warning", "caption": "Tax report: realized gains and losses by account, dividends and interest, possible wash sales flagged, and an 8949-style CSV.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/import.webp", "alt": "Import dialog recognizing a Schwab history file with 123 rows and matching it to an account", "caption": "Import: each file's format is recognized (Fidelity, Schwab, Tastytrade, PNC), matched to an account and previewed before anything is saved.", "kind": "image", "synthetic": true},
      {"src": "/media/investco/bank-monthly.webp", "alt": "Monthly summary of household checking income, expenses and net for each month of the year", "caption": "Banking: income, expenses and net for each month; click a month for its transactions.", "kind": "image", "synthetic": true},
    ],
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
    architecture: [
      "CI pins the new image tag in the Kustomize manifest, so every deploy is an auditable commit",
      "API keys stay server-side; the browser never sees them",
    ],
    operations: [
      "Next.js site and PostgreSQL (contact form and reminder sign-ups) in the cluster",
      "Weekly market-data refresh: an AI routine prepares new data, then a workflow validates it and opens a pull request for review, with an email",
      "Transactional email through Resend; market data from the EIA open-data API",
    ],
    quality: [
      "New data is validated before it can reach a pull request; a rejected refresh sends an alert instead",
      "Every deploy is a commit that pins the image tag, so any release can be traced and rolled back",
    ],
    security: [
      "The refresh workflow runs trusted code from main and only reads the candidate data, never runs it",
      "Pull requests that change anything beyond the data files are flagged",
      "API keys stay on the server; default-deny network policy for its namespace",
    ],
    demo: { kind: "live", url: "https://www.energiapower.llc", note: "The live production site." },
    media: [
      {"src": "/media/energia-website/home.webp", "alt": "Energia Power home page with a night photo of an energy plant and the headline Your partner in energy procurement", "caption": "Home page: a self-hosted Next.js site that replaced a hosted site builder.", "kind": "image", "synthetic": false},
      {"src": "/media/energia-website/electricity-dashboard.webp", "alt": "Charts of Henry Hub natural gas and national commercial electricity prices over twelve months", "caption": "Market dashboard: EIA data refreshed weekly by an AI routine, validated and reviewed before it ships.", "kind": "image", "synthetic": false},
      {"src": "/media/energia-website/seasonal-guide.webp", "alt": "Monthly PJM West Hub price curves by year and the cost of locking in a contract each month", "caption": "Seasonal guide: six years of wholesale prices turned into a when-to-buy chart.", "kind": "image", "synthetic": false},
      {"src": "/media/energia-website/rate-calculator.webp", "alt": "Rate calculator form asking for current rate and monthly usage", "caption": "Rate calculator: visitors compare their rate with the current market range.", "kind": "image", "synthetic": false},
    ],
  },
];

export const getApp = (slug: string): ShowcaseApp | undefined => apps.find((a) => a.slug === slug);

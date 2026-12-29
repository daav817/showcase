// Words that go with each app's architecture diagram (public/diagrams/<slug>.svg, drawn from
// diagrams/<slug>.mmd). `steps` says in text what the picture shows, for anyone who can't see it.
export interface Diagram {
  caption: string;
  steps: string[];
}

export const diagrams: Record<string, Diagram> = {
  "agent-clearance-gateway": {
    caption: "The prototype. The agent has no other way out: every request goes through the gateway, which records its decision before anything happens.",
    steps: [
      "A person who did not build the agent grants its clearance, once the agent has passed an exam: the data it may read, the actions it may take, its jobs, its limits and an end date.",
      "The agent works in a container with no network and no passwords. It can only send requests to the gateway.",
      "Each request goes through one of four doors: to an AI model, to a tool, to shared memory, or to a person as an answer.",
      "The gateway compares the request with the clearance, the policy, the job and the session label, which records the most sensitive data read so far.",
      "It allows the request, asks a person to approve that exact action, or refuses. The decision is recorded before anything happens.",
      "A person can stop a session or every agent. Repeated refusals suspend an agent until a named person restores it.",
      "A separate record keeper signs and copies the log as it grows. An auditor compares the two with a checker that shares no code with the gateway.",
      "An auditor can also compare the gateway's log with the logs that the email, file, web and model systems keep.",
      "Tools can be connected over MCP. Still to come: real AI models, and someone independent to run the record keeper.",
    ],
  },
  "agent-factory": {
    caption: "The prototype. The agent's only way out is the gateway, and nothing it asks for happens until it has been checked, approved and recorded.",
    steps: [
      "The operator describes a task on a page that opens only on that computer. It comes back as a plan, and the operator signs it.",
      "The Factory creates the agent, gives it its written rules, and asks it six questions about them. If it fails, it never starts.",
      "The agent works in a Windows sandbox with no network, no key and no access to files. It can only send requests to the gateway.",
      "Two checkers read each request and everything that comes back: fixed word rules, then an AI model that reads for meaning. The stricter answer wins. The six questions are the exception: the second checker decides those alone.",
      "The operator approves or denies each request. An approval is signed and covers one exact action.",
      "Documents can be opened only if the signed plan names them.",
      "Messages to the AI model go through one connection that holds the key. The spending ledger is checked before each call.",
      "Every step is written to a signed log, and a separate seal shows if that log is ever changed or replaced.",
      "Today a stand-in takes the place of the AI model. A real one comes next.",
    ],
  },
  ebroker: {
    caption: "How a deal moves from a customer's bill to a supplier's quote, with a broker approving the email in between.",
    steps: [
      "Customers and brokers reach the web app through a Cloudflare Tunnel and Traefik, so no ports are open at home.",
      "The web app reads and writes PostgreSQL as one tenant at a time, stores documents in SeaweedFS, and asks the PDF Edit service for PDF work with a short-lived token.",
      "Email the app drafts waits at an approval gate. Once a broker approves it, it joins the job queue in PostgreSQL.",
      "A separate worker takes jobs from that queue. It reads bills and quotes with the Claude API and sends and collects email.",
      "Suppliers take part by email: requests for pricing go out and quotes come back.",
    ],
  },
  petros: {
    caption: "The Gym runs and trains agents against a simulated business. Petros Prime is a separate prototype that uses a trained agent.",
    steps: [
      "The planner opens the Next.js control plane through a Cloudflare Tunnel. It calls a Flask engine API with a signed token.",
      "The engine starts a run in the Python simulator. The chaos module varies delivery times and adds strikes, tariffs and demand spikes that change the outcome.",
      "Each simulated day, the trained agent sees the current state and decides whether to order stock.",
      "Training plays many runs through Gymnasium and Stable-Baselines3, then saves the agent to Google Cloud Storage.",
      "Results and every decision are saved in PostgreSQL on Supabase.",
      "Petros Prime is a separate prototype. Its agents get all their data through an MCP server, Prime Senses: business data from a sandbox Odoo ERP that holds a synthetic company, and free public data such as interest rates, freight prices and news counts. Prime Senses can only read.",
      "Every morning a scheduled job runs a demand agent and then Petros Open, the agent trained in the Gym, once for each product. Every decision is stored with the data it used.",
      "In the control plane, each campaign linked to a product has a Live tab: the agent's decisions beside what the campaign's rule would do. An admin approves or rejects there. An approved order becomes a draft purchase order in the ERP, created by a user that Odoo does not allow to confirm or change anything. The demo does not have this tab.",
      "Prime Senses also suggests campaign settings, each with its source. The Gym does not call MCP itself: a planner reviews the suggestion file and imports it in the designer, which creates the campaign and scenario.",
    ],
  },
  "energia-app": {
    caption: "One app ties customers, contracts and tasks to Google Workspace, and its sign-in covers a sibling tool.",
    steps: [
      "Staff reach the CRM through a Cloudflare Tunnel.",
      "The Next.js app serves both the pages and the API, and keeps its records in PostgreSQL. A network policy limits which apps may connect to the database.",
      "It connects to Gmail, Drive, Contacts, Calendar and Tasks through OAuth, and reads market data from EIA and FRED.",
      "Invites and password resets go out through Resend.",
      "It issues a signed session token that PDF Edit also trusts, so staff sign in once.",
      "The database is backed up every night and copied off the cluster.",
    ],
  },
  sign: {
    caption: "A document goes out through private links, comes back signed, and is sealed with a trusted timestamp. The same engine runs inside ebroker.",
    steps: [
      "Senders, signers and demo visitors reach the app through a Cloudflare Tunnel, so no ports are open at home.",
      "Senders sign in with a password and authenticator code, or a passkey. Signers open a private link instead: only its hash is stored.",
      "The Next.js app keeps accounts, envelopes, the hash-chained event log and the documents in PostgreSQL.",
      "Invitations and next-turn, completion, decline and void emails go out through Resend after each step is saved.",
      "When the last person signs, the shared signing engine stamps the fields, adds the certificate of completion and seals the file.",
      "A public timestamp authority signs the time of the seal.",
      "On the Verify page the visitor's browser reads the seal and sends only the file's fingerprint (SHA-256) to check it was completed here.",
      "ebroker imports the same engine package for its built-in e-signature.",
    ],
  },
  "pdf-edit": {
    caption: "A PDF passes a token check, is worked on in memory and goes back to the caller. Nothing is stored.",
    steps: [
      "Staff work in a React client in the browser and connect through a Cloudflare Tunnel. ebroker calls the same server as a service.",
      "Every request passes a token check. Staff sessions and service tokens use separate secrets.",
      "The FastAPI server holds the file in memory for that one request only.",
      "PyMuPDF edits and redacts, deleting the content underneath. Tesseract reads the text in scanned pages.",
      "Google Drive is used only when the user opens or saves a file there.",
    ],
  },
  dagmail: {
    caption: "People come in through two checks, who they are and what they may see. Mail comes in separately, address by address.",
    steps: [
      "People use the Windows app or a browser. Both reach the server through a Cloudflare Tunnel, so nothing at home is open to the internet.",
      "Signing in takes a passkey, or a password and a phone code. Until then, no mail is sent to the browser.",
      "Every request for an address or message is checked against that person's access.",
      "Mail sync checks each address on its own timer. The vault unlocks that mailbox's sign-in with a key kept outside the database.",
      "Mail, its search index and the rules live in one SQLite database. It is copied and checked every six hours and backed up off the cluster every night.",
    ],
  },
  "virus-scan": {
    caption: "Administrators and PCs come in by different doors, and the scanning engines are never exposed outside the cluster.",
    steps: [
      "Administrators open the dashboard through Traefik and must pass Authentik single sign-on with MFA.",
      "Windows PCs run a Go agent that only connects outward. It sends new or changed files and its status to the agent API with its own token.",
      "The FastAPI control plane checks those files with ClamAV and YARA and records the results in PostgreSQL.",
      "A scan worker picks up queued scans, reads changed files from network storage mounted read-only, and checks them with the same two engines.",
    ],
  },
  investco: {
    caption: "Account data arrives by file import or brokerage connection, and scheduled jobs keep the numbers current.",
    steps: [
      "The account owner reaches the app through a Cloudflare Tunnel.",
      "Imported files are read and mapped in the browser, so only clean records are sent to the app.",
      "The Next.js app also pulls accounts and trades from brokerage connections, with stored tokens encrypted, and prices and filings from market data services.",
      "Scheduled Kubernetes jobs call the app to sync accounts, build balances and screeners, and take snapshots.",
      "PostgreSQL accepts connections only from the app and its backup job, and is backed up every night.",
      "Practice orders go to a paper-trading service, with no real money.",
    ],
  },
  "energia-website": {
    caption: "Visitors use the site on one path. A weekly data refresh updates it on another, with a person approving the change.",
    steps: [
      "Visitors reach the site through a Cloudflare Tunnel and Traefik. Two copies of the Next.js app run in the cluster.",
      "Contact messages and reminder sign-ups are saved in PostgreSQL, and notifications go out through Resend.",
      "Power and gas prices come from the EIA open-data API. The keys stay on the server.",
      "Each week an AI routine prepares new market figures. A workflow validates the data without running it and opens a pull request.",
      "When a person merges it, a new image is built and Argo CD rolls it out.",
    ],
  },
};

// The plain-language layer of each project: what it does, how it is controlled and how it is tested.
// The technical detail stays in content/apps.ts. Say only what the project does today, in short sentences.
// Keep this file free of relative imports: the check script runs it with Node's type stripping.

export type CaseStudy = {
  headline: string; // what it is, in one sentence
  what: string; // what it does about the problem
  result?: { text: string; basis: string }; // only a measured or first-hand figure, with where it comes from
  controls: { title: string; body: string }[];
  testing: string;
  proof: string[]; // the few screenshots shown first; the rest are under the technical detail
};

// The same first-hand figure is used for ebroker and the CRM it replaces, because both automate this step.
const rfpTime = {
  text: "At Energia Power, sending a request for pricing to all suppliers took about two hours by hand. It now takes about 10 minutes.",
  basis: "My estimate from our own work. Energia CRM and ebroker, its replacement, both do this step.",
};

export const caseStudies: Record<string, CaseStudy> = {
  "agent-clearance-gateway": {
    headline: "Controls what an AI agent can read, send and do, and keeps a record of it.",
    what: "The gateway sits between an AI agent and your files, email and the web. It remembers what the agent has read and uses that to decide what it may do next.",
    result: {
      text: "Ten scripted data thefts all worked without the gateway. None worked with it.",
      basis: "A prototype tested with scripts I wrote. It hasn't been tested with real AI models yet.",
    },
    controls: [],
    testing: "252 automated tests attack the gateway, its records and its connections to other tools.",
    proof: ["/media/agent-clearance-gateway/refused.webp", "/media/agent-clearance-gateway/honest-work.webp", "/media/agent-clearance-gateway/thefts.webp", "/media/agent-clearance-gateway/tampering.webp"],
  },
  "agent-factory": {
    headline: "Creates AI agents that get their rules first, and need a person's approval for every step.",
    what: "You describe a task in your own words and sign the plan that comes back. The Factory creates an agent, tests it on its rules, and runs it in a sealed workspace. You see and approve each thing it does, and everything is recorded.",
    result: {
      text: "I removed each of its 81 safeguards in turn, and a test caught every removal.",
      basis: "A prototype, tested with scripts and a stand-in for the AI model. No real AI model has run in it yet.",
    },
    controls: [
      { title: "Rules come first", body: "An agent gets its written rules before its task, and must answer six questions about them before it may work." },
      { title: "A person signs", body: "The plan and every step need a signed approval. Each approval covers one exact action, once." },
      { title: "Spending is limited", body: "The most a call to the AI model could cost is set aside first. A call that could pass a limit isn't made." },
      { title: "There is a record", body: "Each step is written to a signed log. A separate seal shows if the log was changed or replaced." },
    ],
    testing: "408 automated tests run before every commit. They include a hostile agent that tries to change its log, approve itself, reach the network and read stored keys.",
    proof: ["/media/agent-factory/plan.webp", "/media/agent-factory/approve.webp"],
  },
  ebroker: {
    headline: "Handles energy quotes and contracts for a brokerage, from the bill to the signed contract.",
    what: "Each deal follows one tracked process. AI reads the bills and supplier quotes, then compares the supplier's contract with the offer the customer accepted. It is replacing Energia CRM, which is also on this site.",
    result: rfpTime,
    controls: [
      { title: "A person approves", body: "No price request, offer or contract goes to a customer or supplier until a broker approves it." },
      { title: "Customer data stays separate", body: "The database itself keeps each brokerage's records apart, so a mistake in the app can't show one brokerage another's data." },
      { title: "There is a record", body: "Approvals, outgoing messages and AI decisions are logged." },
      { title: "Uncertain readings are checked", body: "If the AI isn't sure what a bill says, a person reviews it before it is used." },
    ],
    testing: "About 920 automated tests. Every night, two complete deals run from bill to delivered contract against the released version.",
    proof: ["/media/ebroker/contract-check.webp", "/media/ebroker/approvals.webp"],
  },
  petros: {
    headline: "Simulates a supply chain, so an ordering decision can be tested before real money is spent.",
    what: "Petros simulates demand, delivery times, spoilage and price changes over many days. You can try an ordering rule, or train an AI agent, and compare the results in cash, service and waste.",
    controls: [
      { title: "A person approves", body: "The agent's orders wait for an administrator. An approved order becomes a draft in a test purchasing system, and the agent can't confirm it." },
      { title: "Sources are shown", body: "Each piece of data the agent uses is listed with where it came from." },
      { title: "It is compared fairly", body: "The agent was tested against a well-tuned simple rule. They tied, and the Research page says so." },
    ],
    testing: "Tests check the simulator's rules, and each release is tested inside the same image that ships.",
    proof: ["/media/petros/sim-results.webp", "/media/petros/agents.webp"],
  },
  "energia-app": {
    headline: "Runs the daily work of an energy brokerage: customers, contracts, renewals and quotes.",
    what: "It shows which contracts are about to expire, what needs doing next and where each quote stands. Email, calendar and files are in the same place as the customer record. ebroker is taking over from it.",
    result: rfpTime,
    controls: [
      { title: "One staff login", body: "The company's other internal tools use the same sign-in." },
      { title: "The database is closed off", body: "Only the named apps that need it can connect." },
      { title: "Limited Google access", body: "Each connection to Gmail, Drive and Calendar asks only for what that feature needs." },
    ],
    testing: "Every change must pass type checks and a full production build. Its replacement, ebroker, has a much larger set of automated tests.",
    proof: ["/media/energia-app/dashboard.webp", "/media/energia-app/quotes.webp"],
  },
  sign: {
    headline: "Sends PDFs for signature and gives each finished file a seal that shows if it was changed.",
    what: "You upload a PDF, mark where people sign and send it. Each person signs through a private link and doesn't need an account. Anyone can check the finished file later.",
    controls: [
      { title: "Changes show", body: "The finished PDF carries a digital seal and a timestamp from an outside service. If the file is altered, the seal fails." },
      { title: "The history is protected", body: "Each step is logged and linked to the one before, so a removed or edited entry shows." },
      { title: "Checking is private", body: "The Verify page reads the file in your browser. The file isn't uploaded." },
    ],
    testing: "About 70 automated tests, including one that alters a signed PDF and confirms the seal fails.",
    proof: ["/media/sign/place-fields.webp", "/media/sign/verify.webp"],
  },
  "pdf-edit": {
    headline: "Edits PDFs and removes private text for good, instead of covering it with a black box.",
    what: "It deletes the words, images and hidden data under each marked area and rewrites the file. It also edits text, splits, merges and exports. It replaced three earlier tools.",
    controls: [
      { title: "Files aren't kept", body: "Each file is processed in memory for one request and never stored." },
      { title: "Removed means removed", body: "The marked content is deleted from the file, including hidden data such as bookmarks and form fields." },
      { title: "Limited access for other apps", body: "Other apps connect with short-lived access that can't be used as a staff login." },
    ],
    testing: "55 server tests, including tests that search the finished file to prove the removed text is gone.",
    proof: ["/media/pdf-edit/redact-marks.webp", "/media/pdf-edit/redact-applied.webp"],
  },
  dagmail: {
    headline: "Puts many email addresses in one private app, and controls who can use each one.",
    what: "Every address has its own color, folders and checking schedule in one window. An admin decides who can read, organize or send from each one. I built it to replace Outlook, and it runs on my own servers.",
    controls: [
      { title: "People see only what they're given", body: "Access is set for each person and each address, from read only to full use." },
      { title: "A password isn't enough", body: "Signing in takes a passkey, or a password plus a code from a phone." },
      { title: "Email can't run anything", body: "Messages open in a sealed frame, and remote images stay blocked until you ask for them." },
      { title: "Backups are proven", body: "I restored a backup beside the live app and checked that it held the same mail." },
    ],
    testing: "128 server tests and 72 browser checks. They include dropped connections while sending, guessed codes, and people trying to open mail that isn't theirs.",
    proof: ["/media/dagmail/inbox.webp", "/media/dagmail/permissions.webp"],
  },
  "virus-scan": {
    headline: "Scans Windows PCs and shared storage for viruses, and shows the results in one place.",
    what: "A small program on each PC reports to one dashboard, which also scans the network's shared files. I run it on my own network.",
    controls: [
      { title: "Shared files can't be changed", body: "The scanner can read shared storage but can't write to it." },
      { title: "Updates are checked", body: "The program on each PC verifies an update before installing it." },
      { title: "The dashboard is private", body: "It needs a sign-in with a second factor." },
    ],
    testing: "About 45 automated tests, plus a built-in check that uses the industry's harmless test file.",
    proof: ["/media/virus-scan/fleet.webp", "/media/virus-scan/scan-report.webp"],
  },
  investco: {
    headline: "Brings brokerage and bank accounts into one view. I built it for my own accounts.",
    what: "It imports the files each bank or brokerage provides, matches their columns and shows balances, income and expenses across every account. It also has tools for researching options and testing trading rules on past data.",
    controls: [
      { title: "You check before it loads", body: "Each import shows a preview before anything is saved." },
      { title: "There is a record", body: "Every import and export is written to a log that is only added to." },
      { title: "Account access is protected", body: "Stored credentials are encrypted, and only the app can reach the database." },
    ],
    testing: "About 530 automated tests, including the profit and loss calculations.",
    proof: ["/media/investco/dashboard.webp", "/media/investco/import.webp"],
  },
  "energia-website": {
    headline: "The public website for Energia Power, with energy price tools and renewal reminders.",
    what: "Businesses can look up energy prices, compare rates and sign up for a reminder before a contract expires.",
    controls: [
      { title: "AI updates are reviewed", body: "AI prepares the weekly market data. The data is checked automatically, and then a person reviews it before it goes live." },
      { title: "Keys stay on the server", body: "Visitors' browsers never receive the site's access keys." },
      { title: "Releases can be undone", body: "Each release is recorded, so an earlier version can be restored." },
    ],
    testing: "New market data is checked before it can be proposed for release. A failed check sends an alert.",
    proof: ["/media/energia-website/electricity-dashboard.webp", "/media/energia-website/rate-calculator.webp"],
  },
};

// Shown large on the home page, in this order. The other projects follow as smaller cards.
export const featured = ["agent-clearance-gateway", "ebroker", "sign", "dagmail"];

export const statusMeaning: Record<string, string> = {
  Production: "in regular use",
  Beta: "working, and still being finished",
  Prototype: "built to test an idea",
};

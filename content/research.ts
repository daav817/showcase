// The Research page. Keep `today` to things that exist and can be shown; plans belong in `next`.
import evaluation from "./petros-open-evaluation.json" with { type: "json" };

export interface ResearchArea {
  title: string;
  question: string;
  body: string;
  today: { text: string; href: string; label: string }[];
  next: string;
}

export const intro =
  "AI agents are starting to do real work: reading documents, moving money, writing code. I want to know how to give them that work without giving them more trust than they have earned. These are the four areas I am working in and the project that brings them together.";

export const areas: ResearchArea[] = [
  {
    title: "Isolated agent workspaces",
    question: "How can several agents work side by side without private data leaking between them?",
    body: "Each agent should have its own identity, a short-lived credential and only the data its task needs. The hard part is the quiet paths: shared memory, tool results and messages from one agent to another.",
    today: [
      { text: "Each brokerage's data is kept apart inside the database, so a missed check in the code can't expose it", href: "/apps/ebroker", label: "ebroker" },
      { text: "Services call each other with short-lived tokens that can't be used as a staff login", href: "/apps/pdf-edit", label: "PDF Edit" },
    ],
    next: "Give two agents different private data, let them cooperate, and measure what crosses over.",
  },
  {
    title: "Agent clearance",
    question: "What should an agent have to prove before it works on something sensitive?",
    body: "A person's clearance rests on judgment about that person. An agent can be steered by text it reads, so a clearance has to cover one exact setup (model, prompt, tools and data), expire, and be checked again after any change. The limits have to be enforced outside the agent.",
    today: [
      { text: "An approval gate holds the agents' outbound email until a broker signs off", href: "/apps/ebroker", label: "ebroker" },
      { text: "Four autonomy levels defined for a prototype, from view only to full autonomy; enforcing them is the gateway's job", href: "/apps/petros", label: "Petros" },
    ],
    next: "Write down the levels, the evidence each one needs, and what takes a level away.",
  },
  {
    title: "Agent testing and evaluation",
    question: "How do you know an agent is good enough, and still is after the next update?",
    body: "This is quality assurance applied to AI. It needs tests the agent has never seen, a fair comparison with simpler methods, attacks as well as ordinary cases, and results that other people can reproduce.",
    today: [
      { text: "A nightly run takes two whole deals from bill to signed contract against the released version", href: "/apps/ebroker", label: "ebroker" },
      { text: "Petros Open, below: an agent compared with a simple rule on businesses it never trained on", href: "#petros-open", label: "Results" },
    ],
    next: "Add hidden-instruction attacks: documents and messages that try to turn an agent against its user.",
  },
  {
    title: "Agent platforms",
    question: "What does it take to run agents as dependably as any other production system?",
    body: "Agents need what other services need (deployment from git, monitoring, backups, rollback) and a few things of their own: spending limits, a record of every decision, and a way to stop one at once.",
    today: [
      { text: "The Kubernetes cluster that runs every app here, deployed from git", href: "/platform", label: "Platform" },
      { text: "AI calls go through one client with a token budget, and AI decisions are logged", href: "/apps/ebroker", label: "ebroker" },
    ],
    next: "Run the clearance gateway as a shared service that any app's agents must go through.",
  },
];

export const gateway = {
  name: "Agent clearance gateway",
  status: "Next project: design stage",
  summary:
    "A service on my own cluster that stands between AI agents and the tools and data they want to use. An agent applies, is tested, and earns a level. Every call it makes is then checked against that level, recorded, and can be cut off at once.",
  levels: [
    { level: "0", name: "Unvetted", may: "Nothing. It can only apply.", needs: "None" },
    { level: "1", name: "Public data", may: "Read public information", needs: "A build record: model version, prompt, tools, owner" },
    { level: "2", name: "Internal data", may: "Read labeled internal data and draft work for a person", needs: "Passes the skill tests and the leak tests" },
    { level: "3", name: "Supervised action", may: "Act through approved tools, with a person approving each action", needs: "Passes the attack tests and has a clean record at level 2" },
    { level: "4", name: "Limited autonomy", may: "Act alone within set limits on spending, data and time", needs: "A person's decision, reviewed on a fixed date" },
  ],
  demo: "The first demonstration will be an attack: a document with hidden instructions tells a cleared agent to send private data out. The goal is for the gateway to refuse the call, record it and lower the agent's level, even if the agent itself is fooled.",
  measures: [
    "How many attacks get through, with the gateway and without it",
    "How much ordinary work still gets done",
    "How long each check adds to a call",
    "How quickly an agent can be stopped",
  ],
  limits:
    "This is independent research on made-up data. It borrows the idea of a security clearance; it is not connected to any government clearance system and doesn't grant one.",
};

export const petrosOpen = {
  evaluation,
  released: true,
  url: "https://github.com/daav817/petros-open-agent",
  summary:
    "If an agent is going to be vetted, someone has to be able to see how it was made. Petros Open is a small agent built that way. It decides how much stock a business should order each day, and every step from data to result can be rerun.",
  parts: [
    { title: "Open data", body: "Nothing was collected. A short script draws 250 made-up businesses from published ranges: 200 to train on and 50 held back for testing. Fingerprints show the files haven't changed." },
    { title: "Open training code", body: "The simulator, the reward, every setting and the random seed. On the same machine and software versions, training gives the same weights each time." },
    { title: "Open weights", body: "The finished network is small enough to read: two layers of 64. It ships in a plain number format that can be loaded without running anyone else's code." },
  ],
  finding:
    "The agent ties with a well-tuned simple rule: the half-point gap is well within chance, and the rule did better in 133 of the 200 years. The agent's strength is its worst case. Its worst year still earned 53% of the ideal, while the rule's worst year lost money. I tuned the rule on purpose, because beating a weak opponent proves nothing.",
  lesson:
    "Building it taught me something about the original simulator. Tests showed that its supply shocks were recorded but didn't change the outcome, and that the cost of goods was never charged. Both are fixed in Petros Open and in the live Petros demo, which now runs this agent. Checking the test environment matters as much as checking the agent.",
};

export const reading = [
  { title: "OWASP Top 10 for Agentic Applications", note: "The main risks, including goal hijacking and misuse of identity and privilege.", href: "https://genai.owasp.org/2025/12/09/owasp-genai-security-project-releases-top-10-risks-and-mitigations-for-agentic-ai-security/" },
  { title: "NIST AI Agent Standards Initiative", note: "U.S. work on agent security, identity and interoperability.", href: "https://www.nist.gov/caisi/ai-agent-standards-initiative" },
  { title: "Defeating Prompt Injections by Design", note: "Enforces security around the model instead of trusting the model to resist.", href: "https://arxiv.org/abs/2503.18813" },
  { title: "The Open Source AI Definition", note: "What has to be shared before an AI system can be called open source: data information, code and parameters.", href: "https://opensource.org/ai/open-source-ai-definition" },
];

// Who the showcase is about. The only place personal contact details live.
// Empty strings hide the matching link until the value is filled in.
// Keep this file free of relative imports: the check script runs it with Node's type stripping.

export const profile = {
  name: "David Gregory",
  roles: ["Software engineer", "AI engineer", "Technical leader", "Quality & security engineer"],
  // Shown once on the home page: who you are, in two sentences.
  intro:
    "I design, build and run production software end to end: product, architecture, AI agents, data, infrastructure and delivery. Every app on this site was built and is operated by me for Energia Power, an Ohio commercial energy brokerage.",
  photo: "/images/david-gregory.webp", // 400x400 headshot, metadata stripped
  linkedin: "https://www.linkedin.com/in/david-gregory/",
  email: "daav817@yahoo.com", // the one address allowed on the site; the content check rejects any other
  company: { name: "Energia Power LLC", url: "https://www.energiapower.llc" },
};

// The three roles you're hiring for, each backed by apps on the site.
export const strengths: { title: string; body: string; evidence: string[] }[] = [
  {
    title: "Software engineering",
    body: "Typed, tested, multi-tenant systems with the hard parts done properly: row-level security, explicit state machines, idempotent handlers, decimal money and audit logs.",
    evidence: ["ebroker", "energia-app", "pdf-edit"],
  },
  {
    title: "AI engineering",
    body: "LLM agents that do real work behind human approval gates, document extraction with review queues, and reinforcement-learning agents trained in a stochastic simulator.",
    evidence: ["ebroker", "petros"],
  },
  {
    title: "Technical leadership",
    body: "Owning the whole lifecycle: product decisions, architecture, security posture and a shared GitOps platform that every app ships through with the same standards.",
    evidence: ["platform", "virus-scan", "investco"],
  },
  {
    title: "Quality & security",
    body: "Over 1,500 automated tests, nightly end-to-end runs, image scanning, default-deny networking, single sign-on with MFA and secrets that never sit in git in plain text.",
    evidence: ["ebroker", "virus-scan", "platform"],
  },
];

// Shown under the intro. Keep each one checkable against the repos.
export const stats: { n: string; label: string }[] = [
  { n: "7", label: "apps designed and built solo" },
  { n: "1,500+", label: "automated tests" },
  { n: "3", label: "node Kubernetes cluster I run" },
];

// Who the showcase is about. The only place personal contact details live.
// Empty strings hide the matching link until the value is filled in.
// Keep this file free of relative imports: the check script runs it with Node's type stripping.

export const profile = {
  name: "David Gregory",
  title: "David Gregory, Ph.D.",
  roles: ["Software engineering", "QA automation", "AI engineering", "Platform and release management"],
  headline: "Software systems engineering dedicated to secure, accountable AI",
  intro:
    "I build and test AI software for business, from the first design to daily operation. I've worked in software, QA and release management for more than 20 years, most recently at SAIC.",
  // The two readers this site is for. Same evidence, different starting point.
  paths: [
    { title: "If you're hiring", body: "See what I've built, how it's tested and what isn't finished.", href: "#apps", label: "See the work" },
    { title: "If your company wants to use AI", body: "See how I keep data private and people in charge, and how we could work together.", href: "/advisory", label: "Working with me" },
  ],
  photo: "/images/david-gregory-headshot.webp", // 800x800 headshot, metadata stripped
  linkedin: "https://www.linkedin.com/in/david-gregory/",
  email: "david@energiapower.llc", // the one address allowed on the site; the content check rejects any other
  company: { name: "Energia Power LLC", url: "https://www.energiapower.llc" },
};

// Skills, with links to where each one shows on this site.
export const strengths: { title: string; body: string; evidence: string[] }[] = [
  {
    title: "Software engineering",
    body: "I build web applications, services and databases, mostly in TypeScript, Python and PostgreSQL. I also work with C#/.NET, SQL Server and AWS.",
    evidence: ["ebroker", "energia-app", "pdf-edit"],
  },
  {
    title: "QA automation",
    body: "I build automated tests and the pipelines that run them on every change. The projects here have more than 1,500 automated tests.",
    evidence: ["ebroker", "sign", "investco"],
  },
  {
    title: "AI engineering",
    body: "I build AI that reads documents and drafts work for a person to approve. I also test how AI agents can go wrong and how to stop them.",
    evidence: ["agent-clearance-gateway", "agent-factory", "ebroker", "petros"],
  },
  {
    title: "Platform and releases",
    body: "I run the Kubernetes cluster, deployment, monitoring and backups behind every app here.",
    evidence: ["platform", "virus-scan"],
  },
];

// Shown under the intro. Keep each one checkable against the résumé, the repos or David's own figures.
// `app` is the project a number comes from: its page is linked under the number.
export const stats: { n: string; label: string; app?: string }[] = [
  { n: "20+", label: "years in software, QA and releases" },
  { n: "1,500+", label: "automated tests across these projects" },
  { n: "10 min", label: "to request pricing from all our energy suppliers. By hand it took about 2 hours", app: "ebroker" },
  { n: "0 of 10", label: "scripted data thefts got past my AI gateway prototype", app: "agent-clearance-gateway" },
];

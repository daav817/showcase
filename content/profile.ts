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

// Career history, from the résumé. Newest first.
export const career: { when: string; where: string; what: string }[] = [
  { when: "2022 – present", where: "Energia Power LLC", what: "Founder of this Ohio commercial energy brokerage. I provide oversight and build and run its software." },
  { when: "2021 – 2025", where: "SAIC", what: "Senior Principal Software Engineer, and Product Release Manager from 2024. I managed releases of AI/ML products for federal customers, including a modernized data platform, and built services on AWS and Kubernetes." },
  { when: "2013 – 2021", where: "Ontario Systems", what: "Senior software engineer on healthcare products, then manager of learning services, then lead QA engineer. I built the automated test framework and helped teams move from manual testing to CI/CD. I was also QA manager there from 2002 to 2007." },
  { when: "2013", where: "Kent State University", what: "Ph.D. in Educational Administration, with a focus on quantitative research and statistics. I have also taught programming and databases at Stark State College." },
];

// Skills, with links to where each one shows on this site.
export const strengths: { title: string; body: string; evidence: string[] }[] = [
  {
    title: "Software engineering",
    body: "I started with C#/.NET and SQL Server, and later built AWS services and REST APIs at SAIC. Today I work mostly in TypeScript, Python and PostgreSQL.",
    evidence: ["ebroker", "energia-app", "pdf-edit"],
  },
  {
    title: "QA automation",
    body: "I have led QA teams and built a Selenium test framework and integration tests that run in Jenkins and Bamboo. The projects here have more than 1,500 automated tests.",
    evidence: ["ebroker", "sign", "investco"],
  },
  {
    title: "AI engineering",
    body: "I build AI that reads documents and drafts work for a person to approve. I also test how AI agents can go wrong and how to stop them.",
    evidence: ["agent-clearance-gateway", "ebroker", "petros"],
  },
  {
    title: "Platform and releases",
    body: "I managed product releases at SAIC. Here I run the Kubernetes cluster, deployment, monitoring and backups behind every app.",
    evidence: ["platform", "virus-scan"],
  },
];

// Shown under the intro. Keep each one checkable against the résumé, the repos or David's own figures.
export const stats: { n: string; label: string }[] = [
  { n: "20+", label: "years in software, QA and releases" },
  { n: "1,500+", label: "automated tests across these projects" },
  { n: "10 min", label: "to request pricing from all our energy suppliers. By hand it took about 2 hours" },
  { n: "0 of 10", label: "scripted data thefts got past my AI gateway prototype" },
];

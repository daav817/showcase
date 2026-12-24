// Who the showcase is about. The only place personal contact details live.
// Empty strings hide the matching link until the value is filled in.
// Keep this file free of relative imports: the check script runs it with Node's type stripping.

export const profile = {
  name: "David Gregory",
  roles: ["Senior software engineer", "AI engineer", "Release & platform engineering", "Technical leader", "QA automation & security"],
  // Home page intro in David's words, with career facts from his résumés. `intro` is always shown;
  // `introMore` opens with "Read more".
  intro:
    "Hello! I'm a software engineer with more than 20 years in development, QA automation and release management, most recently as a Senior Principal Software Engineer and Product Release Manager at SAIC. Today I design, build and run production-level software end to end with the assistance of AI agents from Claude Code, Antigravity, and Cursor.",
  introMore: [
    "Over the years I have been exposed to all stages of the SDLC: product design, architecture, coding, quality, data, infrastructure, release management, and AI model management. At SAIC I managed releases of AI/ML products on a modernized federal data platform and worked on their AWS and Kubernetes infrastructure. Before that, at Ontario Systems, I was a senior software engineer on healthcare products, then manager of learning services, then lead QA engineer, where I built the automated regression framework and moved the teams from manual testing to CI/CD. Along the way I taught programming and databases at Stark State College and earned a Ph.D. at Kent State focused on quantitative research and statistics.",
    "Every app on this site has a purpose and is operated by me. Some of them were created to assist my beautiful wife as she runs another business (i.e., Energia Power LLC, an Ohio commercial energy brokerage), whereas others were developed to just make life easier in some way.",
    "My goal is to ethically and responsibly engage AI and build useful tools to make life easier in some way...and to have some fun in the process. I love being creative and thus far, I have only scratched the surface.",
    "Please reach out to me as I would love to connect with other entrepreneurs/engineers/tekkies who love to create, solve problems while having fun and helping others.",
  ],
  photo: "/images/david-gregory-headshot.webp", // 800x800 headshot, metadata stripped
  linkedin: "https://www.linkedin.com/in/david-gregory/",
  email: "daav817@yahoo.com", // the one address allowed on the site; the content check rejects any other
  company: { name: "Energia Power LLC", url: "https://www.energiapower.llc" },
};

// What I bring: the career behind each strength, then where the apps on this site show it.
export const strengthsIntro =
  "The apps on this site are recent examples. Each strength below goes back through my career, and the links show where to see it here.";
export const strengths: { title: string; body: string; evidence: string[] }[] = [
  {
    title: "Software engineering",
    body: "More than 20 years of building software: C#/.NET and SQL Server applications early on, healthcare products at Ontario Systems, and AWS microservices, REST APIs and SQL Server/PostgreSQL tuning at SAIC. The apps here show how I build today: typed, tested systems with row-level security, explicit state machines, idempotent jobs and audit logs.",
    evidence: ["ebroker", "energia-app", "pdf-edit"],
  },
  {
    title: "AI engineering",
    body: "At SAIC I managed releases of AI/ML products and built internal Python API tools to manage the models. Here: LLM agents that do real work behind human approval gates, document extraction with a review queue, and a reinforcement-learning agent trained in a simulator.",
    evidence: ["agent-clearance-gateway", "ebroker", "petros"],
  },
  {
    title: "Technical leadership",
    body: "Product release manager at SAIC, working with developers, product owners and IT leadership on release plans, defects and federal compliance. Lead QA engineer and manager of learning services at Ontario Systems. Founder of Energia Power and board chairman of a charter school. Here I own every app from product decisions to the platform it runs on.",
    evidence: ["platform", "virus-scan", "investco"],
  },
  {
    title: "QA automation & security",
    body: "QA has run through my whole career: QA manager at Ontario Systems in the 2000s, later lead QA engineer, where I built a Selenium and Cucumber regression framework and moved the teams to CI/CD, then integration-test pipelines in Jenkins and Bamboo at SAIC. Here: over 1,500 automated tests, nightly end-to-end runs, image scanning, default-deny networking and single sign-on with MFA.",
    evidence: ["ebroker", "virus-scan", "platform"],
  },
];

// Shown under the intro. Keep each one checkable against the résumé or the repos.
export const stats: { n: string; label: string }[] = [
  { n: "20+", label: "years in software, QA and releases" },
  { n: "1,500+", label: "automated tests" },
  { n: "160+", label: "versioned releases" },
  { n: "100%", label: "of brokerage data tables locked by row-level security" },
  { n: "Nightly", label: "encrypted backups, the key held only by me" },
  { n: "2FA", label: "on every internet-facing app that holds business data" },
  { n: "1,200+", label: "commits" },
  { n: "25+", label: "cluster services deployed from Git by Argo CD" },
  { n: "3", label: "node Kubernetes cluster I run" },
];

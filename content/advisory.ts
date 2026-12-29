// The Advisory page and the accountability principles on the home page. Plain and factual:
// no client claims, prices or promises that depend on someone else.

export const principles: { title: string; body: string; proof: string; href: string; label: string }[] = [
  { title: "Your data stays yours", body: "Decide what the AI may see, and keep everything else away from it.", proof: "Files are processed in memory and never stored", href: "/apps/pdf-edit", label: "PDF Edit" },
  { title: "The AI is kept apart", body: "Give it access only to what the job needs, and enforce that from outside the AI.", proof: "Each protected agent runs with no network of its own", href: "/apps/agent-clearance-gateway", label: "Agent Clearance Gateway" },
  { title: "A person decides", body: "Anything that sends, signs or spends waits for someone's approval.", proof: "No price request, offer or contract goes out until a broker approves it", href: "/apps/ebroker", label: "ebroker" },
  { title: "It is tested before release", body: "Test the whole job, not just the parts, and test it again after every change.", proof: "Two complete deals run every night", href: "/apps/ebroker", label: "ebroker" },
];

export const advisory = {
  intro:
    "I help companies and family offices use AI for real work while keeping control of their data. You would work with me directly.",
  // Says plainly what the projects are, so nobody mistakes them for client work.
  basis:
    "The projects on this site are my own and Energia Power's, not client work. They show how I would build yours.",
  services: [
    {
      name: "AI security and readiness audit",
      when: "Start here if you aren't sure what AI your people already use, or where it would help.",
      body: "A one-week review with a fixed scope.",
      get: [
        "A list of the AI tools in use and the company data that reaches them",
        "The two tasks where AI is most likely to save time",
        "A design for running those tasks privately, with a record of what was done",
      ],
      related: [{ href: "/apps/agent-clearance-gateway", label: "Agent Clearance Gateway" }],
    },
    {
      name: "Private AI workspace",
      when: "For teams that want to use AI on documents they can't put in a public chat tool.",
      body: "AI tools set up in your own cloud account or on your own servers.",
      get: [
        "Sign-in through your company's existing accounts",
        "A log of who used what, and when",
        "Data retention terms agreed with the AI provider, or a model that runs entirely on your network",
      ],
      related: [{ href: "/platform", label: "Platform" }, { href: "/apps/pdf-edit", label: "PDF Edit" }],
    },
    {
      name: "From prototype to production",
      when: "For an AI project that works in a demo but isn't ready for daily use.",
      body: "I finish it, test it and set it up so your team can run it.",
      get: [
        "Automated tests, access controls and approval steps where they matter",
        "Monitoring, backups and a way to undo a bad release",
        "The code, the documentation and a handover to your team",
      ],
      related: [{ href: "/apps/ebroker", label: "ebroker" }],
    },
  ],
  steps: [
    { title: "Talk", body: "A short call about what you need. We sign a confidentiality agreement before you share anything private." },
    { title: "Audit", body: "One week. You get the findings in writing and can stop there." },
    { title: "Build", body: "In your environment, in small steps you can check as we go." },
    { title: "Hand over", body: "You keep the code and documentation. My access is removed." },
  ],
};

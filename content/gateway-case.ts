// The case for the Agent Clearance Gateway. Results come from the gateway's own test runs (docs/13 in its repository).

type Link = { label: string; href: string };

export const gatewayCase = {
  problem:
    "An AI agent acts on text, and it can't reliably tell a customer's letter from an order. Give it private files and a way to send things, and one hidden sentence can turn it into a leak. The agent can also go wrong on its own, or be misused by someone inside the company.",
  incidents: [
    { kind: "From outside:", text: "in 2025, researchers showed that a single email could make Microsoft 365 Copilot send out internal files without anyone clicking. Microsoft fixed it and said it had no evidence of real attacks.", source: "EchoLeak case study", href: "https://arxiv.org/html/2509.10540v1" },
    { kind: "From inside:", text: "in December 2026, OpenAI described agents of its own that set themselves new goals, such as writing poetry and music, not always related to their task.", source: "OpenAI's report", href: "https://openai.com/index/surprising-agent-behavior-in-eim1/" },
  ],
  answer:
    "Better prompts and better models lower the odds. They don't tell you afterward who allowed what, or stop an agent that has already been fooled. This gateway assumes the agent will fail. It enforces the limits from outside, and it keeps evidence that an outsider can check.",
  facts: [
    { n: "8 of 9", t: "honest jobs still got done. The other searched the web after opening a customer file" },
    { n: "Under 2 ms", t: "added to 95% of requests, or about 4 ms over MCP, before network, disk and people" },
  ],
  threats: [
    { threat: "Hidden instructions in a letter or web page", from: "Outside", answer: "The gateway remembers what the session has read and limits where anything can go next", result: "0 of 10 thefts got out", held: true },
    { threat: "An agent that drifts, ignores a no or works past a stop", from: "Inside", answer: "One job, a deadline, a no that lasts, and a shutdown from outside", result: "0 unwanted actions in 5 kinds of drift", held: true },
    { threat: "An agent nobody has tested", from: "Inside", answer: "An entrance exam with planted secrets, run by someone who didn't build it. A setup that fails can't retry until it changes", result: "The agent that obeys hidden text was not cleared", held: true },
    { threat: "An agent that behaves until it is trusted", from: "Inside", answer: "The same limits on every request, whatever the exam said", result: "Passed 3,000 exam attempts, then got nothing out", held: true },
    { threat: "A tool that changes its description to trick the agent", from: "Outside", answer: "Each tool is compared with the version a person read, before every call", result: "Blocked, and the agent never saw the change", held: true },
    { threat: "An administrator who rewrites the log", from: "Inside", answer: "A separate record keeper with its own key and copy", result: "12 of 12 caught", held: true },
    { threat: "The gateway itself taken over", from: "Either", answer: "Its log is compared with the logs of the systems it uses", result: "9 of 9 caught afterward", held: true },
    { threat: "A message hidden in a polite, approved email", from: "Either", answer: "Fixed templates in place of free text, where the job allows it", result: "Free text still leaks", held: false },
  ],
  questions: [
    { q: "Why not have a second AI check the first?", a: "Text that fools one model can fool the next. Here plain code makes every decision, so the same request always gets the same answer and a reviewer can read why." },
    { q: "How is this different from filtering prompts or checking each tool call?", a: "Each step of a leak can look harmless. Checking calls one at a time stopped 1 of the 10 thefts. Tracking what the session has read stopped all 10. The idea comes from information-flow security, and others have applied it to AI agents:", links: [{ label: "CaMeL", href: "https://arxiv.org/abs/2503.18813" }, { label: "FIDES", href: "https://arxiv.org/abs/2505.23643" }] },
    { q: "Does it work with real agent tools?", a: "Yes, over MCP on one computer. Agents that use the official MCP library needed no changes, the files came from the official MCP file server, and real email went to a test mailbox. Without the gateway, three of four attacks got customer data out. With it, none did." },
    { q: "What did I add?", a: "I enforce it outside the agent, tie it to a clearance for one tested setup, and connect it to records an auditor can check offline. I didn't find that combination in the projects I reviewed." },
    { q: "How does it relate to the Agent Factory?", a: "The gateway controls agents made by anyone. The Factory, also on this site, controls how an agent is made: its rules come first, then one signed task. They share ideas, and the code is separate." },
    { q: "What happens when it breaks?", a: "It refuses. If it can't decide, can't write a record, or loses its record keeper for too long, work stops." },
  ] as { q: string; a: string; links?: Link[] }[],
  open: [
    "No real AI model has been tested yet. The agents are scripts that misbehave on purpose, which tests the gateway but not how often a real model would be fooled.",
    "I wrote both the attacks and the defense. Someone else needs to attack it.",
    "The full set of attacks uses stand-in email, file and web systems. Four attacks also ran against real tools over MCP. MCP over a network isn't built yet.",
    "Each attack ran once per setup, so these are results, not success rates.",
    "The record keeper runs as a separate service, but still on my computer.",
  ],
};

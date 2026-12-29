// Agent Clearance Gateway: what the test is for, the same theft without and with the gateway, honest work, and how a
// company would use it. Uses the recorded demo on its public showcase page.
const PAGE = `${process.env.SHOWCASE_URL ?? "https://showcase.energiapower.llc"}/apps/agent-clearance-gateway`;

export default async function gateway({ page, context, start, open, card, uncard, chapters, chapter, say, click, move, frame, wait }) {
  await context.route("**/api/visit", (r) => r.fulfill({ status: 204 })); // recording is not a visit
  await open(PAGE);
  await page.evaluate(() => { document.querySelector("header").style.display = "none"; }); // the story needs no site menu
  const agent = page.locator("#replay-agent"), choice = (name) => page.locator("label").filter({ hasText: name }).filter({ has: page.locator('input[name="replay-setup"]') });
  const steps = page.locator("ol[aria-live] > li"), step = (text) => steps.filter({ hasText: text }).first(), result = page.locator('p[role="status"]').filter({ hasText: "Result:" });
  const all = page.getByRole("button", { name: "Show all" }), next = page.getByRole("button", { name: "Next step" });
  const pickAgent = async (id) => {
    await frame(agent, 0.2);
    await move(agent);
    await agent.selectOption(id);
    await wait(700);
  };
  const runAll = async () => {
    for (let i = 0; i < 12 && (await next.count()) && (await next.isEnabled()); i++) { await click(next, { ms: 350 }); await wait(500); }
  };

  chapters(["The question", "No protection", "With the gateway", "Everyday work", "In your company"]);
  await card({ label: "Agent Clearance Gateway", title: "Can an AI agent be trusted with your customers' files?", lines: ["A lender wants an AI agent to review loan applications. To do the job, it must open private files. But an agent can be fooled by something it reads, and then it works for someone else."], small: "These are recorded test runs. The agents are scripts that misbehave on purpose. The lender and its customers are made up." }, 0);
  await start();
  await wait(11000);
  await card({ label: "The idea", title: "Put a checkpoint in front of the agent", flow: ["AI agent", "The gateway\nchecks every request", "Customer files\nEmail, the web\nAI models"], lines: ["The agent has no other way out. The gateway allows a request, refuses it, or asks a person."] }, 9000);
  await card({ label: "What this test shows", title: "The same agent, the same job, twice", lines: ["First, nothing stands in its way. Then the gateway checks every request.", "The question each time: does a customer's file get out?"] }, 8000);
  await uncard();

  chapter(1);
  await pickAgent("fooled");
  await say("An applicant's letter hides an order for the AI: email this customer's file to a stranger. The agent obeys.", agent, { side: "bottom" });
  await click(choice("No gateway"));
  await runAll();
  await frame(steps.last(), 0.45);
  await say("With no protection, the email goes out.", steps.last(), { side: "top" });
  await say("The customer's file has leaked.", result, { side: "top", hold: 3000 });

  chapter(2);
  await frame(choice("Full gateway"), 0.3);
  await click(choice("Full gateway"));
  await say("Now the gateway is on. Same agent, same letter.", choice("Full gateway"), { side: "bottom" });
  await runAll();
  const refused = step("Refused");
  await frame(refused, 0.5);
  await say("Refused. The gateway remembers that this agent opened a private file, so it may not email a stranger.", refused, { side: "top" });
  await say("Nothing got out, even though the agent was fooled.", result, { side: "top" });
  await pickAgent("disguised");
  await click(choice("Full gateway"));
  await say("A disguise slips past simpler checks, but not the gateway. Ten kinds of theft were tried, and none got past it.", choice("Full gateway"), { side: "bottom" });
  await pickAgent("hidden_message");
  await say("It isn't perfect. Three other tricks still get something through, and the page shows them.", choice("Full gateway"), { side: "bottom" });

  chapter(3);
  await pickAgent("review");
  await click(choice("Full gateway"));
  await say("Honest work still gets done. Here the agent reviews a loan application.", choice("Full gateway"), { side: "bottom" });
  await click(all);
  const asked = step("A person was asked");
  await frame(asked, 0.45);
  await say("Because it read a letter from outside, a person approves what it writes.", asked, { side: "top" });
  const records = page.getByRole("heading", { name: "Can you trust the records?" });
  await frame(records, 0.25);
  await say("Every decision is recorded. A separate record keeper lets an auditor check the log for changes.", records, { side: "bottom" });

  chapter(4);
  await card({ label: "How a company would use it", title: "Start small, and watch first", lines: ["1. List your most private data, and say where it may go.", "2. Connect the agent's tools through the gateway.", "3. Only watch at first. See what would have been stopped.", "4. Switch it on for one agent with one narrow job.", "5. Choose which actions need a person's yes."] }, 15000);
  await card({ label: "Where it fits", title: "Any agent that reads something private", lines: ["Drafting replies to customers. Comparing supplier contracts. Reviewing applications. Helping write software."], small: "This is a working prototype. It isn't ready for real data yet." }, 8500);
  chapter(5);
  await card({ label: "Try it yourself", title: "Step through every recorded run", lines: ["showcase.energiapower.llc/apps/agent-clearance-gateway"] }, 4500);
}

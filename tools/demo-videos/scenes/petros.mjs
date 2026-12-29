// Petros AI: run a simulated business through three seasons in the public demo, read the results, then train the agent.
export const width = 1504, dark = true; // the charts and the training controls need the room

export default async function petros({ page, start, open, card, uncard, chapters, chapter, say, click, skip, move, wait }) {
  const button = (name) => page.getByRole("button", { name });
  const spot = (x, y) => ({ waitFor: async () => {}, boundingBox: async () => ({ x, y, width: 0, height: 0 }) });

  await open("https://petros-demo.energiapower.llc/login");
  const begin = button("Start the demo");
  await begin.waitFor({ timeout: 120_000 }); // the demo sleeps when nobody uses it
  chapters(["Start", "Run", "Read the results", "Train", "Your turn"]);
  await card({ label: "Petros AI", title: "How much should a business order each day?", lines: ["Order too little and you lose sales. Order too much and stock spoils. Here an AI agent practices on a simulated business, where mistakes cost nothing."], small: "The businesses and numbers are made up." }, 0);
  await start();
  await wait(9000);
  await uncard();

  await say("Click here. No sign-up: you get your own private workspace.", begin, { side: "right" });
  await click(begin);
  await skip({ label: "Good to know", title: "Your workspace opens", lines: ["If nobody has used the demo for a while, it takes about a minute to wake up."] }, async () => {
    await page.waitForURL(/simulation/);
    await button("RUN CAMPAIGN").waitFor();
    await page.waitForTimeout(1500);
    await page.getByRole("button").first().click(); // folds the side menu, for room
    await page.getByText(/agent neural log/i).click(); // and the log
    await page.waitForTimeout(700);
  }, 5);

  await say("An agent called Petros Open is already loaded. Green means it's ready.", button(/petros_open/i).first(), { side: "bottom" });
  await say("Choose a business. This one sells fresh produce.", page.locator("select").last(), { side: "bottom" });
  chapter(1);
  const run = button("RUN CAMPAIGN");
  await say("Click Run Campaign. The agent decides what to order, every day for 90 days.", run, { side: "bottom" });
  await click(run);
  const plot = page.locator(".recharts-wrapper").first();
  await plot.waitFor({ timeout: 60_000 });
  await wait(2200);
  const chips = await page.getByRole("button", { name: /AI: / }).evaluateAll((l) => { const r = l.map((e) => e.getBoundingClientRect()); return { x: r[0].left, y: r[0].top, width: r.at(-1).right - r[0].left, height: r[0].height }; });
  await say("The same business was run three ways: a normal season, a port strike and a holiday rush.", chips, { side: "bottom" });

  chapter(2);
  const freight = button(/^freight$/i);
  await say("The squares mark events such as deliveries. Turn Freight off to see the lines.", freight, { side: "bottom" });
  await click(freight);
  await wait(900);
  await say("Each line is the cash in the bank. The purple line is the port strike: it drops, then recovers.", plot, { side: "top" });
  const p = await plot.boundingBox();
  await move(spot(p.x + p.width * 0.2, p.y + p.height * 0.5));
  await move(spot(p.x + p.width * 0.42, p.y + p.height * 0.5), 2200);
  await wait(900);
  await click(button(/^results$/i));
  await wait(900);
  const missed = page.getByText("Missed Opportunity").nth(1).locator("..");
  await say("Results shows where the money went. In the strike, the shelves ran empty and sales were missed.", missed, { side: "bottom" });
  await click(button(/^audit grid$/i));
  await wait(600);
  await click(page.getByText("Day 10", { exact: true }));
  await wait(900);
  await say("Audit Grid lists every order, payment and event, day by day. You can check everything the agent did.", page.getByText(/Decision: /).first().locator("xpath=ancestor::tr[1]"), { side: "bottom" });

  chapter(3);
  await click(page.locator('a[href*="agents"]').first());
  await page.waitForURL(/agents/);
  await wait(1500);
  await page.locator("select").last().selectOption({ label: "Fresh Produce Distributor" });
  await say("Now train the agent. On this page, choose the business it should practice on.", page.locator("select").last(), { side: "bottom" });
  const steps = page.locator('input[type="number"]').first();
  await say("Learning steps are days of practice. 20,000 is a good first try.", steps.locator(".."), { side: "bottom" });
  const train = button(/^train$/i);
  await click(train);
  const toast = page.locator("[data-sonner-toast]").first();
  await skip({ label: "Practice", title: "The agent practices 20,000 simulated days", lines: ["This takes about 20 seconds. Then the old and new versions are compared over 50 simulated runs."] }, async () => {
    await page.waitForTimeout(1500);
    await toast.filter({ hasText: "simulated runs" }).waitFor({ timeout: 100_000 });
  }, 7);
  await say("The new version only takes over if it's clearly better. Either way, you see both results.", toast, { side: "left", hold: 7000 });

  chapter(4);
  await card({ label: "What this is for", title: "Test an agent before it spends real money", lines: ["See how it handles a bad month, check its decisions, and compare it with the last version. The Designer page lets you change the business and the disruptions."] }, 9500);
  chapter(5);
  await card({ label: "Try it yourself", title: "Run a business through a port strike", lines: ["petros-demo.energiapower.llc"], small: "No sign-up. Your workspace is deleted after 24 hours." }, 7000);
}

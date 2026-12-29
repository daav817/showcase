// Sign: from a sample contract to a checked, sealed PDF. Uses the public demo, which emails nothing and is wiped every night.
import { readFile } from "node:fs/promises";

export default async function sign({ page, context, start, open, card, uncard, chapters, chapter, say, click, type, skip, reveal, frame, wait }) {
  const button = (name, exact = false) => page.getByRole("button", { name, exact });

  await open("https://sign-demo.energiapower.llc");
  chapters(["Prepare", "Sign", "Check"]);
  await card({ label: "Sign", title: "A contract signed by two people, without paper", lines: ["A small company and its supplier agree on a service contract. Follow it from the unsigned PDF to a sealed copy that anyone can check."], small: "The contract and the people are made up. Nothing is emailed in this demo." }, 0);
  await start();
  await wait(8500);
  await uncard();

  const first = button("Use this sample").first();
  await say("Start with the contract. Two people need to sign this one.", first);
  await click(first);
  await page.locator(".suggestion").first().waitFor();
  await page.waitForLoadState("networkidle");

  const accept = button("Use this suggestion"), found = page.locator(".suggestion");
  await reveal(found.first(), 0.35);
  const a = await found.first().boundingBox(), z = await found.last().boundingBox();
  await say("Sign found the signature lines by itself. Blue is for the customer, orange for the supplier.",
    { x: Math.min(a.x, z.x) - 26, y: a.y - 30, width: Math.max(a.width, z.width) + 56, height: z.y + z.height - a.y + 36 }, { side: "right" });
  for (let left = await accept.count(); left > 0; left--) await click(accept.first(), { ms: 330 });
  await wait(700);
  await say("Both places are set. The sender can still move any box, or add more.", null, { hold: 3600 });
  await click(button("Next: review"));

  await type(page.locator("#message"), "Please sign by Friday. Thank you.");
  await wait(400);
  await click(button("Send", true));
  const asPat = page.getByText("Sign as Pat Customer").first();
  await say("Each person gets a private link by email, in order. Nobody needs an account. Here we open Pat's link ourselves.", asPat, { side: "bottom" });
  const envelope = page.url();
  chapter(1);
  await open(() => click(asPat).then(() => page.waitForURL(/\/s\//)));

  const agree = page.getByRole("checkbox", { name: /I agree to use electronic/ });
  await agree.and(page.locator(":enabled")).waitFor();
  await say("This is Pat's screen. First, Pat agrees to sign electronically.", page.locator("label.check"), { side: "bottom" });
  await click(agree);
  await click(button("Continue"));
  await wait(900);
  await click(button("Sign here").first());
  await say("Pat picks a signature style, or draws one. No printing or scanning.", page.locator(".styles"), { side: "top" });
  await click(page.getByRole("radio").nth(1));
  await wait(500);
  await click(button("Adopt and sign"));
  await wait(600);
  await frame(page.locator(".sfield").first(), 0.5);
  await wait(1500);
  await click(button("Finish", true));
  await page.getByText("sign as the next person").waitFor();
  await wait(900);

  await skip({ label: "Pat has signed", title: "Now it's the supplier's turn", lines: ["Sam gets a private link and signs the same way."] }, async () => {
    const off = await context.newPage();
    await off.goto(envelope, { waitUntil: "networkidle" });
    await Promise.all([off.waitForURL(/\/s\//), off.getByText("Sign as Sam Supplier").first().click()]);
    const on = (name, exact = false) => off.getByRole("button", { name, exact }), ok = off.getByRole("checkbox", { name: /I agree to use electronic/ });
    await ok.and(off.locator(":enabled")).waitFor();
    await ok.click();
    await on("Continue").click();
    await on("Sign here").first().click();
    await on("Adopt and sign").click();
    const title = off.getByRole("textbox", { name: "Your title" });
    await off.waitForTimeout(700);
    if (await title.count()) await title.fill("Sales manager");
    await on("Finish", true).click();
    await off.getByText("Everyone has signed").waitFor({ timeout: 40_000 });
    const done = off.url();
    await off.close();
    await page.bringToFront();
    await open(done);
  }, 5);

  chapter(2);
  const get = page.getByText("Download the signed PDF");
  await say("Everyone has signed. The finished PDF is sealed, and it lists who signed and when.", get, { side: "bottom" });
  const [file] = await Promise.all([page.waitForEvent("download"), click(get)]);
  const pdf = await readFile(await file.path());
  await wait(500);

  await open("https://sign-demo.energiapower.llc/verify");
  const drop = page.locator(".dropzone"), verdict = page.locator(".verdict");
  await say("Months later, anyone can check the file here. It stays on their computer. Only a fingerprint of it is sent.", drop, { side: "bottom" });
  const choose = async (name, buffer) => {
    const [picker] = await Promise.all([page.waitForEvent("filechooser"), click(page.getByText("Choose a file"))]);
    await picker.setFiles({ name, mimeType: "application/pdf", buffer });
    await verdict.waitFor();
    await wait(500);
  };
  await choose("Service agreement, signed.pdf", pdf);
  await frame(verdict.locator(".verdict-head"), 0.36);
  await say("Genuine and unchanged, with who signed and when.", verdict.locator(".verdict-head"), { side: "top", hold: 4200 });

  const changed = Buffer.from(pdf), spot = changed.indexOf("/CreationDate (D:20") + 19;
  if (spot < 19) throw new Error("no creation date to change");
  changed[spot] = changed[spot] === 0x31 ? 0x32 : 0x31;
  await skip({ label: "What if someone changes it?", title: "Now a copy with one character changed", lines: ["To the eye, the two files look the same."] }, async () => {}, 4.5);
  await page.evaluate(() => scrollTo({ top: 0, behavior: "smooth" }));
  await wait(700);
  await choose("Service agreement, changed.pdf", changed);
  await frame(verdict.locator(".verdict-head"), 0.36);
  await say("The check catches it: the seal is broken.", verdict, { side: "top", hold: 5000 });
  chapter(3);
  await card({ label: "Try it yourself", title: "Signed, sealed and easy to check", lines: ["No account and no paper. Anyone who has the file can prove it wasn't changed."], small: "sign-demo.energiapower.llc. Nothing is emailed, and the demo is wiped every night." }, 7000);
}

// PDF Edit: how to remove private details for good in the public demo, and how to check that they are gone.
export const width = 1344, dark = true; // the redaction toolbar needs the room

export default async function pdfEdit({ page, start, open, card, uncard, chapters, chapter, say, click, type, wait }) {
  const button = (name, exact = false) => page.getByRole("button", { name, exact }), bar = page.locator(".context-bar");
  page.on("dialog", (d) => d.accept()); // the browser's own "are you sure" box, which a recording can't show

  await page.addInitScript(() => { delete window.showSaveFilePicker; }); // no save window here, so the app downloads the file instead
  await open("https://pdf-demo.energiapower.llc");
  chapters(["Open", "Mark", "Remove", "Check", "Save"]);
  await card({ label: "PDF Edit", title: "Remove private details for good", lines: ["Draw a black box over a name, and the name can still be in the file. Someone could copy it out.", "PDF Edit deletes the words themselves."], small: "The agreement in this demo is a made-up sample." }, 0);
  await start();
  await wait(9000);
  await uncard();

  const sample = button("Open a sample PDF");
  await say("Start with the sample. You can also drop in your own file, but nothing confidential: this is a public demo.", sample, { side: "bottom" });
  await click(sample);
  const sheet = page.locator("canvas").first();
  await sheet.waitFor();
  await wait(2200);
  const s = await sheet.boundingBox();
  await say("You need to share this agreement, but not the name, phone number, email or Social Security number.", { x: s.x + 62, y: s.y + 222, width: 460, height: 72 }, { side: "right", hold: 6800 });

  chapter(1);
  const redact = button(/^redact/i).first();
  await say("Click the Redact tool.", redact, { side: "bottom" });
  await click(redact);
  await wait(400);
  await type(page.getByPlaceholder("Find words to redact"), "Morgan Ellis");
  for (const kind of ["SSNs", "Phone numbers", "Emails"]) await click(page.getByLabel(kind), { ms: 420 });
  await say("Type the words to remove, and tick the kinds of details to look for.", bar, { side: "bottom" });
  await click(button("Find and mark"));
  await page.getByText(/^Marked \d+ matches/).waitFor();
  await wait(900);
  await say("Every match is marked, on every page. Look them over. The × takes a mark off.", { x: s.x + 62, y: s.y + 222, width: 460, height: 72 }, { side: "right" });

  chapter(2);
  const apply = button("Apply redactions");
  await say("Apply deletes everything under the marks. The app asks if you're sure first.", apply, { side: "bottom" });
  await click(apply);
  await page.getByText(/^Redactions applied/).waitFor();
  await wait(1000);
  await say("The words are deleted from the file, not just covered.", { x: s.x + 62, y: s.y + 222, width: 460, height: 72 }, { side: "right" });

  chapter(3);
  await click(redact);
  await wait(400);
  await click(button("Find and mark"));
  const none = page.getByText("No matches found.");
  await none.waitFor();
  await wait(500);
  await say("Check it yourself: search for the same details again. Nothing is found.", none, { side: "bottom" });

  chapter(4);
  await click(button("Menu", true));
  const save = page.getByText("To this computer…");
  await say("Open the menu and save your clean copy. The server doesn't keep your file.", save, { side: "left" });
  const [file] = await Promise.all([page.waitForEvent("download"), click(save)]);
  await file.saveAs("out/pdf-edit/redacted.pdf");
  await wait(1800);
  await card({ label: "When to use it", title: "Before a document leaves your company", lines: ["Contracts, bills, applications: anything with a name or an account number in it.", "It also edits words, splits and joins files, and puts pages in order."] }, 8000);
  chapter(5);
  await card({ label: "Try it yourself", title: "Take the sample apart", lines: ["pdf-demo.energiapower.llc", "No sign-up. Files up to 20 MB and 40 pages."], small: "Please don't upload anything confidential to the public demo." }, 7000);
}

import { test } from "node:test";
import assert from "node:assert/strict";
import { getDocument, isDocumentId, pdfFilename } from "../lib/server/documents.ts";

test("only a full id reaches the database", async () => {
  assert.ok(isDocumentId("3f0c1a52-6b7d-4e8f-9a10-1b2c3d4e5f60"));
  for (const bad of ["", "1", "../x", "3f0c1a52-6b7d-4e8f-9a10-1b2c3d4e5f60' OR 1=1"]) {
    assert.equal(isDocumentId(bad), false);
    assert.equal(await getDocument(bad), null);
  }
});

test("a title can't alter the file name header", () => {
  assert.equal(pdfFilename("Quarterly notes"), "Quarterly notes.pdf");
  assert.equal(pdfFilename('a"\r\nX-Evil: 1'), "aX-Evil 1.pdf");
  assert.equal(pdfFilename("***"), "document.pdf");
});

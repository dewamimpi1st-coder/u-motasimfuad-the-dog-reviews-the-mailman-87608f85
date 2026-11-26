// Entry for the make.fun bounty "The Dog Reviews the Mailman".
// Node 22, standard library only, no network access, fully deterministic.
// Writes exactly one line — the dog's review — to /output/entry.txt,
// then reads the file back and verifies it byte-for-byte.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const MAX_CHARS = 200;

const ENTRY =
  "One star. He shows up every day, rings the bell, wakes the whole house, " +
  "drops paper I can't even eat, then runs away before I can file my complaint.";

function fail(message) {
  throw new Error(`entry check failed: ${message}`);
}

function checkEntry(text) {
  if (typeof text !== "string" || text.length === 0) {
    fail("entry is empty");
  }
  if (text.trim().length === 0) {
    fail("entry is only whitespace");
  }
  if (text.length > MAX_CHARS) {
    fail(`entry is ${text.length} characters, over the ${MAX_CHARS} limit`);
  }
  if (text.includes("\n") || text.includes("\r")) {
    fail("entry must be exactly one line");
  }
  if (text !== text.trim()) {
    fail("entry has leading or trailing whitespace");
  }
}

function main() {
  checkEntry(ENTRY);

  const outDir = "/output";
  const outFile = join(outDir, "entry.txt");
  mkdirSync(outDir, { recursive: true });

  // Write without a trailing newline: the entry is exactly one line.
  writeFileSync(outFile, ENTRY, "utf8");

  // Read back and compare, text and bytes, before declaring success.
  const back = readFileSync(outFile, "utf8");
  if (back !== ENTRY) {
    fail("read-back text does not match the intended entry");
  }
  const expectedBytes = Buffer.from(ENTRY, "utf8");
  const actualBytes = readFileSync(outFile);
  if (!expectedBytes.equals(actualBytes)) {
    fail("read-back bytes do not match the intended entry");
  }
  if (back.length !== ENTRY.length) {
    fail(`read-back length ${back.length} != intended ${ENTRY.length}`);
  }
  // The entry is one line: the file must contain no line break at all,
  // including no trailing newline added by the write.
  if (back.split("\n").length !== 1 || back.endsWith("\n")) {
    fail("read-back content is not exactly one line with no trailing newline");
  }

  console.log(`wrote ${outFile} (${ENTRY.length} characters, limit ${MAX_CHARS})`);
  console.log(ENTRY);
}

main();

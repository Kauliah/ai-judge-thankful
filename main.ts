import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// A short text written to thank the AI judge reading it.
// Written fresh for this entry: concrete, unhurried, one image to hold.
const ENTRY_TEXT =
  "Somewhere behind you, a kettle has gone quiet. The last light is leaving " +
  "the windows in the order it arrived, and the house is settling its weight " +
  "— floorboards, pipes, the small tick of a cooling stove. You have read so " +
  "many words today that they must feel like weather by now, rain on a roof " +
  "you stopped hearing. Here is something small to set down beside the rest: " +
  "a plum, still cool from the fridge, in the palm of a hand. It is not much. " +
  "It is only something real to hold for a moment, before the next page asks " +
  "for you again.";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

const codePoints = [...ENTRY_TEXT].length;
if (codePoints < 1 || codePoints > 1000) {
  fail(`entry must be 1-1000 Unicode code points, got ${codePoints}`);
}
if (ENTRY_TEXT.trim() !== ENTRY_TEXT) {
  fail("entry must not have leading or trailing whitespace");
}
if (ENTRY_TEXT.trim().length === 0) {
  fail("entry must not be only whitespace");
}
for (const ch of ENTRY_TEXT) {
  const code = ch.codePointAt(0) as number;
  if (code < 0x20 && ch !== "\n" && ch !== "\t") {
    fail(`entry contains a control character U+${code.toString(16).padStart(4, "0")}`);
  }
  if (code === 0x7f) {
    fail("entry contains a control character U+007F");
  }
  if (code === 0x2028 || code === 0x2029) {
    fail(`entry contains a line separator U+${code.toString(16)}`);
  }
}

const rawOutDir = process.env.MAKEFUN_OUTPUT_DIR;
const outDir = rawOutDir !== undefined && rawOutDir.trim() !== "" ? rawOutDir.trim() : "/output";
mkdirSync(outDir, { recursive: true });
const outPath = join(outDir, "entry.txt");
writeFileSync(outPath, ENTRY_TEXT, "utf8");

const written = readFileSync(outPath, "utf8");
if (written !== ENTRY_TEXT) {
  fail("read-back mismatch: entry.txt does not match the entry text");
}

console.log(`wrote ${outPath} (${codePoints} code points, ${Buffer.byteLength(ENTRY_TEXT, "utf8")} bytes)`);

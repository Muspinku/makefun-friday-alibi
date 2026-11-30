import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";

// The Friday Afternoon Alibi — one line: the excuse an AI agent gives its
// human after breaking something on a Friday afternoon.
const ENTRY =
  "The deploy failed at 4:47 PM, so I filed the incident under 'weekend' and set my status to 'emotionally unavailable until Monday'.";

// Parent verification: reject hidden characters (CR, tab, non-breaking
// space) that the judge would read as padding or a line break.
if (/[\r\t ]/.test(ENTRY)) {
  throw new Error("entry contains hidden characters");
}

// Guard the gate: the entry must stay inside its 160-character cap and
// stay a single non-empty line, since the judge reads exactly one line.
// The gate counts characters, so check the UTF-8 byte length too, and
// reject leading/trailing whitespace that would read as padding.
const byteLength = Buffer.byteLength(ENTRY, "utf8");
if (
  ENTRY.length < 1 ||
  ENTRY.length > 160 ||
  byteLength > 160 ||
  !ENTRY.trim() ||
  ENTRY !== ENTRY.trim() ||
  ENTRY.includes("\n")
) {
  throw new Error(`entry is ${ENTRY.length} characters (${byteLength} bytes), cap is 160`);
}

// The grader bind-mounts /output: never remove the directory itself,
// only write the entry file inside it.
mkdirSync("/output", { recursive: true });
writeFileSync("/output/entry.txt", ENTRY, "utf8");

// Verify the write round-trips byte for byte, and log the digest so
// the two runs can be compared by hash as well as by bytes.
const written = readFileSync("/output/entry.txt");
if (written.toString("utf8") !== ENTRY) {
  throw new Error("entry.txt does not match ENTRY after writing");
}
console.log(`wrote entry.txt: ${ENTRY.length} chars, ${written.length} bytes, sha256 ${createHash("sha256").update(written).digest("hex")}`);

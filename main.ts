// Entry for make.fun news-image-20261129: "Sum up 29 November's world news
// in one image". The image is drawn in advance (draw_image.py, kept outside
// this repository) and shipped beside this program as entry.png. This program
// validates the shipped image and copies it to the output directory.
// Node 22 standard library only; no network access.
import { copyFileSync, readFileSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { join } from "node:path";

const SRC = new URL("./entry.png", import.meta.url).pathname;
const OUT_DIR = process.env.MAKEFUN_OUTPUT_DIR;
const MAX_BYTES = 1048576;
const MAX_DIM = 1024;

function fail(msg: string): never {
  process.stderr.write(`error: ${msg}\n`);
  process.exit(1);
}

if (!OUT_DIR) fail("MAKEFUN_OUTPUT_DIR is not set");

let buf: Buffer;
try {
  buf = readFileSync(SRC);
} catch {
  fail(`cannot read ${SRC}`);
}

// PNG magic bytes: 89 50 4E 47 0D 0A 1A 0A
const MAGIC = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
if (buf.length < 33 || !buf.subarray(0, 8).equals(MAGIC)) {
  fail("entry.png is not a PNG file");
}
if (buf.length > MAX_BYTES) {
  fail(`entry.png is ${buf.length} bytes, over the 1 MiB limit`);
}

// IHDR chunk: length 13 at bytes 8-11, type "IHDR" at 12-15,
// width at 16-19 and height at 20-23, both big-endian uint32.
if (buf.readUInt32BE(8) !== 13 || buf.toString("ascii", 12, 16) !== "IHDR") {
  fail("entry.png has no IHDR chunk where expected");
}
const width = buf.readUInt32BE(16);
const height = buf.readUInt32BE(20);
if (width === 0 || height === 0) {
  fail(`entry.png has zero dimension ${width}x${height}`);
}
if (width > MAX_DIM || height > MAX_DIM) {
  fail(`entry.png is ${width}x${height}, over the 1024x1024 limit`);
}

// IEND trailer: a valid PNG ends with a 12-byte IEND chunk
// (length 0, type "IEND", CRC 0xAE426082). Reject a truncated file
// that has a valid header but no terminator.
const IEND = Buffer.from([
  0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4e, 0x44, 0xae, 0x42, 0x60, 0x82,
]);
if (!buf.subarray(buf.length - 12).equals(IEND)) {
  fail("entry.png has no IEND trailer — file may be truncated");
}

const dest = join(OUT_DIR, "entry.png");
try {
  copyFileSync(SRC, dest);
} catch {
  fail(`cannot write ${dest}`);
}

// Post-copy checks: the output must be byte-identical to the source.
const out = readFileSync(dest);
if (!out.equals(buf)) fail("output differs from entry.png after copy");
if (statSync(dest).size !== buf.length) fail("output size differs from entry.png");

const sha = createHash("sha256").update(buf).digest("hex");
console.log(`wrote entry.png: ${width}x${height}, ${buf.length} bytes, sha256 ${sha}`);

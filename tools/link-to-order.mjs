#!/usr/bin/env node
// Turn a customer's invitation link (made in the builder) into a premium order folder.
//
//   node tools/link-to-order.mjs "<invitation link>" <slug>
//
// Writes orders/<slug>/order.json. Then add their photos to orders/<slug>/photos/
// (and optionally music.mp3) and run:  node tools/new-invite.mjs orders/<slug>
import fs from "node:fs";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const die = (msg) => { console.error("✗ " + msg); process.exit(1); };

const [link, slugArg] = process.argv.slice(2);
if (!link || !slugArg) die('Usage: node tools/link-to-order.mjs "<invitation link>" <slug>');

const slug = slugArg.toLowerCase().replace(/[^a-z0-9-]/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "");
if (!slug) die("Bad slug");

// Same format as docs/core/codec.js: "z" + base64url(deflate-raw(json)) or "j" + base64url(json)
const hash = link.includes("#") ? link.slice(link.indexOf("#") + 1) : link;
let data;
try {
  const body = Buffer.from(hash.slice(1), "base64url");
  const raw = hash[0] === "z" ? zlib.inflateRawSync(body) : hash[0] === "j" ? body : null;
  if (!raw) throw new Error("unknown link format");
  data = JSON.parse(raw.toString("utf8"));
} catch (e) {
  die("Couldn't read that link. Copy the whole link, including everything after #. (" + e.message + ")");
}

const dir = path.join(ROOT, "orders", slug);
const file = path.join(dir, "order.json");
if (fs.existsSync(file)) die(`${path.relative(ROOT, file)} already exists — pick another slug or delete it first`);
fs.mkdirSync(path.join(dir, "photos"), { recursive: true });
fs.writeFileSync(file, JSON.stringify({ slug, ...data }, null, 2) + "\n");

console.log(`✓ Wrote ${path.relative(ROOT, file)} (${data.type || "unknown type"})`);
console.log(`  Next: put photos in orders/${slug}/photos/ (optional music.mp3), then run`);
console.log(`        node tools/new-invite.mjs orders/${slug}`);

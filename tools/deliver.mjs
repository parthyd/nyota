#!/usr/bin/env node
// One step from a customer's details link to their short, final invitation link.
//
//   node tools/deliver.mjs "<link from the customer's email>" [short-name]
//       → builds nyotainvites.com/<short-name>/ (default: pooja-weds-vihaan), publishes it, prints the link
//
//   node tools/deliver.mjs <short-name>
//       → rebuilds and republishes an existing order (after adding photos to orders/<short-name>/photos/,
//         a music.mp3, or editing orders/<short-name>/order.json)
//
// Add --no-publish to only build locally (nothing is pushed).
// orders/ is gitignored: the customer's order file and originals stay on this computer, so back it up.
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import zlib from "node:zlib";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "site.json"), "utf8"));
const RESERVED = new Set(["core", "create", "i", "assets", "demo", "_local", "cname", "index.html", ".nojekyll"]);
const die = (msg) => { console.error("✗ " + msg); process.exit(1); };
const run = (cmd, args) => execFileSync(cmd, args, { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] }).toString().trim();

const args = process.argv.slice(2);
const publish = !args.includes("--no-publish");
const [first, nameArg] = args.filter((a) => !a.startsWith("--"));
if (!first) die('Usage: node tools/deliver.mjs "<customer details link>" [short-name]\n       node tools/deliver.mjs <short-name>     (rebuild an existing order)');

const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(DOCS, "core", "types.js"), "utf8"), ctx);
const TYPES = ctx.window.NYOTA_TYPES;

const slugify = (s) => String(s || "").toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim()
  .replace(/[\s_]+/g, "-").replace(/-+/g, "-").replace(/^-|-$/g, "").slice(0, 60);
const taken = (s) => RESERVED.has(s) || fs.existsSync(path.join(DOCS, s)) || fs.existsSync(path.join(ROOT, "orders", s));

let slug;
const isLink = first.includes("#") || /^[zj][A-Za-z0-9_-]{20,}$/.test(first);
if (isLink) {
  // Same format as docs/core/codec.js: "z" + base64url(deflate-raw(json)) or "j" + base64url(json)
  const hash = first.includes("#") ? first.slice(first.indexOf("#") + 1) : first;
  let data;
  try {
    const body = Buffer.from(hash.slice(1), "base64url");
    const raw = hash[0] === "z" ? zlib.inflateRawSync(body) : hash[0] === "j" ? body : null;
    if (!raw) throw new Error("unknown link format");
    data = JSON.parse(raw.toString("utf8"));
  } catch (e) { die("Couldn't read that link. Copy the whole link, including everything after #. (" + e.message + ")"); }
  const T = TYPES[data.type];
  if (!T) die(`Unknown invitation type "${data.type}"`);

  // short name: given, or from the names (Pooja weds Vihaan → pooja-weds-vihaan)
  const names = T.headline(data).filter(Boolean);
  const base = slugify(nameArg || (names.length ? names.join(` ${T.joiner && T.joiner !== "&" ? T.joiner : "and"} `) : T.label));
  if (!base) die("Couldn't make a short name. Pass one: node tools/deliver.mjs \"<link>\" my-short-name");
  if (nameArg && taken(base)) die(`"${base}" is already used. Pick another short name.`);
  slug = base;
  for (let n = 2; taken(slug); n++) slug = `${base}-${n}`;

  const dir = path.join(ROOT, "orders", slug);
  fs.mkdirSync(path.join(dir, "photos"), { recursive: true });
  delete data.musicUrlInput;
  fs.writeFileSync(path.join(dir, "order.json"), JSON.stringify({ slug, ...data }, null, 2) + "\n");
  console.log(`✓ Saved the order as orders/${slug}/`);
} else {
  slug = slugify(first);
  if (!fs.existsSync(path.join(ROOT, "orders", slug, "order.json"))) die(`No order called "${slug}". Pass the customer's link instead.`);
}

// Build the trusted, watermark-free page (with any photos/music in the order folder)
try { process.stdout.write(run("node", ["tools/new-invite.mjs", path.join("orders", slug)]) + "\n"); }
catch (e) { die("Building the invitation failed:\n" + (e.stderr || e.stdout || e.message)); }

const url = `${SITE.siteUrl.replace(/\/$/, "")}/${slug}/`;
if (publish) {
  try {
    const branch = run("git", ["rev-parse", "--abbrev-ref", "HEAD"]);
    if (branch !== "main") die(`Switch to the main branch first (you're on "${branch}"), or use --no-publish.`);
    run("git", ["pull", "-q", "--rebase", "--autostash"]);
    run("git", ["add", "--", path.join("docs", slug)]);   // orders/ stays private on this computer (gitignored)
    const staged = run("git", ["diff", "--cached", "--name-only"]);
    if (staged) {
      run("git", ["commit", "-q", "-m", `Invitation: ${slug}`]);
      run("git", ["push", "-q"]);
      console.log("✓ Published. It goes live in about 1 minute.");
    } else console.log("✓ Nothing changed since the last publish.");
  } catch (e) { die("Publishing failed:\n" + (e.stderr || e.stdout || e.message) + "\nThe page is built in docs/" + slug + "/. You can commit and push it yourself."); }
}

console.log(`\n🔗 ${url}\n`);
console.log("Message for the customer:\n");
console.log(`Your invitation is ready! 🎉\n${url}\n\nOpen it to check everything, then share this link with all your guests. Reply here if you'd like any change. We'll update it on the same link.\n— Nyota`);

#!/usr/bin/env node
// Build a PREMIUM invitation (with photos / custom music / short link) from an order folder.
// Self-serve invitations don't need this — customers make those in docs/create/.
//
//   node tools/new-invite.mjs orders/<slug>
//
// Reads  orders/<slug>/order.json  (+ optional photos/ and music.mp3)
// Writes docs/<slug>/index.html    (+ copies the media)  →  yoursite/<slug>/
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "site.json"), "utf8"));
// same cache-busting version the engine uses for its stylesheets
const ASSET_V = (fs.readFileSync(path.join(DOCS, "core", "engine.js"), "utf8").match(/const ASSET_V = "(\?v=[^"]*)"/) || [, ""])[1];
const RESERVED = new Set(["core", "create", "i", "assets", "_local", "cname", "index.html", ".nojekyll"]);   // "demo" is reserved only in deliver.mjs

// Load the same type/theme definitions the website uses.
const ctx = { window: {} };
vm.runInNewContext(fs.readFileSync(path.join(DOCS, "core", "types.js"), "utf8"), ctx);
const TYPES = ctx.window.NYOTA_TYPES, THEMES = ctx.window.NYOTA_THEMES;

const die = (msg) => { console.error("✗ " + msg); process.exit(1); };
const arg = process.argv[2];
if (!arg) die("Usage: node tools/new-invite.mjs orders/<slug>");

const orderDir = path.resolve(arg);
const orderFile = path.join(orderDir, "order.json");
if (!fs.existsSync(orderFile)) die(`No order.json in ${orderDir}`);
let o;
try { o = JSON.parse(fs.readFileSync(orderFile, "utf8")); } catch (e) { die("order.json is not valid JSON: " + e.message); }

// ---------- validate ----------
const errs = [];
const T = TYPES[o.type];
if (!T) die(`type must be one of: ${Object.keys(TYPES).join(", ")}`);
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
const isTime = (s) => /^\d{1,2}:\d{2}$/.test(s || "");
(T.people || []).forEach((p) => { if (!/optional/i.test(p.label) && !o.people?.[p.key]?.name) errs.push(`missing people.${p.key}.name (${p.label})`); });
if (!isDate(o.date)) errs.push("date must be YYYY-MM-DD");
if (!isTime(o.time)) errs.push("time must be HH:MM (24h)");
if (!o.venue?.name && !o.venue?.address) errs.push("missing venue.name / venue.address");
(o.events || []).forEach((e, i) => {
  if (!e.name) errs.push(`events[${i}].name missing`);
  if (!isDate(e.date)) errs.push(`events[${i}].date must be YYYY-MM-DD`);
  if (!isTime(e.time)) errs.push(`events[${i}].time must be HH:MM (24h)`);
  if (e.side && !["both", "bride", "groom"].includes(e.side)) errs.push(`events[${i}].side must be both/bride/groom`);
});
if (o.rsvp?.whatsapp && !/^\d{10,15}$/.test(o.rsvp.whatsapp)) errs.push("rsvp.whatsapp must be digits with country code, e.g. 919876543210");
if (o.theme && !THEMES[o.theme]) errs.push(`theme must be one of: ${Object.keys(THEMES).join(", ")}`);
if (errs.length) die("Order has problems:\n  - " + errs.join("\n  - "));

const headline = T.headline(o).filter(Boolean).join(" & ") || T.label;
const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");
const slug = slugify(o.slug || headline);
if (!slug || RESERVED.has(slug)) die(`Bad slug "${slug}"`);

// ---------- media ----------
const out = path.join(DOCS, slug);
fs.mkdirSync(out, { recursive: true });
const photos = [];
const photoSrc = path.join(orderDir, "photos");
if (fs.existsSync(photoSrc)) {
  fs.rmSync(path.join(out, "photos"), { recursive: true, force: true });
  fs.mkdirSync(path.join(out, "photos"));
  for (const f of fs.readdirSync(photoSrc).sort()) {
    if (!/\.(jpe?g|png|webp)$/i.test(f)) continue;
    fs.copyFileSync(path.join(photoSrc, f), path.join(out, "photos", f));
    photos.push("photos/" + f);
  }
}
let music = o.music || "";                       // a library track id…
if (fs.existsSync(path.join(orderDir, "music.mp3"))) {   // …or the customer's own file
  fs.copyFileSync(path.join(orderDir, "music.mp3"), path.join(out, "music.mp3"));
  music = "music.mp3";
}

const data = { ...o, photos, music, noCredit: SITE.showCredit === false || o.noCredit === true };
delete data.slug;

// ---------- page ----------
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const [y, m, d] = o.date.split("-").map(Number);
const niceDate = new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
const base = (SITE.siteUrl || "").replace(/\/$/, "");
const pageUrl = base ? `${base}/${slug}/` : "";
const ogImage = base && photos[0] ? `${pageUrl}${photos[0]}` : "";
const title = `${headline} — ${T.label} Invitation`;

fs.writeFileSync(path.join(out, "index.html"), `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="You're invited · ${esc(niceDate)}">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(niceDate)} · Tap to open your invitation 💌">
<meta property="og:type" content="website">
${pageUrl ? `<meta property="og:url" content="${esc(pageUrl)}">\n` : ""}${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">\n` : ""}${o.marketingPixel === true ? `<script src="../assets/pixel.js" defer></script>\n` : ""}</head>
<body>
<noscript><p style="padding:24px;text-align:center">${esc(headline)} · ${esc(niceDate)} — please enable JavaScript to view this invitation.</p></noscript>
<script src="../core/types.js${ASSET_V}"></script>
<script src="../core/music/library.js${ASSET_V}"></script>
<script>window.INVITE = ${JSON.stringify(data).replace(/</g, "\\u003c")};</script>
<script src="../core/engine.js${ASSET_V}"></script>
</body>
</html>
`);

console.log(`✓ Built ${headline} (${T.label})`);
console.log(`  theme:  ${o.theme || T.theme}`);
console.log(`  photos: ${photos.length}   music: ${music || "none"}`);
console.log(`  local:  docs/${slug}/index.html`);
if (pageUrl) console.log(`  link:   ${pageUrl}`);

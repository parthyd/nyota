#!/usr/bin/env node
// Build a customer's invitation site from their order folder.
//
//   node tools/new-invite.mjs orders/<slug>
//
// Reads  orders/<slug>/order.json  (+ optional photos/ and music.mp3)
// Writes docs/<slug>/index.html    (+ copies the media)  →  yoursite/<slug>/
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const DOCS = path.join(ROOT, "docs");
const SITE = JSON.parse(fs.readFileSync(path.join(ROOT, "tools", "site.json"), "utf8"));
const RESERVED = new Set(["core", "assets", "index.html", ".nojekyll"]);
const THEMES = fs.readdirSync(path.join(DOCS, "core", "themes")).map((f) => f.replace(/\.css$/, ""));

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
const need = (v, label) => { if (!v || (typeof v === "string" && !v.trim())) errs.push(`missing ${label}`); };
const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
const isTime = (s) => /^\d{1,2}:\d{2}$/.test(s || "");
need(o.bride?.name, "bride.name");
need(o.groom?.name, "groom.name");
if (!isDate(o.wedding?.date)) errs.push("wedding.date must be YYYY-MM-DD");
if (!isTime(o.wedding?.time)) errs.push("wedding.time must be HH:MM (24h)");
need(o.venue?.name, "venue.name");
need(o.venue?.address, "venue.address");
if (!Array.isArray(o.events) || !o.events.length) errs.push("events must have at least one event");
(o.events || []).forEach((e, i) => {
  need(e.name, `events[${i}].name`);
  if (!isDate(e.date)) errs.push(`events[${i}].date must be YYYY-MM-DD`);
  if (!isTime(e.time)) errs.push(`events[${i}].time must be HH:MM (24h)`);
  if (e.side && !["both", "bride", "groom"].includes(e.side)) errs.push(`events[${i}].side must be both/bride/groom`);
});
if (o.rsvp?.whatsapp && !/^\d{10,15}$/.test(o.rsvp.whatsapp)) errs.push("rsvp.whatsapp must be digits with country code, e.g. 919876543210");
if (o.theme && !THEMES.includes(o.theme)) errs.push(`theme must be one of: ${THEMES.join(", ")}`);
if (errs.length) die("Order has problems:\n  - " + errs.join("\n  - "));

const slugify = (s) => s.toLowerCase().normalize("NFKD").replace(/[^\w\s-]/g, "").trim().replace(/[\s_]+/g, "-").replace(/-+/g, "-");
const slug = slugify(o.slug || `${o.bride.name}-${o.groom.name}`);
if (!slug || RESERVED.has(slug)) die(`Bad slug "${slug}"`);
const theme = o.theme || THEMES[0];

// ---------- output folder & media ----------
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
let music = "";
const musicSrc = path.join(orderDir, "music.mp3");
if (fs.existsSync(musicSrc)) { fs.copyFileSync(musicSrc, path.join(out, "music.mp3")); music = "music.mp3"; }

// ---------- data embedded in the page ----------
const data = {
  bride: o.bride, groom: o.groom,
  wedding: o.wedding, venue: o.venue,
  blessing: o.blessing ?? "॥ Shree Ganeshaya Namah ॥",
  tagline: o.tagline, storyLine: o.storyLine,
  events: o.events, rsvp: o.rsvp,
  closing: o.closing, hashtag: o.hashtag,
  photos, music,
  credit: SITE.showCredit === false ? "" : (SITE.brandName || ""),
  creditUrl: SITE.siteUrl || "",
};

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const couple = `${o.bride.name} & ${o.groom.name}`;
const [y, m, d] = o.wedding.date.split("-").map(Number);
const niceDate = new Date(y, m - 1, d).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
const base = (SITE.siteUrl || "").replace(/\/$/, "");
const pageUrl = base ? `${base}/${slug}/` : "";
const ogImage = base && photos[0] ? `${pageUrl}${photos[0]}` : "";

const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${esc(couple)} — Wedding Invitation</title>
<meta name="description" content="You're invited to the wedding of ${esc(couple)} · ${esc(niceDate)}">
<meta property="og:title" content="${esc(couple)} — Wedding Invitation">
<meta property="og:description" content="${esc(niceDate)} · Tap to open your invitation 💌">
<meta property="og:type" content="website">
${pageUrl ? `<meta property="og:url" content="${esc(pageUrl)}">\n` : ""}${ogImage ? `<meta property="og:image" content="${esc(ogImage)}">\n` : ""}<meta name="theme-color" content="#5a1e2b">
<link rel="stylesheet" href="../core/base.css">
<link rel="stylesheet" href="../core/themes/${theme}.css">
</head>
<body>
<noscript><p style="padding:24px;text-align:center">${esc(couple)} · ${esc(niceDate)} — please enable JavaScript to view this invitation.</p></noscript>
<script>window.INVITE = ${JSON.stringify(data).replace(/</g, "\\u003c")};</script>
<script src="../core/engine.js"></script>
</body>
</html>
`;
fs.writeFileSync(path.join(out, "index.html"), html);

console.log(`✓ Built ${couple}`);
console.log(`  theme:  ${theme}`);
console.log(`  photos: ${photos.length}   music: ${music ? "yes" : "no"}`);
console.log(`  local:  docs/${slug}/index.html`);
if (pageUrl) console.log(`  link:   ${pageUrl}`);

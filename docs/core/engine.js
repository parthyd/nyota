/* Nyota invitation engine — renders any invite type from a data object.
   Needs: core/types.js and core/music/library.js loaded first.
   NyotaRender(data, { trusted, preview })
     trusted: data comes from our own build (photos/custom music/credit removal allowed)
     preview: builder preview (no cover, no music)                                       */
(function () {
  const CORE = new URL(".", document.currentScript.src).href;
  const TYPES = window.NYOTA_TYPES || {};
  const THEMES = window.NYOTA_THEMES || {};
  const MUSIC = window.NYOTA_MUSIC || [];

  // ---------- helpers ----------
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const isDate = (s) => /^\d{4}-\d{2}-\d{2}$/.test(s || "");
  const toDate = (date, time) => {
    if (!isDate(date)) return null;
    const [y, m, d] = date.split("-").map(Number);
    const [hh, mm] = (/^\d{1,2}:\d{2}$/.test(time || "") ? time : "00:00").split(":").map(Number);
    return new Date(y, m - 1, d, hh, mm);
  };
  const fmtLong = (dt) => dt.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const fmtShort = (dt) => dt.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" });
  const fmtDate = (dt) => dt.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const fmtTime = (dt) => dt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();
  const dirUrl = (q) => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(q);
  const stamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calUrl = (title, start, hours, where) =>
    "https://calendar.google.com/calendar/render?action=TEMPLATE&text=" + encodeURIComponent(title) +
    "&dates=" + stamp(start) + "/" + stamp(new Date(start.getTime() + hours * 3600000)) +
    "&location=" + encodeURIComponent(where || "");

  // ---------- icons ----------
  const ICONS = {
    haldi: '<circle cx="24" cy="24" r="6"/><path d="M24 6c3 5 3 8 0 12-3-4-3-7 0-12zM24 42c-3-5-3-8 0-12 3 4 3 7 0 12zM6 24c5-3 8-3 12 0-4 3-7 3-12 0zM42 24c-5 3-8 3-12 0 4-3 7-3 12 0z"/>',
    mehndi: '<path d="M24 42c-8 0-12-6-12-14V16a3 3 0 0 1 6 0v8M18 14V9a3 3 0 0 1 6 0v13M24 10a3 3 0 0 1 6 0v12M30 14a3 3 0 0 1 6 0v14c0 8-4 14-12 14"/><circle cx="25" cy="31" r="3"/>',
    music: '<path d="M18 36V12l18-4v24"/><circle cx="14" cy="36" r="4"/><circle cx="32" cy="32" r="4"/>',
    wedding: '<path d="M8 40h32M12 40V20M36 40V20M8 20l16-12 16 12z"/><path d="M24 34c-3-3-5-5-5-8a5 5 0 0 1 5-4 5 5 0 0 1 5 4c0 3-2 5-5 8z"/>',
    reception: '<path d="M16 8h8l-1 12a3 3 0 0 1-6 0zM20 23v13M15 36h10M28 8h8l-1 12a3 3 0 0 1-6 0zM32 23v13M27 36h10"/>',
    ring: '<circle cx="24" cy="30" r="11"/><path d="M19 13l5-6 5 6-5 5z"/>',
    heart: '<path d="M24 40C12 31 7 25 7 18a8.5 8.5 0 0 1 17-2 8.5 8.5 0 0 1 17 2c0 7-5 13-17 22z"/>',
    cake: '<path d="M10 40h28V26H10zM10 32c4 3 7 3 10 0s7-3 10 0 6 3 8 0M24 26v-6M24 14c-2 2-2 4 0 6 2-2 2-4 0-6z"/>',
    balloon: '<ellipse cx="24" cy="18" rx="10" ry="12"/><path d="M22 30h4l-2 3zM24 33c-3 4 3 6 0 10"/>',
    home: '<path d="M8 22L24 9l16 13M12 19v21h24V19"/><path d="M20 40V29h8v11"/>',
    puja: '<path d="M10 32c2 6 8 8 14 8s12-2 14-8zM24 32V22"/><path d="M24 22c-4-4-4-8 0-14 4 6 4 10 0 14z"/>',
    food: '<circle cx="24" cy="26" r="11"/><path d="M8 12v10a3 3 0 0 0 3 3v15M11 12v8M14 12v10a3 3 0 0 1-3 3M38 12c-3 2-4 6-4 10h4v18"/>',
    party: '<path d="M10 40l8-22 12 12zM22 14l2-6M32 18l6-2M30 10l3-3M34 26l6 1"/>',
    baby: '<path d="M16 14a8 8 0 0 1 16 0v4H16z"/><path d="M14 18h20l-2 8a8 8 0 0 1-16 0z"/><path d="M24 34v8M19 42h10"/>',
    diya: '<path d="M8 28c2 7 8 11 16 11s14-4 16-11z"/><path d="M24 28v-4"/><path d="M24 24c-4-4-4-8 0-14 4 6 4 10 0 14z"/>',
    gift: '<path d="M9 20h30v7H9zM12 27v13h24V27M24 20v20"/><path d="M24 20c-3-6-10-8-10-3s7 3 10 3c3 0 10 2 10-3s-7-3-10 3z"/>',
    other: '<path d="M24 8l4.5 10 10.5 1-8 7 2.5 11L24 31l-9.5 6L17 26l-8-7 10.5-1z"/>',
  };
  const ICON_WORDS = [
    [/haldi|pithi|ubtan/i, "haldi"], [/mehndi|mehendi/i, "mehndi"], [/sangeet|music|dj|garba/i, "music"],
    [/reception|cocktail|toast/i, "reception"], [/ring|engage|roka|sagai|tilak/i, "ring"],
    [/lunch|dinner|breakfast|bhoj|feast|bhandara|prasad/i, "food"],
    [/puja|pooja|havan|katha|griha|path|jagran|aarti|bhajan|satsang|kirtan|mundan|naamkaran/i, "puja"],
    [/godh|shower|name reveal/i, "baby"], [/diwali|deepavali|lakshmi/i, "diya"],
    [/cake|birthday/i, "cake"], [/party|celebrat/i, "party"],
    [/wedding|phere|pheras|vivah|shaadi|baraat|varmala|nikah|anand/i, "wedding"],
  ];
  // colour illustrations for the functions timeline (core/art/fn/<key>.svg)
  const ART_WORDS = [
    [/haldi|pithi|ubtan/i, "haldi"], [/mehndi|mehendi/i, "mehndi"], [/sangeet|music|dj|garba|dandiya/i, "music"],
    [/baraat|barat|ghudchadi|sehra|nikasi/i, "baraat"], [/reception|cocktail|toast/i, "reception"], [/ring|engage|sagai|mangni/i, "ring"],
    [/tilak|roka|shagun|sagan|lagan/i, "tilak"], [/lunch|dinner|breakfast|bhoj|feast|bhandara|prasad/i, "food"],
    [/griha|house|home/i, "home"], [/puja|pooja|havan|katha|path|jagran|aarti|bhajan|satsang|kirtan|mundan|naamkaran|ganesh|mata/i, "puja"],
    [/cake|birthday/i, "cake"], [/party|celebrat/i, "party"],
    [/wedding|phere|pheras|vivah|shaadi|varmala|jaimala|nikah|anand|mandap|matkor|lagna/i, "wedding"],
  ];
  const ART_BY_ICON = { wedding: "wedding", ring: "ring", reception: "reception", cake: "cake", balloon: "party", home: "home", party: "party", puja: "puja" };
  const artFor = (name, typeIcon) => (ART_WORDS.find(([re]) => re.test(name || "")) || [])[1] || ART_BY_ICON[typeIcon] || "diya";
  const iconFor = (name, fallback) => {
    const k = (ICON_WORDS.find(([re]) => re.test(name || "")) || [])[1] || fallback || "other";
    return `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[k] || ICONS.other}</svg>`;
  };

  // Bump ASSET_V whenever theme CSS or artwork changes, so browsers fetch fresh styles instead of a cached copy.
  const ASSET_V = "?v=2026-11-29s";

  // ---------- stylesheet loading (avoid unstyled flash) ----------
  const loadCss = (id, href) =>
    new Promise((res) => {
      let l = document.getElementById(id);
      if (l && l.getAttribute("href") === href) return res();
      if (!l) { l = document.createElement("link"); l.id = id; l.rel = "stylesheet"; document.head.append(l); }
      l.onload = l.onerror = () => res();
      l.href = href;
      setTimeout(res, 2500);
    });

  // ---------- main ----------
  window.NyotaRender = async function (input, opts = {}) {
    const D = JSON.parse(JSON.stringify(input || {}));
    const T = TYPES[D.type] || TYPES.wedding;
    if (!opts.trusted) { delete D.photos; delete D.noCredit; if (!MUSIC.some((m) => m.id === D.music)) delete D.music; }
    const theme = THEMES[D.theme] ? D.theme : T.theme;

    document.body.style.visibility = "hidden";
    await Promise.all([loadCss("nyota-base", CORE + "base.css" + ASSET_V), loadCss("nyota-theme", CORE + "themes/" + theme + ".css" + ASSET_V)]);

    D.people = D.people || {}; D.extras = D.extras || {}; D.venue = D.venue || {};
    const names = T.headline(D).filter(Boolean);
    const joiner = T.joiner || "&";
    const headText = names.join(` ${joiner} `) || "Our Celebration";
    const headHtml = names.map(esc).join(` <span class="amp">${esc(joiner)}</span> `) || "Our Celebration";
    const sub = T.sub ? T.sub(D) : "";
    const tagHtml = (t) => { const [lead, ...rest] = String(t).split(/\n+/); return rest.length ? `<strong class="tag-lead">${esc(lead)}</strong>${esc(rest.join(" "))}` : esc(lead); };
    const main = toDate(D.date, D.time);
    const venueQ = [D.venue.name, D.venue.address].filter(Boolean).join(", ");
    // A Google Maps link chosen by the sender beats the text search (only real Google Maps URLs are accepted).
    const GMAPS_RE = /^https:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)[^\s"'<>\\]*$/i;
    const mapLink = GMAPS_RE.test(D.venue.mapUrl || "") ? D.venue.mapUrl : "";
    const pin = mapLink && (mapLink.match(/!3d(-?\d+\.\d+)!4d(-?\d+\.\d+)/) || mapLink.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/));
    const mapEmbedQ = pin ? `${pin[1]},${pin[2]}` : mapLink ? "" : venueQ;
    const mainDir = mapLink || (venueQ && dirUrl(venueQ));
    const events = (D.events || []).filter((e) => e && e.name);
    const photos = D.photos || [];
    const params = new URLSearchParams(location.search);
    let side = ["bride", "groom"].includes(params.get("side")) ? params.get("side") : "all";
    const hasSides = T.sides && events.some((e) => e.side === "bride" || e.side === "groom");
    const musicTrack = MUSIC.find((m) => m.id === D.music);
    // the sender's own song: any https link to an audio file (Google Drive / Dropbox links are converted by the builder)
    const ownSong = /^https:\/\/[^\s"'<>\\]+$/i.test(D.musicUrl || "") ? D.musicUrl : "";
    const musicSrc = musicTrack ? CORE + "music/" + musicTrack.file : (opts.trusted && D.music) || ownSong;
    const blessing = D.blessing ?? T.blessing;
    const ganesh = /गणेश|ganesh/i.test(blessing || "");
    const isCouple = names.length === 2 && (T.people || []).length === 2;
    const hasDeva = (t) => /[\u0900-\u097F]/.test(t || "");
    const peopleWithFamily = (T.people || []).filter((p) => D.people[p.key] && D.people[p.key].parents);

    const personCard = (p) => {
      const x = D.people[p.key];
      const portrait = p.key === "bride" || p.key === "groom";
      return `<div class="family-card fc-${esc(p.key)}">
        ${portrait ? `<img class="family-portrait" src="${CORE}art/people/${p.key}.svg" alt="" loading="lazy">` : ""}
        <p class="family-label">The ${esc(p.label)}</p>
        <h4 class="script">${esc(x.fullName || x.name)}</h4>
        ${x.parents ? `<p>${esc(p.relation || "Child of")}<br><strong>${esc(x.parents)}</strong></p>` : ""}
        ${x.grandparents ? `<p class="muted small">Grandchild of<br>${esc(x.grandparents)}</p>` : ""}
      </div>`;
    };

    const eventCard = (e) => {
      const dt = toDate(e.date, e.time);
      const where = [e.venue || D.venue.name, e.address || D.venue.address].filter(Boolean).join(", ");
      const evMap = GMAPS_RE.test(e.mapUrl || "") ? e.mapUrl : "";
      return `<article class="event tl" data-side="${esc(e.side || "both")}">
        <div class="tl-icon"><img src="${CORE}art/fn/${artFor(e.name, T.icon)}.svg" alt="" loading="lazy"></div>
        <span class="tl-dot" aria-hidden="true"></span>
        <div class="tl-body">
          ${dt ? `<p class="tl-date">${esc(fmtDate(dt))}</p>` : ""}
          <h4 class="tl-name">${esc(e.name)}</h4>
          <p class="tl-meta">${[dt ? fmtTime(dt) : "", e.venue || D.venue.name].filter(Boolean).map(esc).join(" · ")}</p>
          ${e.note ? `<p class="muted small">${esc(e.note)}</p>` : ""}
          <div class="event-links">
            ${dt ? `<a href="${calUrl(`${e.name} — ${headText}`, dt, 3, where)}" target="_blank" rel="noopener">Add to calendar</a>` : ""}
            ${where || evMap ? `<a href="${esc(evMap || (!e.venue && !e.address && mapLink ? mapLink : dirUrl(where)))}" target="_blank" rel="noopener">Directions</a>` : ""}
          </div>
        </div>
      </article>`;
    };

    const signature = D.hosts || headText;

    document.body.innerHTML = `
    ${opts.preview ? "" : `
    <section id="cover" class="cover">
      <div class="curtain curtain-l" aria-hidden="true"></div><div class="curtain curtain-r" aria-hidden="true"></div><div class="valance" aria-hidden="true"></div><div class="rope rope-l" aria-hidden="true"></div><div class="rope rope-r" aria-hidden="true"></div>
      <div class="cover-inner">
        <p class="cover-small">${esc(T.cover)}</p>
        <div class="ornament" aria-hidden="true">❦</div>
        <h1 class="script">${headHtml}</h1>
        ${main ? `<p class="cover-date">${esc(fmtLong(main))}</p>` : ""}
        <button id="openBtn" class="btn btn-gold">Open Invitation</button>
      </div>
    </section>`}

    <main id="main">
      <section class="hero">
        <div class="frame">
          ${blessing ? `<p class="blessing${hasDeva(blessing) ? " hi" : ""}">${esc(blessing)}</p>` : ""}
          <p class="tagline">${tagHtml(D.tagline || T.tagline)}</p>
          <h2 class="script names">${names.length > 1 ? names.map((n, i) => (i ? `<span class="amp">${esc(joiner)}</span>` : "") + `<span>${esc(n)}</span>`).join("") : `<span>${headHtml}</span>`}</h2>
          ${sub ? `<p class="sub">${esc(sub)}</p>` : ""}
          ${D.hosts && T.hostsLabel ? `<p class="hosts"><span>${esc(T.hostsLabel)}</span>${esc(D.hosts)}</p>` : ""}
          <div class="divider" aria-hidden="true"><span>✦</span></div>
          ${main ? `<p class="hero-date">${esc(fmtLong(main))}</p><p class="muted">${esc(fmtTime(main))} onwards${D.venue.city ? " · " + esc(D.venue.city) : ""}</p>` : ""}
          ${D.extras.dress ? `<p class="dress">${esc((T.extras || []).find((x) => x.key === "dress")?.label.replace(/\s*\(.*\)/, "") || "Dress code")}: <strong>${esc(D.extras.dress)}</strong></p>` : ""}
          <p class="scroll-hint" aria-hidden="true">Scroll ↓</p>
        </div>
      </section>

      ${ganesh ? `
      <section class="section reveal invocation">
        <img class="ganesha" src="${CORE}art/ganesha.webp" alt="Lord Ganesha">
        <h3 class="invoke-title hi-bold">॥ श्री गणेशाय नमः ॥</h3>
        <p class="shloka hi">वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ ।<br>निर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा ॥</p>
        <p class="shloka-en">${isCouple ? "With the divine blessings of Lord Ganesha, may this sacred union be filled with love, happiness, and endless togetherness. May every step of this beautiful journey be blessed with joy and prosperity." : "O Ganesha of the curved trunk and mighty form, as radiant as a million suns, keep every undertaking free of obstacles, always."}</p>
        ${isCouple ? `<img class="swans" src="${CORE}art/swans.webp" alt="Two swans forming a heart" loading="lazy">` : ""}
      </section>` : ""}

      ${main ? `
      <section class="section reveal day">
        <p class="remember">A Date to Remember</p>
        <h3 class="day-title">${esc(T.dayTitle || "The Big Day")}</h3>
        <p class="date-big"><span>${main.getDate()} ${esc(main.toLocaleDateString("en-IN", { month: "long" }))} ${main.getFullYear()}</span></p>
        <p class="muted">${esc(main.toLocaleDateString("en-IN", { weekday: "long" }))} · ${esc(fmtTime(main))} onwards</p>
      </section>` : ""}

      ${T.dhol ? `
      <section class="section reveal dhol-scene" aria-label="A dhol player celebrating">
        <p class="remember">Dhol baje, shehnai baje</p>
        <h3 class="section-title">Let the Celebrations Begin!</h3>
        <div class="dhol-stage">
          <span class="note n1">♪</span><span class="note n2">♫</span><span class="note n3">♪</span><span class="note n4">♬</span><span class="note n5">♫</span>
          <img class="dholi" src="${CORE}art/dhol.svg" alt="">
        </div>
      </section>` : ""}

      ${main ? `
      <section class="section reveal">
        <h3 class="section-title">Save the Date</h3>
        <div class="countdown" id="countdown">
          <div><span id="cd-d">0</span><small>Days</small></div>
          <div><span id="cd-h">0</span><small>Hours</small></div>
          <div><span id="cd-m">0</span><small>Minutes</small></div>
          <div><span id="cd-s">0</span><small>Seconds</small></div>
        </div>
        <p id="cd-done" class="cd-done" hidden>Today's the day!</p>
        <a class="btn btn-outline" target="_blank" rel="noopener" href="${calUrl(T.calTitle(headText, D), main, 4, venueQ)}">Add to Google Calendar</a>
      </section>` : ""}

      ${peopleWithFamily.length ? `
      <section class="section reveal">
        <h3 class="section-title">The Families</h3>
        <div class="families">${peopleWithFamily.map(personCard).join("")}</div>
      </section>` : ""}

      ${events.length ? `
      <section class="section reveal">
        <h3 class="section-title">${esc(T.eventsTitle || "Programme")}</h3>
        ${hasSides ? `<div class="side-picker" role="group" aria-label="Show events for">
          <button data-side="all">All events</button><button data-side="bride">Bride's side</button><button data-side="groom">Groom's side</button>
        </div>` : ""}
        <div class="events timeline">${events.map(eventCard).join("")}</div>
      </section>` : ""}

      ${!photos.length && D.wantsPhotos && opts.preview ? `
      <section class="section reveal">
        <h3 class="section-title">Our Moments</h3>
        <p class="muted">Your photos will appear here — email them to us and we'll add them.</p>
        <div class="gallery">${Array.from({ length: 6 }, () => `<div class="photo photo-slot"><span>📷</span></div>`).join("")}</div>
      </section>` : ""}

      ${photos.length ? `
      <section class="section reveal">
        <h3 class="section-title">Our Moments</h3>
        ${D.storyLine ? `<p class="muted">${esc(D.storyLine)}</p>` : ""}
        <div class="gallery">${photos.map((p, i) => `<button class="photo" data-i="${i}"><img src="${esc(p)}" alt="Photo ${i + 1}" loading="lazy"></button>`).join("")}</div>
      </section>` : ""}

      ${venueQ ? `
      <section class="section reveal">
        <h3 class="section-title">The Venue</h3>
        ${D.venue.name ? `<p class="venue-name">${esc(D.venue.name)}</p>` : ""}
        ${D.venue.address ? `<p class="muted">${esc(D.venue.address)}</p>` : ""}
        ${mapEmbedQ ? `<div class="map-wrap"><iframe title="Venue map" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
          src="https://maps.google.com/maps?q=${encodeURIComponent(mapEmbedQ)}&z=15&output=embed"></iframe></div>` : ""}
        <a class="btn btn-gold" href="${esc(mainDir)}" target="_blank" rel="noopener">Get Directions</a>
      </section>` : ""}

      ${D.rsvp && /^\d{10,15}$/.test(D.rsvp.whatsapp || "") ? `
      <section class="section reveal" id="rsvp">
        <h3 class="section-title">Will You Join Us?</h3>
        ${isDate(D.rsvp.deadline) ? `<p class="muted">Kindly reply by <strong>${esc(fmtLong(toDate(D.rsvp.deadline)))}</strong></p>` : ""}
        <form id="rsvpForm" class="rsvp-form">
          <label>Your name<input name="gname" required maxlength="80" placeholder="Full name"></label>
          <fieldset class="choice"><legend>Will you attend?</legend>
            <label><input type="radio" name="attend" value="yes" checked> Joyfully accept</label>
            <label><input type="radio" name="attend" value="no"> Regretfully decline</label>
          </fieldset>
          <label class="guests-field">Number of guests<input name="guests" type="number" min="1" max="20" value="1"></label>
          <label>A note (optional)<textarea name="note" rows="3" maxlength="600" placeholder="Your wishes…"></textarea></label>
          <button type="submit" class="btn btn-gold">Send Reply on WhatsApp</button>
        </form>
      </section>` : ""}

      <footer class="footer">
        <div class="ornament" aria-hidden="true">❦</div>
        <p class="closing">${esc(D.closing || "Your presence will make our celebration complete.")}</p>
        <p class="muted-light">With love,</p>
        <p class="script sign">${esc(signature)}</p>
        ${D.hashtag ? `<p class="hashtag">${esc(D.hashtag)}</p>` : ""}
        ${D.noCredit ? "" : `<p class="credit">Crafted with love by Nyota</p>`}
        ${musicTrack && musicTrack.credit ? `<p class="music-credit">♪ ${esc(musicTrack.credit)}</p>` : ""}
      </footer>
    </main>

    ${musicSrc && !opts.preview ? `<button id="musicBtn" class="music-btn" aria-label="Play music" hidden>♪</button><audio id="bgMusic" loop preload="none" src="${esc(musicSrc)}"></audio>` : ""}
    <div id="lightbox" class="lightbox" hidden>
      <button class="lb-close" aria-label="Close">×</button><button class="lb-prev" aria-label="Previous">‹</button>
      <img alt=""><button class="lb-next" aria-label="Next">›</button>
    </div>`;

    document.title = `${headText} — ${T.label} Invitation`;
    if (!opts.preview) document.body.classList.add("locked");
    document.body.style.visibility = "";

    // countdown
    if (main) {
      const cd = ["d", "h", "m", "s"].map((k) => $("#cd-" + k));
      let timer;
      const tick = () => {
        const ms = main - Date.now();
        if (ms <= 0) { $("#countdown").hidden = true; $("#cd-done").hidden = false; clearInterval(timer); return; }
        const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
        cd.forEach((el, i) => (el.textContent = i ? String(v[i]).padStart(2, "0") : v[i]));
      };
      timer = setInterval(tick, 1000); tick();
    }

    // side filter
    const applySide = () => {
      $$(".side-picker button").forEach((b) => b.classList.toggle("active", b.dataset.side === side));
      $$(".event").forEach((ev) => (ev.hidden = side !== "all" && ev.dataset.side !== "both" && ev.dataset.side !== side));
    };
    $$(".side-picker button").forEach((b) => b.addEventListener("click", () => { side = b.dataset.side; applySide(); }));
    applySide();

    // music
    const audio = $("#bgMusic"), mBtn = $("#musicBtn");
    const setPlaying = (on) => { mBtn.classList.toggle("playing", on); mBtn.classList.toggle("muted", !on); mBtn.setAttribute("aria-label", on ? "Pause music" : "Play music"); };
    if (audio) {
      audio.addEventListener("error", () => (mBtn.hidden = true));
      mBtn.addEventListener("click", () => (audio.paused ? audio.play().then(() => setPlaying(true)).catch(() => {}) : (audio.pause(), setPlaying(false))));
    }

    // falling flower petals (types with petals: true; the sender can switch them off)
    const startPetals = () => {
      if (!T.petals || D.petals === false || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const old = document.getElementById("nyotaPetals"); if (old) old.remove();
      const box = document.createElement("div");
      box.id = "nyotaPetals"; box.className = "petals"; box.setAttribute("aria-hidden", "true");
      const colours = ["#e8496a", "#f27a96", "#f7a9bb", "#c8203f", "#f29a1d", "#f8b630", "#fbd1dc"];
      const flower = (c) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='-10 -10 20 20'>${[0, 72, 144, 216, 288].map((a) => `<ellipse cy='-4.6' rx='3.4' ry='4.8' fill='${c}' transform='rotate(${a})'/>`).join("")}<circle r='2.4' fill='#f6c445'/></svg>`)}")`;
      const small = matchMedia("(max-width: 600px)").matches;
      const n = small ? 22 : 30;   // n equal lanes across the screen; stepping by 7 spreads consecutive petals far apart
      for (let i = 0; i < n; i++) {
        const lane = (i * 7) % n;
        const p = document.createElement("span"), isFlower = i % 3 === 0, size = isFlower ? 20 + Math.random() * 12 : 13 + Math.random() * 11;
        const c = colours[i % colours.length];
        p.className = isFlower ? "flower" : "";
        p.style.cssText = `left:calc(${((lane + 0.15 + Math.random() * 0.7) / n * 100).toFixed(2)}% - ${(size / 2).toFixed(0)}px);width:${size}px;height:${isFlower ? size : size * 0.8}px;` +
          (isFlower ? `background-image:${flower(c)};` : `background:${c};`) +
          `animation-duration:${8 + Math.random() * 7}s,${2.5 + Math.random() * 2}s;animation-delay:${(i < 8 ? i * 0.25 : Math.random() * 9).toFixed(2)}s,${-Math.random() * 3}s;`;
        box.append(p);
      }
      document.body.append(box);
    };
    startPetals();   // start as soon as the invite opens, over the cover too

    // cover
    const openBtn = $("#openBtn");
    if (openBtn) openBtn.addEventListener("click", () => {
      $("#cover").classList.add("open");
      document.body.classList.remove("locked");
      if (audio) { mBtn.hidden = false; audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); }
      setTimeout(() => ($("#cover").hidden = true), 3700);
    });

    // reveal
    if (opts.preview) $$(".reveal").forEach((el) => el.classList.add("visible"));
    else {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: 0.12 });
      $$(".reveal").forEach((el) => io.observe(el));
    }

    // lightbox
    const lb = $("#lightbox"), lbImg = $("img", lb);
    let cur = 0;
    const show = (i) => { cur = (i + photos.length) % photos.length; lbImg.src = photos[cur]; lb.hidden = false; };
    $$(".photo").forEach((p) => p.addEventListener("click", () => show(+p.dataset.i)));
    $(".lb-close", lb).addEventListener("click", () => (lb.hidden = true));
    $(".lb-prev", lb).addEventListener("click", () => show(cur - 1));
    $(".lb-next", lb).addEventListener("click", () => show(cur + 1));
    lb.addEventListener("click", (e) => { if (e.target === lb) lb.hidden = true; });
    document.addEventListener("keydown", (e) => {
      if (lb.hidden) return;
      if (e.key === "Escape") lb.hidden = true;
      if (e.key === "ArrowLeft") show(cur - 1);
      if (e.key === "ArrowRight") show(cur + 1);
    });

    // RSVP → WhatsApp
    const form = $("#rsvpForm");
    if (form) {
      const f = form.elements;
      form.addEventListener("change", () => ($(".guests-field").hidden = f["attend"].value === "no"));
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const yes = f["attend"].value === "yes";
        let msg = `*RSVP — ${T.calTitle(headText, D)}*\n\nName: ${f["gname"].value.trim()}`;
        msg += `\nResponse: ${yes ? "Joyfully accepting 🎉" : "Regretfully declining"}`;
        if (yes) msg += `\nGuests: ${f["guests"].value}`;
        if (side !== "all") msg += `\nSide: ${side === "bride" ? "Bride" : "Groom"}`;
        if (f["note"].value.trim()) msg += `\nNote: ${f["note"].value.trim()}`;
        window.open(`https://wa.me/${D.rsvp.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
      });
    }
  };

  // Built pages (tools/new-invite.mjs) embed their data as window.INVITE.
  if (window.INVITE) window.NyotaRender(window.INVITE, { trusted: true });
})();

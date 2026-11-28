/* Invitation engine — renders a full invitation from window.INVITE.
   Shared by every customer site; never edit per customer. */
(function () {
  const D = window.INVITE;
  if (!D) return;

  // ---------- helpers ----------
  const esc = (s) =>
    String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const toDate = (date, time = "00:00") => {
    const [y, m, d] = date.split("-").map(Number);
    const [hh, mm] = time.split(":").map(Number);
    return new Date(y, m - 1, d, hh || 0, mm || 0);
  };
  const fmtDate = (dt, opts) => dt.toLocaleDateString("en-IN", opts);
  const fmtLong = (dt) => fmtDate(dt, { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const fmtTime = (dt) => dt.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" }).toUpperCase();
  const mapUrl = (q) => "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(q);
  const dirUrl = (q) => "https://www.google.com/maps/dir/?api=1&destination=" + encodeURIComponent(q);
  const calStamp = (d) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const calUrl = (title, start, hours, where) =>
    "https://calendar.google.com/calendar/render?action=TEMPLATE" +
    "&text=" + encodeURIComponent(title) +
    "&dates=" + calStamp(start) + "/" + calStamp(new Date(start.getTime() + hours * 3600000)) +
    "&location=" + encodeURIComponent(where || "");

  const B = D.bride, G = D.groom;
  const couple = `${B.name} & ${G.name}`;
  const main = toDate(D.wedding.date, D.wedding.time);
  const venueQ = [D.venue.name, D.venue.address].filter(Boolean).join(", ");
  const params = new URLSearchParams(location.search);
  const guest = (params.get("to") || "").slice(0, 60).trim();
  let side = ["bride", "groom"].includes(params.get("side")) ? params.get("side") : "all";

  // ---------- icons (simple line art, currentColor) ----------
  const ICONS = {
    haldi: '<circle cx="24" cy="24" r="6"/><path d="M24 6c3 5 3 8 0 12-3-4-3-7 0-12zM24 42c-3-5-3-8 0-12 3 4 3 7 0 12zM6 24c5-3 8-3 12 0-4 3-7 3-12 0zM42 24c-5 3-8 3-12 0 4-3 7-3 12 0z"/>',
    mehndi: '<path d="M24 42c-8 0-12-6-12-14V16a3 3 0 0 1 6 0v8M18 14V9a3 3 0 0 1 6 0v13M24 10a3 3 0 0 1 6 0v12M30 14a3 3 0 0 1 6 0v14c0 8-4 14-12 14"/><circle cx="25" cy="31" r="3"/>',
    sangeet: '<path d="M18 36V12l18-4v24"/><circle cx="14" cy="36" r="4"/><circle cx="32" cy="32" r="4"/>',
    wedding: '<path d="M8 40h32M12 40V20M36 40V20M8 20l16-12 16 12z"/><path d="M24 34c-3-3-5-5-5-8a5 5 0 0 1 5-4 5 5 0 0 1 5 4c0 3-2 5-5 8z"/>',
    reception: '<path d="M16 8h8l-1 12a3 3 0 0 1-6 0zM20 23v13M15 36h10M28 8h8l-1 12a3 3 0 0 1-6 0zM32 23v13M27 36h10"/>',
    other: '<path d="M24 8l4.5 10 10.5 1-8 7 2.5 11L24 31l-9.5 6L17 26l-8-7 10.5-1z"/>',
  };
  const icon = (type) =>
    `<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[type] || ICONS.other}</svg>`;

  // ---------- sections ----------
  const familyCard = (p, label) => `
    <div class="family-card">
      <p class="family-label">${label}</p>
      <h4 class="script">${esc(p.fullName || p.name)}</h4>
      ${p.parents ? `<p>${esc(p.relation || (label === "The Bride" ? "Daughter of" : "Son of"))}<br><strong>${esc(p.parents)}</strong></p>` : ""}
      ${p.grandparents ? `<p class="muted small">Grandchild of<br>${esc(p.grandparents)}</p>` : ""}
    </div>`;

  const eventCard = (e) => {
    const dt = toDate(e.date, e.time);
    const where = [e.venue, e.address || D.venue.address].filter(Boolean).join(", ");
    return `
    <article class="event" data-side="${esc(e.side || "both")}">
      <div class="event-icon">${icon(e.type)}</div>
      <h4 class="script">${esc(e.name)}</h4>
      <p class="when">${esc(fmtDate(dt, { weekday: "short", day: "numeric", month: "short" }))} · ${esc(fmtTime(dt))}</p>
      <p>${esc(e.venue || D.venue.name)}</p>
      ${e.note ? `<p class="muted small">${esc(e.note)}</p>` : ""}
      <div class="event-links">
        <a href="${calUrl(`${e.name} — ${couple}`, dt, e.hours || 3, where)}" target="_blank" rel="noopener">Add to calendar</a>
        <a href="${dirUrl(where)}" target="_blank" rel="noopener">Directions</a>
      </div>
    </article>`;
  };

  const hasSides = D.events.some((e) => e.side === "bride" || e.side === "groom");
  const photos = D.photos || [];

  const html = `
  <section id="cover" class="cover">
    <div class="cover-inner">
      ${guest ? `<p class="cover-dear">Dear <span class="script">${esc(guest)}</span>,</p>` : ""}
      <p class="cover-small">You are cordially invited</p>
      <div class="ornament" aria-hidden="true">❦</div>
      <h1 class="script">${esc(B.name)} <span class="amp">&amp;</span> ${esc(G.name)}</h1>
      <p class="cover-date">${esc(fmtLong(main))}</p>
      <button id="openBtn" class="btn btn-gold">Open Invitation</button>
    </div>
  </section>

  <main id="main">
    <section class="hero">
      <div class="frame">
        ${D.blessing ? `<p class="blessing">${esc(D.blessing)}</p>` : ""}
        ${guest ? `<p class="muted">Dear ${esc(guest)},</p>` : ""}
        <p class="tagline">${esc(D.tagline || "Together with their families, invite you to celebrate their wedding")}</p>
        <h2 class="script names"><span>${esc(B.name)}</span><span class="amp">&amp;</span><span>${esc(G.name)}</span></h2>
        <div class="divider" aria-hidden="true"><span>✦</span></div>
        <p class="hero-date">${esc(fmtLong(main))}</p>
        <p class="muted">${esc(fmtTime(main))} onwards · ${esc(D.venue.city || D.venue.name)}</p>
        <p class="scroll-hint" aria-hidden="true">Scroll ↓</p>
      </div>
    </section>

    <section class="section reveal">
      <h3 class="section-title">Save the Date</h3>
      <div class="countdown" id="countdown">
        <div><span id="cd-d">0</span><small>Days</small></div>
        <div><span id="cd-h">0</span><small>Hours</small></div>
        <div><span id="cd-m">0</span><small>Minutes</small></div>
        <div><span id="cd-s">0</span><small>Seconds</small></div>
      </div>
      <p id="cd-done" class="cd-done" hidden>Today's the day!</p>
      <a class="btn btn-outline" target="_blank" rel="noopener" href="${calUrl(`Wedding of ${couple}`, main, 5, venueQ)}">Add to Google Calendar</a>
    </section>

    ${B.parents || G.parents ? `
    <section class="section reveal">
      <h3 class="section-title">The Families</h3>
      <div class="families">${familyCard(B, "The Bride")}${familyCard(G, "The Groom")}</div>
    </section>` : ""}

    <section class="section reveal">
      <h3 class="section-title">Wedding Festivities</h3>
      ${hasSides ? `
      <div class="side-picker" role="group" aria-label="Show events for">
        <button data-side="all">All events</button>
        <button data-side="bride">Bride's side</button>
        <button data-side="groom">Groom's side</button>
      </div>` : ""}
      <div class="events">${D.events.map(eventCard).join("")}</div>
    </section>

    ${photos.length ? `
    <section class="section reveal">
      <h3 class="section-title">Our Moments</h3>
      ${D.storyLine ? `<p class="muted">${esc(D.storyLine)}</p>` : ""}
      <div class="gallery">${photos.map((p, i) => `<button class="photo" data-i="${i}"><img src="${esc(p)}" alt="Photo ${i + 1} of ${esc(couple)}" loading="lazy"></button>`).join("")}</div>
    </section>` : ""}

    <section class="section reveal">
      <h3 class="section-title">The Venue</h3>
      <p class="venue-name">${esc(D.venue.name)}</p>
      <p class="muted">${esc(D.venue.address)}</p>
      <div class="map-wrap"><iframe title="Venue map" loading="lazy" referrerpolicy="no-referrer-when-downgrade"
        src="https://maps.google.com/maps?q=${encodeURIComponent(venueQ)}&z=15&output=embed"></iframe></div>
      <a class="btn btn-gold" href="${dirUrl(venueQ)}" target="_blank" rel="noopener">Get Directions</a>
    </section>

    ${D.rsvp && D.rsvp.whatsapp ? `
    <section class="section reveal" id="rsvp">
      <h3 class="section-title">Will You Join Us?</h3>
      ${D.rsvp.deadline ? `<p class="muted">Kindly reply by <strong>${esc(fmtLong(toDate(D.rsvp.deadline)))}</strong></p>` : ""}
      <form id="rsvpForm" class="rsvp-form">
        <label>Your name<input name="gname" required maxlength="80" value="${esc(guest)}" placeholder="Full name"></label>
        <label>Phone (optional)<input name="phone" type="tel" maxlength="20" placeholder="+91 98765 43210"></label>
        <fieldset class="choice"><legend>Will you attend?</legend>
          <label><input type="radio" name="attend" value="yes" checked> Joyfully accept</label>
          <label><input type="radio" name="attend" value="no"> Regretfully decline</label>
        </fieldset>
        <label class="guests-field">Number of guests<input name="guests" type="number" min="1" max="20" value="1"></label>
        <label>A note for the couple (optional)<textarea name="note" rows="3" maxlength="600" placeholder="Your wishes…"></textarea></label>
        <button type="submit" class="btn btn-gold">Send Reply on WhatsApp</button>
      </form>
    </section>` : ""}

    <footer class="footer">
      <div class="ornament" aria-hidden="true">❦</div>
      <p class="closing">${esc(D.closing || "Your presence is the greatest blessing we could ask for.")}</p>
      <p class="muted-light">With love,</p>
      <p class="script sign">${esc(couple)}</p>
      ${D.hashtag ? `<p class="hashtag">${esc(D.hashtag)}</p>` : ""}
      ${D.credit ? `<p class="credit">Crafted with love by ${D.creditUrl ? `<a href="${esc(D.creditUrl)}" target="_blank" rel="noopener">${esc(D.credit)}</a>` : esc(D.credit)}</p>` : ""}
    </footer>
  </main>

  ${D.music ? `<button id="musicBtn" class="music-btn" aria-label="Play music" hidden>♪</button><audio id="bgMusic" loop preload="none" src="${esc(D.music)}"></audio>` : ""}

  <div id="lightbox" class="lightbox" hidden>
    <button class="lb-close" aria-label="Close">×</button>
    <button class="lb-prev" aria-label="Previous">‹</button>
    <img alt="">
    <button class="lb-next" aria-label="Next">›</button>
  </div>`;

  document.body.innerHTML = html;
  document.body.classList.add("locked");
  document.title = `${couple} — Wedding Invitation`;

  // ---------- countdown ----------
  const cd = ["d", "h", "m", "s"].map((k) => $("#cd-" + k));
  let timer;
  const tick = () => {
    const ms = main - Date.now();
    if (ms <= 0) { $("#countdown").hidden = true; $("#cd-done").hidden = false; clearInterval(timer); return; }
    const v = [Math.floor(ms / 864e5), Math.floor(ms / 36e5) % 24, Math.floor(ms / 6e4) % 60, Math.floor(ms / 1e3) % 60];
    cd.forEach((el, i) => (el.textContent = i ? String(v[i]).padStart(2, "0") : v[i]));
  };
  timer = setInterval(tick, 1000); tick();

  // ---------- side filter ----------
  const applySide = () => {
    $$(".side-picker button").forEach((b) => b.classList.toggle("active", b.dataset.side === side));
    $$(".event").forEach((ev) => (ev.hidden = side !== "all" && ev.dataset.side !== "both" && ev.dataset.side !== side));
  };
  $$(".side-picker button").forEach((b) => b.addEventListener("click", () => { side = b.dataset.side; applySide(); }));
  applySide();

  // ---------- music ----------
  const audio = $("#bgMusic"), mBtn = $("#musicBtn");
  const setPlaying = (on) => { mBtn.classList.toggle("playing", on); mBtn.classList.toggle("muted", !on); mBtn.setAttribute("aria-label", on ? "Pause music" : "Play music"); };
  if (audio) {
    audio.addEventListener("error", () => (mBtn.hidden = true));
    mBtn.addEventListener("click", () => audio.paused ? audio.play().then(() => setPlaying(true)).catch(() => {}) : (audio.pause(), setPlaying(false)));
  }

  // ---------- open cover ----------
  $("#openBtn").addEventListener("click", () => {
    $("#cover").classList.add("open");
    document.body.classList.remove("locked");
    if (audio) { mBtn.hidden = false; audio.play().then(() => setPlaying(true)).catch(() => setPlaying(false)); }
    setTimeout(() => ($("#cover").hidden = true), 1200);
  });

  // ---------- reveal on scroll ----------
  const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("visible"); io.unobserve(e.target); } }), { threshold: 0.12 });
  $$(".reveal").forEach((el) => io.observe(el));

  // ---------- gallery lightbox ----------
  const lb = $("#lightbox"), lbImg = $("img", lb);
  let cur = 0;
  const show = (i) => { cur = (i + photos.length) % photos.length; lbImg.src = photos[cur]; lbImg.alt = `Photo ${cur + 1}`; lb.hidden = false; };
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

  // ---------- RSVP → WhatsApp ----------
  const form = $("#rsvpForm");
  if (form) {
    const f = form.elements;
    form.addEventListener("change", () => ($(".guests-field").hidden = f["attend"].value === "no"));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const yes = f["attend"].value === "yes";
      let msg = `*RSVP — ${couple}'s Wedding*\n\nName: ${f["gname"].value.trim()}`;
      if (f["phone"].value.trim()) msg += `\nPhone: ${f["phone"].value.trim()}`;
      msg += `\nResponse: ${yes ? "Joyfully accepting 🎉" : "Regretfully declining"}`;
      if (yes) msg += `\nGuests: ${f["guests"].value}`;
      if (side !== "all") msg += `\nSide: ${side === "bride" ? "Bride" : "Groom"}`;
      if (f["note"].value.trim()) msg += `\nNote: ${f["note"].value.trim()}`;
      window.open(`https://wa.me/${D.rsvp.whatsapp}?text=${encodeURIComponent(msg)}`, "_blank");
    });
  }
})();

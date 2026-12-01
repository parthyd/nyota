(async function () {
  const TYPES = window.NYOTA_TYPES, THEMES = window.NYOTA_THEMES, MUSIC = window.NYOTA_MUSIC || [];
  const params = new URLSearchParams(location.search);
  const type = TYPES[params.get("type")] ? params.get("type") : "wedding";
  const T = TYPES[type];
  const VIEWER = new URL("../i/", location.href).href;
  const DRAFT_KEY = "nyota-draft-" + type;
  // ---------- payment gate ----------
  // The editor opens only with the access code SuperProfile gives buyers after payment
  // (it arrives as ?k=CODE on the redirect, or the buyer types it). Only its SHA-256 is stored here.
  // To change the code: update ACCESS_HASH and the ?k= in the SuperProfile redirect + delivery link.
  const ACCESS_HASH = "323fbf622c5dec429c4c20367753b6eaf9f0f4a4999df45c06a0d2773d206dd6";
  const PAY_URL = "https://superprofile.bio/vp/product-6b0c718588ca500007fdb985";
  const ACCESS_KEY = "nyota-access";
  const sha256 = async (t) => [...new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(t)))].map((b) => b.toString(16).padStart(2, "0")).join("");
  const okCode = async (c) => { c = String(c || "").trim().toUpperCase(); try { return !!c && (await sha256(c)) === ACCESS_HASH; } catch (e) { return false; } };
  let justPaid = false;
  {
    const fromLink = params.get("k");
    let saved = ""; try { saved = localStorage.getItem(ACCESS_KEY) || ""; } catch (e) {}
    if (fromLink) {   // keep the code out of the address bar so it isn't shared by accident
      params.delete("k"); history.replaceState(null, "", location.pathname + (params.toString() ? "?" + params : ""));
    }
    if (fromLink && (await okCode(fromLink))) { justPaid = true; try { localStorage.setItem(ACCESS_KEY, fromLink.trim().toUpperCase()); } catch (e) {} }
    else if (!(await okCode(saved))) {
      document.body.classList.add("gated");
      const msg = document.createElement("p"); msg.className = "hint";
      const input = Object.assign(document.createElement("input"), { placeholder: "Access code", autocomplete: "off", maxLength: 40 });
      const btn = Object.assign(document.createElement("button"), { type: "submit", className: "btn primary", textContent: "Unlock" });
      const f = document.createElement("form"); f.className = "code-form"; f.append(input, btn);
      f.onsubmit = async (e) => {
        e.preventDefault();
        if (await okCode(input.value)) { try { localStorage.setItem(ACCESS_KEY, input.value.trim().toUpperCase()); } catch (er) {} location.reload(); }
        else { msg.textContent = "That code doesn't match. Check your SuperProfile purchase, or email rao099254@gmail.com."; msg.classList.add("bad"); }
      };
      const card = document.createElement("section"); card.className = "lock-card";
      card.innerHTML = `<div class="lock-icon">🔒</div><h1>The editor opens after payment</h1>
        <p>Pay ₹499 once and you'll land right here to add your names, dates, venue, music and photos. We then send your finished, personalised invitation within 24 hours.</p>
        <div class="lock-actions"><a class="btn primary big" target="_blank" rel="noopener">Pay ₹499</a><a class="btn ghost" href="../">View live demos</a></div>
        <p class="small lock-already">Already paid? Enter the access code from your SuperProfile purchase:</p>`;
      card.querySelector(".lock-actions a").href = PAY_URL;
      card.append(f, msg);
      document.querySelector(".layout").replaceWith(card);
      document.getElementById("previewToggle").hidden = true;
      return;
    }
  }

  const GMAPS = /^https:\/\/((www\.)?google\.[a-z.]+\/maps|maps\.google\.[a-z.]+|maps\.app\.goo\.gl|goo\.gl\/maps)\S*$/i;
  const PHOTO_EMAIL = "rao099254@gmail.com";   // where customers email photos for "Our Moments"
  const $ = (s, r = document) => r.querySelector(s);

  // ---------- state ----------
  const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  const shift = (isoDate, days) => { const [y, m, d] = isoDate.split("-").map(Number); return iso(new Date(y, m - 1, d + days)); };

  // Everything personal starts empty — the examples only show as grey placeholder text,
  // so nothing from the sample can slip into a customer's real invitation.
  const SAMPLE_VENUE = "Jai Mahal Palace";
  function defaults() {
    const S = T.sample || {};
    const date = iso(new Date(Date.now() + 60 * 864e5));
    const d = {
      type, theme: T.theme,
      people: {}, extras: {}, hosts: "",
      date, time: T.defaultTime || "19:00",
      venue: { name: "", address: "", city: "" },
      blessing: T.blessing, tagline: T.tagline, closing: "", hashtag: "",
      music: T.defaultMusic || "",
      events: (S.events || []).map((e) => ({ name: e.name, date: shift(date, e.day || 0), time: e.time, venue: "", side: e.side || "both" })),
    };
    (T.people || []).forEach((p) => (d.people[p.key] = { name: "", fullName: "", parents: "", grandparents: "" }));
    return d;
  }

  // Drafts saved by the old builder may still hold sample values: clear any field that still matches the sample.
  function stripSample(d) {
    const S = T.sample || {};
    if (S.hashtag && d.hashtag === S.hashtag) d.hashtag = "";
    if (S.hosts && d.hosts === S.hosts) d.hosts = "";
    Object.entries(S.extras || {}).forEach(([k, v]) => { if (d.extras && d.extras[k] === v) d.extras[k] = ""; });
    Object.entries(S.people || {}).forEach(([k, p]) => {
      const mine = d.people && d.people[k];
      if (mine) Object.entries(p).forEach(([f, v]) => { if (mine[f] === v) mine[f] = ""; });
    });
    if (d.venue && d.venue.name === SAMPLE_VENUE && /^Jacob Road, Civil Lines, Jaipur/.test(d.venue.address || "")) d.venue = { name: "", address: "", city: "" };
    return d;
  }

  let data;
  try { const saved = JSON.parse(localStorage.getItem(DRAFT_KEY)); if (saved && saved.type === type) data = saved; } catch (e) {}
  data = data ? stripSample(data) : defaults();
  if (!(T.themes || [T.theme]).includes(data.theme)) data.theme = T.theme;   // theme was removed or isn't offered for this type
  (T.people || []).forEach((p) => (data.people[p.key] = data.people[p.key] || { name: "" }));

  const get = (path) => path.split(".").reduce((o, k) => (o == null ? o : o[k]), data);
  const set = (path, v) => { const ks = path.split("."); const last = ks.pop(); ks.reduce((o, k) => (o[k] = o[k] || {}), data)[last] = v; };

  // ---------- form helpers ----------
  const el = (tag, attrs = {}, kids = []) => {
    const n = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === "text") n.textContent = v;
      else if (k.startsWith("on")) n.addEventListener(k.slice(2), v);
      else if (v !== undefined && v !== null && v !== false) n.setAttribute(k, v === true ? "" : v);
    }
    [].concat(kids).forEach((c) => c && n.append(c));
    return n;
  };
  const section = (title, hint) => {
    const s = el("section", { class: "card" }, [el("h2", { text: title })]);
    if (hint) s.append(el("p", { class: "hint", text: hint }));
    form.append(s);
    return s;
  };
  const field = (label, path, o = {}) => {
    const input = el(o.multiline ? "textarea" : "input", {
      type: o.multiline ? undefined : o.type || "text", placeholder: o.placeholder, rows: o.multiline ? 2 : undefined,
      "data-path": path, "data-required": o.required ? "1" : undefined, inputmode: o.inputmode, maxlength: o.max || 160,
      oninput: (e) => { set(path, o.transform ? o.transform(e.target.value) : e.target.value); e.target.classList.remove("invalid"); changed(); },
    });
    input.value = o.display ? o.display(get(path)) : get(path) ?? "";
    return el("label", { class: "field" + (o.half ? " half" : "") }, [el("span", { text: label + (o.required ? " *" : "") }), input]);
  };
  const row = (...kids) => el("div", { class: "row" }, kids);

  // ---------- build form ----------
  const form = $("#form");
  $("#crumb").textContent = `Create · ${T.label}`;

  // Thank-you note right after payment
  if (justPaid) form.append(el("div", { class: "pay-note paid" }, [
    el("strong", { text: "🎉 Payment received — thank you!" }),
    el("span", { text: " Fill in your details below and tap “Send my details”. Your personalised invitation arrives within 24 hours." }),
  ]));

  // Template + theme
  {
    const s = section("Template");
    const typeSel = el("select", { onchange: (e) => { save(); location.search = "?type=" + e.target.value; } },
      Object.entries(TYPES).map(([k, t]) => el("option", { value: k, selected: k === type, text: t.label })));
    s.append(el("label", { class: "field" }, [el("span", { text: "Invitation type" }), typeSel]));
    const themes = el("div", { class: "themes", role: "radiogroup", "aria-label": "Design" });
    (T.themes || [T.theme]).forEach((k) => {
      const th = THEMES[k];
      const b = el("button", {
        type: "button", class: "theme" + (data.theme === k ? " active" : ""), role: "radio", "aria-checked": data.theme === k ? "true" : "false",
        onclick: () => { data.theme = k; [...themes.children].forEach((c) => { c.classList.toggle("active", c === b); c.setAttribute("aria-checked", c === b); }); changed(); },
      }, [el("span", { class: "sw" }, th.swatch.map((c) => el("i", { style: `background:${c}` }))), el("strong", { text: th.label }), el("small", { text: th.desc })]);
      themes.append(b);
    });
    s.append(el("span", { class: "label", text: "Design" }), themes);
  }

  // People
  if ((T.people || []).length) {
    const fam = (T.personFields || []).length > 1;
    const s = section(fam ? "Names & families" : "Names");
    (T.people || []).forEach((p, i) => {
      const optional = /optional/i.test(p.label);
      const g = el("div", { class: "group" }, [el("h3", { text: p.label.replace(/\s*\(optional\)/i, "") })]);
      g.append(field(fam ? "First name (shown big)" : "Name", `people.${p.key}.name`, { required: !optional, placeholder: "e.g. " + ((T.sample.people || {})[p.key]?.name || "Name") }));
      if (fam) {
        g.append(field("Full name (optional)", `people.${p.key}.fullName`, { placeholder: "With surname" }));
        g.append(field(`Parents — ${p.relation || "child of"}`, `people.${p.key}.parents`, { placeholder: "Mr. & Mrs. …" }));
        g.append(field("Grandparents (optional)", `people.${p.key}.grandparents`, { placeholder: "Shri … & Smt. …" }));
      }
      s.append(g);
    });
  }

  // Extras + hosts
  if ((T.extras || []).length || T.hostsLabel) {
    const s = section("Details");
    (T.extras || []).forEach((x) => s.append(field(x.label, `extras.${x.key}`, { type: x.type, placeholder: x.placeholder, required: x.required || x.key === "family" })));
    if (T.hostsLabel) s.append(field(T.hostsLabel + " (optional)", "hosts", { placeholder: T.sample.hosts ? "e.g. " + T.sample.hosts : "Names" }));
  }

  // Date & venue
  {
    const s = section("Date & venue", "Guests get “Add to calendar” and Google Maps directions automatically.");
    s.append(row(field("Date", "date", { type: "date", required: true, half: true }), field("Time", "time", { type: "time", required: true, half: true })));
    s.append(field("Venue name", "venue.name", { required: true, placeholder: "e.g. Jai Mahal Palace / Our new home" }));
    s.append(field("Full address (used for Google Maps)", "venue.address", { required: true, multiline: true, placeholder: "Street, area, city, PIN" }));
    s.append(field("City (optional)", "venue.city", { placeholder: "e.g. Jaipur" }));

    // Let the sender check that Google found the right place before guests use it.
    const mapFrame = el("iframe", { title: "Venue on Google Maps", loading: "lazy", referrerpolicy: "no-referrer-when-downgrade" });
    const mapMsg = el("p", { class: "hint" });
    const yes = el("button", { type: "button", class: "chip ok", text: "✓ Yes, this is the right place" });
    const no = el("button", { type: "button", class: "chip", text: "✗ No, I'll paste my Google Maps link" });
    const linkIn = el("input", { type: "url", inputmode: "url", placeholder: "https://maps.app.goo.gl/…", value: (data.venue && data.venue.mapUrl) || "" });
    const linkMsg = el("p", { class: "hint" });
    const linkBox = el("div", { class: "own-song" }, [
      el("label", { class: "field" }, [el("span", { text: "Your Google Maps link" }), linkIn]),
      linkMsg,
      el("p", { class: "hint", text: "Open Google Maps, find your venue, tap Share → Copy link, and paste it here. Guests' “Get Directions” button will open exactly this place." }),
    ]);
    const box = el("div", { class: "map-check", id: "mapCheck" }, [
      el("p", { class: "map-q" }, [el("strong", { text: "📍 Check your venue on the map" })]),
      el("div", { class: "map-frame" }, [mapFrame]), mapMsg, el("div", { class: "chips" }, [yes, no]), linkBox,
    ]);
    s.append(box);
    const q = () => [data.venue.name, data.venue.address, data.venue.city].filter((x) => x && x.trim()).join(", ");
    let lastQ = q(), mt;
    const paint = () => {
      const v = data.venue, hasLink = !!v.mapUrl, ok = v.confirmed || hasLink;
      box.classList.toggle("done", !!ok);
      box.hidden = !q();
      yes.classList.toggle("active", !!v.confirmed);
      no.classList.toggle("active", !!v.wantsLink || hasLink);
      linkBox.hidden = !(v.wantsLink || hasLink);
      mapMsg.textContent = hasLink ? "✓ Guests will be sent to your Google Maps link." : v.confirmed ? "✓ Confirmed — guests will get directions to this pin." : "Is the red pin on your venue? Zoom in to check.";
    };
    const showMap = () => { const x = q(); if (x) mapFrame.src = "https://maps.google.com/maps?q=" + encodeURIComponent(x) + "&z=15&output=embed"; paint(); };
    yes.onclick = () => { data.venue.confirmed = true; delete data.venue.wantsLink; delete data.venue.mapUrl; linkIn.value = ""; box.classList.remove("invalid"); paint(); changed(); };
    no.onclick = () => { delete data.venue.confirmed; data.venue.wantsLink = true; paint(); linkIn.focus(); changed(); };
    linkIn.oninput = () => {
      const u = linkIn.value.trim();
      if (GMAPS.test(u)) { data.venue.mapUrl = u; linkMsg.textContent = "Link added ✓"; linkMsg.classList.remove("bad"); box.classList.remove("invalid"); }
      else { delete data.venue.mapUrl; linkMsg.textContent = u ? "Please paste a Google Maps link (it starts with https://maps.app.goo.gl or https://www.google.com/maps)." : ""; linkMsg.classList.toggle("bad", !!u); }
      paint(); changed();
    };
    // a changed address needs checking again
    s.addEventListener("input", (e) => {
      if (!/^venue\.(name|address|city)$/.test(e.target.dataset.path || "")) return;
      if (q() !== lastQ) { lastQ = q(); if (data.venue.confirmed) { delete data.venue.confirmed; } clearTimeout(mt); mt = setTimeout(showMap, 700); paint(); }
    });
    showMap();
  }

  // Events
  let eventsBox;
  if (T.events) {
    const s = section(T.eventsTitle || "Functions", "Add, rename or remove functions. They're sorted by date automatically.");
    eventsBox = el("div", { class: "events" });
    s.append(eventsBox);
    const chips = el("div", { class: "chips" }, [el("span", { class: "label", text: "Quick add:" })]);
    (T.quickAdd || []).forEach((n) => chips.append(el("button", { type: "button", class: "chip", text: "+ " + n, onclick: () => addEvent(n) })));
    chips.append(el("button", { type: "button", class: "chip custom", text: "+ Custom function", onclick: () => addEvent("") }));
    s.append(chips);
    renderEvents();
  }
  function addEvent(name) {
    data.events.push({ name, date: data.date, time: T.defaultTime || "19:00", venue: "", side: "both" });
    renderEvents(); changed();
    const last = eventsBox.lastElementChild; if (last) $("input", last).focus();
  }
  // Optional exact Google Maps link for a function held somewhere else
  function mapLinkField(ev) {
    const msg = el("p", { class: "hint" });
    const show = (u) => {
      msg.textContent = !u ? "Different place? Open Google Maps → Share → Copy link, and paste it here." : GMAPS.test(u) ? "Link added ✓ Guests' “Directions” for this function will open this place." : "Please paste a Google Maps link (https://maps.app.goo.gl/… or https://www.google.com/maps/…).";
      msg.classList.toggle("bad", !!u && !GMAPS.test(u));
    };
    const input = el("input", { type: "url", inputmode: "url", placeholder: "https://maps.app.goo.gl/…", value: ev.mapUrlInput || ev.mapUrl || "",
      oninput: (e) => {
        const u = e.target.value.trim();
        ev.mapUrlInput = u || undefined;
        if (GMAPS.test(u)) ev.mapUrl = u; else delete ev.mapUrl;
        show(u); changed();
      } });
    show(input.value.trim());
    return el("label", { class: "field" }, [el("span", { text: "Google Maps link for this venue (optional)" }), input, msg]);
  }

  function renderEvents() {
    eventsBox.innerHTML = "";
    if (!data.events.length) eventsBox.append(el("p", { class: "hint", text: "No functions yet — use Quick add below." }));
    data.events.forEach((ev, i) => {
      const p = `events.${i}`;
      const card = el("div", { class: "event-row" }, [
        el("div", { class: "event-head" }, [
          el("strong", { text: `Function ${i + 1}` }),
          el("button", { type: "button", class: "remove", "aria-label": "Remove function", text: "Remove", onclick: () => { data.events.splice(i, 1); renderEvents(); changed(); } }),
        ]),
        field("Name", `${p}.name`, { required: true, placeholder: "e.g. Mehndi" }),
        row(field("Date", `${p}.date`, { type: "date", half: true }), field("Time", `${p}.time`, { type: "time", half: true })),
        field("Venue (leave empty if same as main venue)", `${p}.venue`, { placeholder: "e.g. Garden Lawns" }),
        mapLinkField(ev),
      ]);
      if (T.sides) {
        const sel = el("select", { onchange: (e) => { ev.side = e.target.value; changed(); } },
          [["both", "Both sides"], ["bride", "Bride's side only"], ["groom", "Groom's side only"]].map(([v, t]) => el("option", { value: v, text: t, selected: (ev.side || "both") === v })));
        card.append(el("label", { class: "field" }, [el("span", { text: "Who is it for?" }), sel]));
      }
      eventsBox.append(card);
    });
  }

  // Message
  {
    const s = section("Message");
    if (T.blessing !== undefined) s.append(field("Blessing line (clear it to hide)", "blessing", { placeholder: "॥ श्री गणेशाय नमः ॥" }));
    s.append(field("Invitation line", "tagline", { multiline: true, max: 200 }));
    s.append(field("Closing note (optional)", "closing", { multiline: true, max: 200, placeholder: "Your presence will make our celebration complete." }));
    s.append(field("Hashtag (optional)", "hashtag", { placeholder: "e.g. #PoojaWedsVihaan" }));
  }

  // Photos: customers email them to us and we add them to the "Our Moments" gallery
  const photoMail = (link) => {
    const d = clean();
    const names = T.headline(d).filter(Boolean).join(` ${T.joiner || "&"} `);
    const subject = `Photos for ${names || "my"} ${T.label} invitation`;
    const body = `Hi Nyota,\n\nPlease add the attached photos to the "Our Moments" gallery in our invitation.\n\nNames: ${names || ""}\nEvent date: ${d.date || ""}\n${link ? "Invitation link: " + link + "\n" : ""}\n(Attach up to 12 photos below.)\n\nThank you!`;
    return `mailto:${PHOTO_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
  };
  {
    const s = section("Your photos (optional)", "Want your own photos in the invitation? Email them to us and we'll add them to the “Our Moments” gallery for you.");
    const mail = el("a", { class: "btn primary", target: "_blank", rel: "noopener", text: "✉️ Email my photos" });
    const box = el("div", { class: "own-song" }, [
      el("p", { class: "hint" }, ["Email up to ", el("strong", { text: "12 photos" }), " to ", el("strong", { text: PHOTO_EMAIL }), ". Put your names in the subject — the button below fills it in for you. We'll add them to your invitation and let you know when it's done."]),
      mail,
      el("p", { class: "hint", text: "Tip: send the original photos (not screenshots) so they look sharp. We'll crop and resize them for you." }),
    ]);
    const sync = () => { box.hidden = !data.wantsPhotos; mail.href = photoMail(); };
    const cb = el("input", { type: "checkbox", checked: !!data.wantsPhotos, onchange: (e) => { if (e.target.checked) data.wantsPhotos = true; else delete data.wantsPhotos; sync(); changed(); } });
    s.append(el("label", { class: "check" }, [cb, el("span", { text: " Yes, add our photos to the invitation 📸" })]), box);
    form.addEventListener("input", () => { if (data.wantsPhotos) mail.href = photoMail(); });
    sync();
  }

  // Music
  {
    const s = section("Background music");
    const tracks = MUSIC.filter((m) => !m.for || m.for.includes(type));
    const OWN = "__own";
    // turn a normal share link into one the invitation can play directly
    const directLink = (u) => {
      u = (u || "").trim();
      const drive = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:.*&)?id=)([\w-]{20,})/);
      if (drive) return { url: `https://drive.google.com/uc?export=download&id=${drive[1]}`, note: "Google Drive link ready ✓" };
      if (/^https:\/\/(www\.)?dropbox\.com\//.test(u)) {
        const x = new URL(u); x.searchParams.delete("dl"); x.searchParams.set("raw", "1");
        return { url: x.toString(), note: "Dropbox link ready ✓" };
      }
      if (/^https:\/\/[^\s"'<>\\]+$/i.test(u)) return { url: u, note: "Link added ✓ Tap Listen to check it plays." };
      return { url: "", note: u ? "Please paste a link starting with https://" : "" };
    };
    const sel = el("select", { onchange: (e) => {
        if (e.target.value === OWN) { data.music = ""; own.hidden = false; ownInput.focus(); }
        else { data.music = e.target.value; delete data.musicUrl; own.hidden = true; }
        stop(); changed();
      } },
      [el("option", { value: "", text: "No music" })]
        .concat(tracks.map((m) => el("option", { value: m.id, text: `${m.title} — ${m.mood || ""}`, selected: !data.musicUrl && data.music === m.id })))
        .concat([el("option", { value: OWN, text: "🎵 My own song (paste a link)", selected: !!data.musicUrl })]));
    const status = el("p", { class: "hint" });
    const ownInput = el("input", { type: "url", inputmode: "url", placeholder: "Google Drive, Dropbox or .mp3 link", value: data.musicUrlInput || data.musicUrl || "",
      oninput: (e) => {
        const r = directLink(e.target.value);
        status.textContent = r.note; status.classList.toggle("bad", !r.url && !!e.target.value.trim());
        if (r.url) data.musicUrl = r.url; else delete data.musicUrl;
        data.musicUrlInput = e.target.value.trim() || undefined;
        stop(); changed();
      } });
    const own = el("div", { class: "own-song" }, [
      el("label", { class: "field" }, [el("span", { text: "Link to your song" }), ownInput]),
      status,
      el("p", { class: "hint", text: "Upload the song to Google Drive or Dropbox, set sharing to “Anyone with the link”, and paste the link here. Please only use a song you're allowed to share." }),
    ]);
    own.hidden = !data.musicUrl;
    let audio;
    const stop = () => { if (audio) { audio.pause(); audio = null; } play.textContent = "▶ Listen"; };
    const play = el("button", { type: "button", class: "chip", text: "▶ Listen", onclick: () => {
      if (audio) return stop();
      const m = MUSIC.find((x) => x.id === data.music);
      const src = sel.value === OWN ? data.musicUrl : m && "../core/music/" + m.file;
      if (!src) return;
      audio = new Audio(src);
      audio.addEventListener("error", () => { if (sel.value === OWN) { status.textContent = "We couldn't play this link. Check that sharing is set to “Anyone with the link”, or try an .mp3 link."; status.classList.add("bad"); } stop(); });
      audio.play().catch(() => {}); play.textContent = "■ Stop";
    } });
    s.append(el("label", { class: "field" }, [el("span", { text: "Choose a track" }), sel]), play, own);
    if (T.petals) {
      const cb = el("input", { type: "checkbox", checked: data.petals !== false, onchange: (e) => { if (e.target.checked) delete data.petals; else data.petals = false; changed(); } });
      s.append(el("label", { class: "check" }, [cb, el("span", { text: " Falling flower petals 🌸" })]));
    }
  }

  // Submit
  form.append(el("div", { class: "submit" }, [
    el("button", { type: "submit", class: "btn primary big", text: "Send my details" }),
    el("button", { type: "button", class: "btn ghost", text: "Start over", onclick: (e) => {
      if (form.dataset.confirm !== "1") { form.dataset.confirm = "1"; e.target.textContent = "Tap again to clear everything"; return; }
      try { localStorage.removeItem(DRAFT_KEY); } catch (e) {} location.reload();
    } }),
  ]));

  // ---------- clean data for the link ----------
  function clean() {
    const d = JSON.parse(JSON.stringify(data));
    d.events = (d.events || []).filter((e) => e.name && e.name.trim()).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
    if (!T.events) delete d.events;
    delete d.musicUrlInput;
    delete d.rsvp;   // RSVP was removed; old drafts may still hold it
    if (d.venue) { delete d.venue.confirmed; delete d.venue.wantsLink; }
    (d.events || []).forEach((e) => delete e.mapUrlInput);   // what the sender typed; only the converted musicUrl goes in the link
    if (d.musicUrl) delete d.music;
    // always keep the chosen theme in the link, so changing a type's default never changes invitations already sent
    if (d.tagline === T.tagline) delete d.tagline;
    const keepBlessing = d.blessing !== T.blessing; const blessing = d.blessing;
    const strip = (o) => {
      if (Array.isArray(o)) return o.map(strip);
      if (o && typeof o === "object") {
        for (const k of Object.keys(o)) {
          o[k] = strip(o[k]);
          if (o[k] === "" || o[k] == null || (typeof o[k] === "object" && !Array.isArray(o[k]) && !Object.keys(o[k]).length) || (Array.isArray(o[k]) && !o[k].length) || (k === "side" && o[k] === "both")) delete o[k];
        }
      }
      return typeof o === "string" ? o.trim() : o;
    };
    strip(d);
    if (keepBlessing) d.blessing = (blessing || "").trim(); else delete d.blessing;
    d.type = type;
    return d;
  }

  // ---------- preview ----------
  const frame = $("#previewFrame");
  let timer;
  function save() { try { localStorage.setItem(DRAFT_KEY, JSON.stringify(data)); } catch (e) {} }
  async function refresh() { frame.src = VIEWER + "?preview=1#" + (await NyotaCodec.encode(clean())); }
  function changed() { save(); clearTimeout(timer); timer = setTimeout(refresh, 450); }
  refresh();

  $("#previewToggle").addEventListener("click", () => {
    const on = document.body.classList.toggle("show-preview");
    $("#previewToggle").textContent = on ? "Edit" : "Preview";
  });

  // ---------- generate link ----------
  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    let first = null;
    form.querySelectorAll("[data-required]").forEach((inp) => {
      const bad = !String(get(inp.dataset.path) ?? "").trim();
      inp.classList.toggle("invalid", bad);
      if (bad && !first) first = inp;
    });
    const mc = $("#mapCheck");
    if (!first && mc && !mc.hidden && !(data.venue.confirmed || data.venue.mapUrl)) { mc.classList.add("invalid"); first = mc.querySelector("button"); }
    if (first) { document.body.classList.remove("show-preview"); first.scrollIntoView({ behavior: "smooth", block: "center" }); first.focus({ preventScroll: true }); return; }
    const d = clean();
    const link = VIEWER + "#" + (await NyotaCodec.encode(d));
    const names = T.headline(d).filter(Boolean).join(` ${T.joiner || "&"} `);
    $("#linkBox").value = link;
    $("#openBtn").href = link;
    $("#sendBtn").href = `mailto:rao099254@gmail.com?subject=${encodeURIComponent(`Invitation details: ${names || T.label}`)}&body=${encodeURIComponent(`Hi Nyota,\n\nHere are my invitation details (${T.label}${names ? ", " + names : ""}):\n${link}\n\n${d.wantsPhotos ? "I'm attaching my photos for the “Our Moments” gallery.\n\n" : ""}Thank you!`)}`;
    $("#photoNote").hidden = !d.wantsPhotos;
    $("#photoMailBtn").href = photoMail(link);
    $("#copyBtn").textContent = "Copy link";
    $("#sheet").hidden = false;
    if (window.nyotaTrack) window.nyotaTrack("Lead", { content_name: T.label });
  });
  $("#copyBtn").addEventListener("click", async () => {
    const box = $("#linkBox");
    try { await navigator.clipboard.writeText(box.value); } catch (e) { box.select(); document.execCommand("copy"); }
    $("#copyBtn").textContent = "Copied ✓";
  });
  $("#sheetClose").addEventListener("click", () => ($("#sheet").hidden = true));
  $("#sheet").addEventListener("click", (e) => { if (e.target.id === "sheet") $("#sheet").hidden = true; });
})();

/* Nyota Meta Pixel: loaded only on Nyota's own marketing pages (home, live demos, editor).
   Never loaded on customers' invitations, so wedding guests are not tracked. */
(function () {
  var PIXEL_ID = "1866816427889662";
  if (window.fbq) return;
  !function (f, b, e, v, n, t, s) {
    if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
    if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
    t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
  }(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
  fbq("init", PIXEL_ID);
  fbq("track", "PageView");

  var track = window.nyotaTrack = function (event, params) { try { fbq("track", event, params || {}); } catch (e) {} };

  // Clicks that matter: Pay (→ SuperProfile checkout), opening a live demo, enquiring about the ₹1499 site
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("a[href]");
    if (!a) return;
    var href = a.getAttribute("href") || "";
    if (/superprofile\.bio/.test(href)) track("InitiateCheckout", { value: 499, currency: "INR", content_name: "Nyota invitation" });
    else if (/[?&]demo=1|(^|\/)demo\/?$/.test(href)) track("ViewContent", { content_name: "Live demo" });
    else if (/^mailto:/.test(href) && /1499/.test(decodeURIComponent(href))) track("Contact", { content_name: "Personalised website 1499" });
  }, true);
})();

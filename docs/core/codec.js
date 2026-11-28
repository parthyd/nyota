/* Packs invitation details into the link itself (#hash), so no server or database is needed.
   "z" + base64url(deflate(json))  — compressed (modern browsers)
   "j" + base64url(json)           — fallback                                   */
(function () {
  const toB64 = (bytes) => {
    let s = "";
    for (let i = 0; i < bytes.length; i += 0x8000) s += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000));
    return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  };
  const fromB64 = (str) => {
    const s = atob(str.replace(/-/g, "+").replace(/_/g, "/"));
    const out = new Uint8Array(s.length);
    for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
    return out;
  };
  const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());

  window.NyotaCodec = {
    async encode(obj) {
      const raw = new TextEncoder().encode(JSON.stringify(obj));
      if ("CompressionStream" in window) return "z" + toB64(await pipe(raw, new CompressionStream("deflate-raw")));
      return "j" + toB64(raw);
    },
    async decode(str) {
      const kind = str[0], body = fromB64(str.slice(1));
      const raw = kind === "z" ? await pipe(body, new DecompressionStream("deflate-raw")) : body;
      return JSON.parse(new TextDecoder().decode(raw));
    },
  };
})();

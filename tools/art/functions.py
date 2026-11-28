# Original colour illustrations for the functions timeline (one SVG per function kind).
#   python3 tools/art/functions.py docs/core/art/fn
import math, os, sys
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")

GOLD = '<linearGradient id="gd" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b8862f"/><stop offset=".5" stop-color="#f0cf78"/><stop offset="1" stop-color="#a87a28"/></linearGradient>'
BRASS = '<linearGradient id="br" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3d27a"/><stop offset="1" stop-color="#b07d26"/></linearGradient>'
MAROON, RED, GREEN, GREEN2, SKIN = "#7a1f2e", "#c8203f", "#3f7a3e", "#7fb06a", "#e2ac86"

def save(name, body, defs=""):
    open(os.path.join(OUT, name + ".svg"), "w").write(
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120"><defs>{GOLD}{BRASS}{defs}</defs>{body}</svg>\n')

def marigold(cx, cy, r):
    s = f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="#e8790f"/>'
    for k, (rr, n, c) in enumerate([(r * .8, 10, "#f29a1d"), (r * .5, 7, "#f9c03c")]):
        s += "".join(f'<ellipse cx="{f(cx)}" cy="{f(cy - rr*.55)}" rx="{f(r*.22)}" ry="{f(rr*.5)}" fill="{c}" transform="rotate({f(360*i/n + k*15)} {f(cx)} {f(cy)})"/>' for i in range(n))
    return s

def leaf(x, y, L, a, c=GREEN):
    return f'<path d="M0 0 Q{f(L/2)} {f(-L*.32)} {f(L)} 0 Q{f(L/2)} {f(L*.32)} 0 0Z" fill="{c}" transform="translate({f(x)} {f(y)}) rotate({f(a)})"/>'

def flame(x, y, s=1):
    return (f'<g transform="translate({f(x)} {f(y)}) scale({s})"><ellipse cx="0" cy="-8" rx="9" ry="12" fill="#ffd36b" opacity=".35"/>'
            '<path d="M0 0 C-5 -5 -3 -12 0 -16 C3 -12 5 -5 0 0Z" fill="#ff9a1f"/><path d="M0 -1 C-2 -4 -1 -8 0 -10 C1 -8 2 -4 0 -1Z" fill="#ffe27a"/></g>')

def diya(x, y, s=1):
    return (f'<g transform="translate({f(x)} {f(y)}) scale({s})"><path d="M-14 0 Q0 14 14 0Z" fill="url(#br)"/>'
            f'<path d="M-14 0 Q0 4 14 0" fill="#8a5a1a"/>{flame(0, -1)}</g>')

# ---------- Haldi: brass urli of turmeric paste with marigolds ----------
b = '<ellipse cx="60" cy="96" rx="44" ry="8" fill="#000" opacity=".08"/>'
b += '<path d="M14 62 Q60 112 106 62Z" fill="url(#br)"/><ellipse cx="60" cy="62" rx="46" ry="12" fill="#c89a3a"/>'
b += '<ellipse cx="60" cy="62" rx="40" ry="9" fill="#f6c21c"/><ellipse cx="54" cy="60" rx="18" ry="4" fill="#fbd955"/>'
b += '<path d="M40 92 L80 92 L74 100 L46 100Z" fill="#a87a28"/>'
b += leaf(20, 50, 30, -150) + leaf(96, 48, 28, -30, GREEN2) + leaf(30, 44, 26, -120, GREEN2)
b += marigold(28, 52, 10) + marigold(92, 54, 9) + marigold(48, 44, 8) + marigold(76, 46, 8)
b += "".join(f'<circle cx="{x}" cy="{y}" r="{r}" fill="#f6c21c"/>' for x, y, r in [(16, 30, 3), (104, 28, 2.5), (60, 26, 2), (84, 20, 2)])
save("haldi", b)

# ---------- Mehndi: hennaed hand + cone ----------
b = '<path d="M38 104 L36 70 C30 58 26 48 30 44 C34 41 38 46 42 54 L42 24 C42 18 50 18 50 24 L51 46 L52 18 C52 12 60 12 60 18 L61 46 L63 22 C63 16 71 16 71 22 L71 50 L73 32 C73 27 80 27 80 32 L80 70 C80 86 72 96 70 104Z" fill="' + SKIN + '" stroke="#c98d68" stroke-width="1.2"/>'
M = "#8a3a14"
b += f'<circle cx="58" cy="72" r="9" fill="none" stroke="{M}" stroke-width="1.6"/><circle cx="58" cy="72" r="3" fill="{M}"/>'
b += "".join(f'<path d="M58 72 m0 -9 q3 -4 0 -8 q-3 4 0 8" fill="none" stroke="{M}" stroke-width="1.2" transform="rotate({a} 58 72)"/>' for a in range(0, 360, 45))
b += f'<path d="M44 92 Q58 98 72 92 M46 98 Q58 103 70 98" fill="none" stroke="{M}" stroke-width="1.4"/>'
for x, top in [(46, 28), (56, 22), (67, 26), (76, 36)]:
    b += f'<path d="M{x} {top+4} h0.1 M{x} {top+10} h0.1 M{x} {top+16} h0.1" stroke="{M}" stroke-width="3" stroke-linecap="round"/><path d="M{x-3} {top+22} Q{x} {top+26} {x+3} {top+22}" fill="none" stroke="{M}" stroke-width="1.2"/>'
b += '<g transform="translate(92 70) rotate(25)"><path d="M-6 -30 L6 -30 L0 18Z" fill="#6b3b1a"/><path d="M-6 -30 L6 -30 L4 -20 L-4 -20Z" fill="#c8203f"/><circle cx="0" cy="-33" r="4" fill="#f2b632"/></g>'
save("mehndi", b)

# ---------- Sangeet: dholak with a peacock feather ----------
b = '<g transform="translate(60 78) rotate(-8)"><path d="M-40 -16 Q0 -26 40 -16 L40 16 Q0 26 -40 16Z" fill="url(#wd)" stroke="#8a4a14" stroke-width="1.5"/>'
for i in range(6):
    x = -30 + i * 12; c = ["#c8203f", "#f2b632", "#2b8c7a"][i % 3]
    b += f'<path d="M{x} -22 L{x+6} 22 M{x+6} -22 L{x} 22" stroke="{c}" stroke-width="2"/>'
b += '<ellipse cx="-40" cy="0" rx="6" ry="17" fill="#f4ecdc" stroke="#c9b28a" stroke-width="1.5"/><ellipse cx="40" cy="0" rx="6" ry="17" fill="#f4ecdc" stroke="#c9b28a" stroke-width="1.5"/></g>'
b += '<path d="M78 58 Q92 30 100 10" stroke="#5b6e3a" stroke-width="1.6" fill="none"/>'
b += "".join(f'<path d="M{f(78 + t*22)} {f(58 - t*48)} l{f(-10 + t*4)} -4 M{f(78 + t*22)} {f(58 - t*48)} l{f(8 - t*2)} 4" stroke="#3d8b5a" stroke-width="1.2"/>' for t in [i / 10 for i in range(1, 9)])
b += '<ellipse cx="100" cy="14" rx="9" ry="12" fill="#2b8c7a"/><ellipse cx="100" cy="15" rx="6" ry="8" fill="#d6b23a"/><ellipse cx="100" cy="16" rx="4" ry="5" fill="#1f5fa8"/><circle cx="100" cy="17" r="2" fill="#0f2c55"/>'
b += '<text x="18" y="34" font-size="18" fill="#c8203f">♪</text><text x="34" y="22" font-size="14" fill="#e0862e">♫</text>'
save("music", b, '<linearGradient id="wd" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a654"/><stop offset="1" stop-color="#a85a18"/></linearGradient>')

# ---------- Baraat: groom's safa with kalgi and sehra ----------
b = '<path d="M22 70 C18 40 40 22 62 24 C88 26 102 44 98 70 Z" fill="#e8792f"/>'
for i, y in enumerate([34, 44, 54, 64]):
    b += f'<path d="M{24 - i*0} {y + 6} Q60 {y - 8} {97} {y + 4}" fill="none" stroke="{["#f6a64a", "#c95a1c"][i % 2]}" stroke-width="5" opacity=".8"/>'
b += '<path d="M22 70 Q60 80 98 70 L98 76 Q60 86 22 76Z" fill="url(#gd)"/>'
b += '<path d="M96 56 Q114 64 108 92 Q102 76 92 70Z" fill="#e8792f"/>'                                                          # turban tail
b += '<circle cx="60" cy="40" r="8" fill="url(#gd)"/><circle cx="60" cy="40" r="4" fill="#c8203f"/>'
b += '<path d="M60 32 C54 18 60 6 70 2 C66 14 68 22 62 32Z" fill="#fbf6ea" stroke="#d9c49a"/>'                                 # kalgi feather
b += "".join(f'<path d="M{x} 78 L{x} {100 + (i % 2) * 6}" stroke="#f8f1df" stroke-width="2.4" stroke-dasharray="0.1 5" stroke-linecap="round"/>' for i, x in enumerate(range(28, 96, 7)))
save("baraat", b)

# ---------- Wedding / Phere: mandap with havan fire ----------
b = '<path d="M14 40 Q60 0 106 40Z" fill="' + MAROON + '"/><path d="M14 40 Q60 8 106 40" fill="none" stroke="url(#gd)" stroke-width="3"/>'
b += '<circle cx="60" cy="10" r="4" fill="url(#gd)"/><rect x="12" y="40" width="96" height="7" fill="url(#gd)"/>'
b += "".join(f'<path d="M{x} 47 q6 8 12 0" fill="#c8203f"/>' for x in range(14, 106, 12))
for x in (18, 98):
    b += f'<rect x="{x-4}" y="47" width="8" height="58" fill="url(#gd)"/><rect x="{x-7}" y="102" width="14" height="6" fill="#a87a28"/>'
b += "".join(marigold(x, y, 4.5) for x, y in [(22, 62), (24, 76), (96, 62), (94, 76)])
b += '<path d="M42 108 L46 92 L74 92 L78 108Z" fill="#9c6a2a"/><rect x="40" y="88" width="40" height="6" fill="url(#br)"/>'
b += flame(60, 88, 1.6) + flame(52, 90, 1) + flame(68, 90, 1)
save("wedding", b)

# ---------- Reception: stage arch with two thrones ----------
b = '<path d="M10 108 L10 40 Q60 -4 110 40 L110 108" fill="none" stroke="url(#gd)" stroke-width="4"/>'
b += "".join(f'<circle cx="{f(60 + 48*math.cos(a))}" cy="{f(48 - 38*math.sin(a))}" r="2.4" fill="#ffe7a0"/>' for a in [math.pi * i / 12 for i in range(1, 12)])
b += '<rect x="8" y="100" width="104" height="10" rx="2" fill="' + MAROON + '"/>'
for x in (40, 80):
    b += f'<path d="M{x-14} 100 L{x-14} 60 Q{x} 40 {x+14} 60 L{x+14} 100Z" fill="{RED}" stroke="url(#gd)" stroke-width="3"/>'
    b += f'<rect x="{x-16}" y="80" width="32" height="10" rx="3" fill="#f3d27a"/><circle cx="{x}" cy="58" r="3" fill="url(#gd)"/>'
b += marigold(60, 100, 7) + marigold(14, 100, 6) + marigold(106, 100, 6)
save("reception", b)

# ---------- Ring ceremony: ring box ----------
b = '<path d="M24 58 L96 58 L92 104 L28 104Z" fill="' + MAROON + '"/><path d="M24 58 L96 58 L96 66 L24 66Z" fill="#5a1220"/>'
b += '<path d="M28 58 L34 22 L86 22 L92 58Z" fill="#8f2a3c"/><path d="M34 26 L86 26 L90 54 L30 54Z" fill="#f3e6e8"/>'
b += '<ellipse cx="60" cy="74" rx="16" ry="14" fill="none" stroke="url(#gd)" stroke-width="5"/>'
b += '<path d="M52 58 L68 58 L64 50 L56 50Z" fill="#dff3ff" stroke="#9cc6dd"/><path d="M56 50 L60 44 L64 50" fill="#eefaff" stroke="#9cc6dd"/>'
b += '<path d="M76 40 l3 -7 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3Z" fill="#ffe7a0"/>'
save("ring", b)

# ---------- Tilak / Roka: puja thali ----------
b = '<ellipse cx="60" cy="74" rx="50" ry="26" fill="url(#br)"/><ellipse cx="60" cy="70" rx="44" ry="21" fill="#e9c167"/>'
b += "".join(f'<circle cx="{f(60 + 46*math.cos(a))}" cy="{f(72 + 23*math.sin(a))}" r="1.8" fill="#a87a28"/>' for a in [2 * math.pi * i / 24 for i in range(24)])
b += '<ellipse cx="38" cy="70" rx="9" ry="5" fill="#a87a28"/><ellipse cx="38" cy="68" rx="7" ry="3.5" fill="#d1162c"/>'
b += '<ellipse cx="58" cy="80" rx="9" ry="5" fill="#a87a28"/><ellipse cx="58" cy="78" rx="7" ry="3.5" fill="#f7f1e0"/>'
b += '<ellipse cx="84" cy="66" rx="12" ry="10" fill="#8a5a2a"/><path d="M78 60 Q84 50 90 60" fill="' + GREEN + '"/>'
b += diya(62, 62, 1.1) + marigold(30, 84, 6) + marigold(88, 84, 6)
save("tilak", b)

# ---------- Puja: kalash with coconut and mango leaves ----------
b = '<path d="M36 70 C30 96 44 108 60 108 C76 108 90 96 84 70 C80 60 40 60 36 70Z" fill="url(#br)"/>'
b += '<rect x="44" y="52" width="32" height="12" rx="3" fill="url(#br)"/><path d="M40 82 Q60 90 80 82" stroke="' + RED + '" stroke-width="3" fill="none"/>'
b += '<path d="M54 90 h12 M60 84 v12 M54 84 h6 v6 M66 96 h-6 v-6 M54 96 v-6 M66 84 v6" stroke="' + RED + '" stroke-width="1.6" fill="none"/>'
b += "".join(leaf(60, 52, 26, a, GREEN if i % 2 else GREEN2) for i, a in enumerate([-170, -145, -120, -60, -35, -10]))
b += '<ellipse cx="60" cy="38" rx="13" ry="16" fill="#8a5a2a"/><path d="M50 30 Q60 18 70 30" fill="none" stroke="#5e3a18" stroke-width="2"/>'
b += '<path d="M48 44 Q60 50 72 44" stroke="' + RED + '" stroke-width="3" fill="none"/>'
save("puja", b)

# ---------- Food: thali with katoris ----------
b = '<ellipse cx="60" cy="68" rx="52" ry="34" fill="url(#br)"/><ellipse cx="60" cy="66" rx="46" ry="29" fill="#ead39a"/>'
for x, y, c in [(36, 54, "#e0862e"), (60, 46, "#3f7a3e"), (84, 54, "#f2d14a"), (40, 80, "#b5372a")]:
    b += f'<ellipse cx="{x}" cy="{y+2}" rx="11" ry="7" fill="#a87a28"/><ellipse cx="{x}" cy="{y}" rx="9" ry="5" fill="{c}"/>'
b += '<ellipse cx="70" cy="78" rx="16" ry="9" fill="#f7f1e0"/>' + "".join(f'<circle cx="{66 + i*3}" cy="{76 + (i % 2)*2}" r="1.3" fill="#e8dcc0"/>' for i in range(4))
b += '<circle cx="92" cy="74" r="9" fill="#e9b45a"/><circle cx="92" cy="74" r="9" fill="none" stroke="#c98a2a"/>'
save("food", b)

# ---------- Birthday cake ----------
b = '<rect x="22" y="72" width="76" height="30" rx="5" fill="#f7b6c8"/><rect x="32" y="50" width="56" height="24" rx="5" fill="#fbe1ea"/>'
b += '<path d="M22 78 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 12 0 q6 8 13 0" fill="#fff" />'
b += '<path d="M32 56 q7 7 14 0 q7 7 14 0 q7 7 14 0 q7 7 14 0" fill="#f7b6c8"/>'
b += '<rect x="16" y="100" width="88" height="6" rx="3" fill="url(#gd)"/>'
for x, c in [(46, "#5fb3e6"), (60, "#f2b632"), (74, "#7fc47a")]:
    b += f'<rect x="{x-2.5}" y="32" width="5" height="18" fill="{c}"/>' + flame(x, 32, .7)
save("cake", b)

# ---------- Party: balloons ----------
b = ""
for x, y, c in [(40, 40, "#ff4f8b"), (64, 30, "#f2b632"), (86, 46, "#5fb3e6")]:
    b += f'<path d="M{x} {y+22} Q{x+6} {y+50} {60} 110" stroke="#9a8f86" stroke-width="1.2" fill="none"/>'
    b += f'<ellipse cx="{x}" cy="{y}" rx="16" ry="20" fill="{c}"/><path d="M{x-3} {y+20} L{x+3} {y+20} L{x} {y+25}Z" fill="{c}"/><ellipse cx="{x-6}" cy="{y-8}" rx="4" ry="6" fill="#fff" opacity=".4"/>'
b += "".join(f'<rect x="{x}" y="{y}" width="4" height="7" fill="{c}" transform="rotate({r} {x} {y})"/>' for x, y, c, r in [(16, 80, "#ff4f8b", 20), (100, 84, "#7fc47a", -30), (24, 100, "#f2b632", 50), (96, 104, "#5fb3e6", 10)])
save("party", b)

# ---------- Griha Pravesh: house with toran and kalash ----------
b = '<path d="M14 56 L60 18 L106 56Z" fill="' + MAROON + '"/><rect x="24" y="54" width="72" height="52" fill="#f6e7c8"/>'
b += '<rect x="48" y="70" width="24" height="36" rx="2" fill="#a0612a"/><path d="M48 70 Q60 60 72 70" fill="#a0612a"/>'
b += "".join(leaf(50 + i * 5, 68, 9, 90, GREEN if i % 2 else GREEN2) for i in range(5))
b += "".join(marigold(46 + i * 7, 66, 3) for i in range(5))
b += '<path d="M28 108 Q34 96 40 108Z" fill="url(#br)"/><path d="M80 108 Q86 96 92 108Z" fill="url(#br)"/>' + flame(34, 98, .7) + flame(86, 98, .7)
b += '<rect x="30" y="62" width="12" height="12" fill="#ffe7a0" stroke="#a0612a"/><rect x="78" y="62" width="12" height="12" fill="#ffe7a0" stroke="#a0612a"/>'
save("home", b)

# ---------- Default: diya with flowers ----------
b = diya(60, 80, 2.6) + marigold(26, 96, 8) + marigold(94, 96, 8) + leaf(16, 100, 18, -160) + leaf(104, 100, 18, -20)
save("diya", b)
print("ok")

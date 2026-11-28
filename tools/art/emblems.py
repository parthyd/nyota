# Original emblems used by the invitation engine (gold line-art Ganesha, swans forming a heart).
#   python3 tools/art/emblems.py docs/core/art
import os, sys
OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
GOLD = '<linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#a87a28"/><stop offset=".5" stop-color="#d9b25a"/><stop offset="1" stop-color="#9c6f22"/></linearGradient>'

def save(name, vb, body, defs=GOLD):
    open(os.path.join(OUT, name), "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{vb}"><defs>{defs}</defs>{body}</svg>\n')

# ---------- Ganesha: crowned face with fan ears, curling trunk, on a lotus ----------
st = 'fill="none" stroke="url(#g)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"'
g = f'<g {st}>'
# crown (mukut) with finial and bands
g += '<path d="M72 74 L76 44 Q100 14 124 44 L128 74"/><path d="M76 54 Q100 44 124 54"/><path d="M74 66 Q100 58 126 66"/>'
g += '<path d="M100 29 L100 10"/><circle cx="100" cy="7" r="3.5" fill="url(#g)"/><path d="M94 18 Q100 12 106 18"/><path d="M90 30 Q100 22 110 30"/>'
g += '<circle cx="100" cy="38" r="4"/><circle cx="86" cy="50" r="2" fill="url(#g)"/><circle cx="114" cy="50" r="2" fill="url(#g)"/>'
# ears
g += '<path d="M74 78 C44 60 18 86 26 118 C32 142 56 146 78 124"/><path d="M126 78 C156 60 182 86 174 118 C168 142 144 146 122 124"/>'
g += '<path d="M66 92 C48 88 40 104 46 118 M134 92 C152 88 160 104 154 118"/>'
for x in (40, 160):
    g += "".join(f'<circle cx="{x + dx}" cy="{y}" r="1.6" fill="url(#g)"/>' for dx, y in [(-4, 98), (0, 108), (4, 118)])
# face, eyes, tilak
g += '<path d="M74 76 Q70 104 84 118 M126 76 Q130 104 116 118"/>'
g += '<path d="M80 92 Q87 86 94 92 Q87 96 80 92Z M106 92 Q113 86 120 92 Q113 96 106 92Z"/><circle cx="87" cy="92" r="1.6" fill="url(#g)"/><circle cx="113" cy="92" r="1.6" fill="url(#g)"/>'
g += '<path d="M96 74 L96 82 Q100 88 104 82 L104 74"/><circle cx="100" cy="80" r="1.8" fill="#c0392b" stroke="none"/>'
# trunk: two lines curving down and curling to the viewer's right
g += '<path d="M92 100 C90 128 92 150 104 164 C116 176 136 172 138 158 C140 146 126 140 120 150"/>'
g += '<path d="M108 100 C108 124 110 140 116 148"/>'
g += '<path d="M93 118 Q100 121 107 118 M94 134 Q101 137 109 133"/>'
# tusks
g += '<path d="M84 118 Q80 128 86 134"/><path d="M116 118 Q122 126 118 130"/>'
# lotus seat
g += '<path d="M60 196 Q100 178 140 196"/>'
for cx, w, h in [(100, 16, 30), (78, 14, 24), (122, 14, 24), (58, 12, 18), (142, 12, 18)]:
    g += f'<path d="M{cx} 196 C{cx - w} {196 - h * .5} {cx - w * .4} {196 - h} {cx} {196 - h * 1.1} C{cx + w * .4} {196 - h} {cx + w} {196 - h * .5} {cx} 196Z"/>'
g += '<path d="M50 202 Q100 212 150 202"/></g>'
save("ganesha.svg", "0 0 200 216", g)

# ---------- Swans: two swans whose necks form a heart ----------
def swan(flip):
    t = 'transform="translate(400 0) scale(-1 1)"' if flip else ""
    s = f'<g {t}>'
    s += '<path d="M40 232 C30 196 74 170 132 176 C168 180 192 196 196 232Z" fill="#fbf6ea" stroke="#cdb88f" stroke-width="2"/>'
    # raised wing with feather rows
    s += '<path d="M54 214 C34 160 84 116 160 150 C146 176 116 204 54 214Z" fill="#fffaf1" stroke="#cdb88f" stroke-width="2"/>'
    for row, (y0, n) in enumerate([(150, 6), (170, 7), (190, 7)]):
        for i in range(n):
            x = 70 + i * 13 + row * 4
            s += f'<path d="M{x} {y0 + i * 3 + row * 4} q8 10 0 20" fill="none" stroke="#d8c7a2" stroke-width="1.6"/>'
    # neck: left half of a heart, head meeting at the centre
    s += '<path d="M178 206 C110 160 112 62 160 52 C186 46 198 66 194 88" fill="none" stroke="#cdb88f" stroke-width="17" stroke-linecap="round"/>'
    s += '<path d="M178 206 C110 160 112 62 160 52 C186 46 198 66 194 88" fill="none" stroke="#fbf6ea" stroke-width="13" stroke-linecap="round"/>'
    s += '<circle cx="188" cy="80" r="10" fill="#fbf6ea" stroke="#cdb88f" stroke-width="2"/>'
    s += '<path d="M194 84 L204 98 L192 94Z" fill="#e0893a"/><path d="M190 84 L196 90" stroke="#3a2a20" stroke-width="2.4"/><circle cx="186" cy="77" r="2" fill="#3a2a20"/>'
    return s + "</g>"
sw = swan(False) + swan(True)
sw += '<path d="M60 246 H340" stroke="#d6c39a" stroke-width="2"/>' + "".join(f'<circle cx="{70 + i * 20}" cy="246" r="5" fill="#fffaf0" stroke="#d6c39a"/>' for i in range(14))
save("swans.svg", "0 0 400 260", sw, "")
print("ok")

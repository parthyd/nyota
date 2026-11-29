# Original emblems used by the invitation engine (gold line-art Ganesha).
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

# The swans (core/art/swans.webp) are the owner's own artwork, not generated here.
print("ok")

# Original full-panel artwork for the Neelam and Gulmahal themes (drawn from scratch, 900x1600).
import math, os, sys, random
OUT = sys.argv[1]  # usage: python3 tools/art/panels.py docs/core/themes
W, H = 900, 1600
f = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
def save(path, defs, body, style=""):
    os.makedirs(os.path.dirname(path), exist_ok=True)
    st = f"<style>{style}</style>" if style else ""
    open(path, "w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{st}<defs>{defs}</defs>{body}</svg>\n')

# ---------- shared pieces ----------
GOLD_GRAD = '<linearGradient id="gold" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b98a33"/><stop offset=".45" stop-color="#ecca76"/><stop offset="1" stop-color="#a87a28"/></linearGradient>'
PAPER = ('<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="3" seed="7"/>'
         '<feColorMatrix values="0 0 0 0 .42  0 0 0 0 .36  0 0 0 0 .26  0 0 0 .10 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>'
         '<filter id="wash" x="-20%" y="-20%" width="140%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".011" numOctaves="3" seed="4" result="n"/>'
         '<feDisplacementMap in="SourceGraphic" in2="n" scale="90"/><feGaussianBlur stdDeviation="7"/></filter>'
         '<filter id="soft"><feGaussianBlur stdDeviation="1.2"/></filter>')

def bez(p0, p1, p2, p3, t):
    u = 1 - t
    return tuple(u**3*a + 3*u*u*t*b + 3*u*t*t*c + t**3*d for a, b, c, d in zip(p0, p1, p2, p3))

def cusped_arch(x0, x1, spring, peak, bottom, n, bulge, step=0):
    """Mughal scalloped arch from (x0,bottom) up to spring, n lobes per side to a pointed peak, down to (x1,bottom)."""
    cx, w = (x0 + x1) / 2, (x1 - x0)
    L = [bez((x0 + step, spring), (x0 + step, spring - (spring - peak) * .65), (cx - w * .14, peak + 20), (cx, peak), i / n) for i in range(n + 1)]
    R = [(2 * cx - x, y) for x, y in reversed(L)]
    d = f"M{f(x0)} {f(bottom)} L{f(x0)} {f(spring + 18)} L{f(x0 + step)} {f(spring)}"
    for pts in (L, R):
        for a, b in zip(pts, pts[1:]):
            r = math.dist(a, b) * bulge
            d += f" A{f(r)} {f(r)} 0 0 1 {f(b[0])} {f(b[1])}"
    return d + f" L{f(x1)} {f(spring + 18)} L{f(x1)} {f(bottom)}"

def petal_path(r, wd=.62, notch=True):
    n = f" Q0 {f(-r*.9)} {f(r*.12)} {f(-r)}" if notch else ""
    return (f"M0 0 C{f(-r*wd)} {f(-r*.15)} {f(-r*wd*1.1)} {f(-r*.85)} {f(-r*.12)} {f(-r)}" + n +
            f" C{f(r*wd*1.1)} {f(-r*.85)} {f(r*wd)} {f(-r*.15)} 0 0Z")

_gid = [0]
def radial(c_in, c_out):
    _gid[0] += 1
    gid = f"g{_gid[0]}"
    return gid, f'<radialGradient id="{gid}" cx=".5" cy=".9" r=".9"><stop offset="0" stop-color="{c_in}"/><stop offset="1" stop-color="{c_out}"/></radialGradient>'

def peony(cx, cy, r, light, dark, centre="#e9c46a", tilt=0, defs=None):
    """Watercolour-style peony: layered notched petals with gradient fills."""
    g1, d1 = radial(dark, light); g2, d2 = radial(dark, light)
    defs.append(d1 + d2)
    s = f'<g transform="translate({f(cx)} {f(cy)}) rotate({tilt}) scale(1 .82)">'
    for k, (rr, cnt, rot, g, op) in enumerate([(r, 11, 0, g1, .95), (r * .8, 9, 17, g2, .95), (r * .58, 8, 5, g1, 1), (r * .38, 6, 30, g2, 1)]):
        for i in range(cnt):
            a = rot + 360 * i / cnt + random.uniform(-6, 6)
            s += f'<path d="{petal_path(rr * random.uniform(.9, 1.05))}" fill="url(#{g})" opacity="{op}" stroke="{dark}" stroke-opacity=".25" stroke-width=".8" transform="rotate({f(a)})"/>'
    for i in range(14):
        a = random.uniform(0, 6.28); d = random.uniform(0, r * .16)
        s += f'<circle cx="{f(math.cos(a)*d)}" cy="{f(math.sin(a)*d)}" r="{f(r*.035)}" fill="{centre}"/>'
    return s + "</g>"

def rose(cx, cy, r, light, dark, defs):
    g, d = radial(light, dark); defs.append(d)
    s = f'<g transform="translate({f(cx)} {f(cy)})"><circle r="{f(r)}" fill="url(#{g})"/>'
    for i in range(7):
        rr = r * (1 - i * .13); a = i * 50
        s += f'<path d="M{f(-rr*.8)} 0 A{f(rr*.8)} {f(rr*.7)} 0 0 1 {f(rr*.8)} 0" fill="none" stroke="{dark}" stroke-width="{f(max(.8, r*.06))}" stroke-linecap="round" opacity=".7" transform="rotate({a}) translate(0 {f(-r*.05*i)})"/>'
    return s + "</g>"

def leaf(x, y, L, ang, c1, c2, wd=.3, vein=True, defs=None, curve=0):
    _gid[0] += 1; gid = f"l{_gid[0]}"
    defs.append(f'<linearGradient id="{gid}"><stop offset="0" stop-color="{c1}"/><stop offset="1" stop-color="{c2}"/></linearGradient>')
    v = f'<path d="M{f(L*.05)} 0 Q{f(L*.5)} {f(curve*L*.4)} {f(L*.92)} 0" fill="none" stroke="{c1}" stroke-opacity=".6" stroke-width="1.2"/>' if vein else ""
    return (f'<g transform="translate({f(x)} {f(y)}) rotate({f(ang)})"><path d="M0 0 Q{f(L*.45)} {f(-L*wd + curve*L*.3)} {f(L)} 0 '
            f'Q{f(L*.5)} {f(L*wd + curve*L*.3)} 0 0Z" fill="url(#{gid})"/>{v}</g>')

def small_flower(cx, cy, r, color, centre, k=5):
    s = "".join(f'<ellipse cx="{f(cx)}" cy="{f(cy - r*.55)}" rx="{f(r*.42)}" ry="{f(r*.6)}" fill="{color}" transform="rotate({f(360*i/k)} {f(cx)} {f(cy)})"/>' for i in range(k))
    return s + f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r*.22)}" fill="{centre}"/>'

SKIN, SKIN_D, HAIR = "#d7a07a", "#b98260", "#2a1d18"

# ---------- figures (original, faceless illustration style) ----------
def seated_couple(defs):
    """Groom (left) and bride (right) on a loveseat, holding hands. Local origin = seat centre; ~520 wide."""
    s = ""
    # flowers behind the sofa
    for x, y, L, a in [(-250, -150, 95, -150), (-215, -215, 90, -115), (-120, -250, 80, -95), (-30, -268, 75, -80), (60, -262, 80, -70),
                       (160, -240, 85, -60), (240, -190, 90, -35), (265, -120, 85, -15), (-270, -60, 80, 170), (280, -40, 80, 10)]:
        s += leaf(x, y, L, a, "#4f7d55", "#8fb57f", .3, True, defs)
    random.seed(11)
    for x, y, r in [(-230, -170, 26), (-170, -220, 24), (-95, -240, 22), (-20, -250, 24), (55, -248, 22), (130, -235, 24), (200, -205, 26), (250, -150, 24),
                    (-260, -100, 22), (270, -80, 22), (-135, -180, 18), (165, -175, 18), (0, -200, 16)]:
        s += rose(x, y, r, "#f6b7c8", "#c2436b", defs) if random.random() < .6 else rose(x, y, r * .9, "#fbe1e7", "#d98ea4", defs)
    for x, y in [(-200, -130), (-60, -215), (90, -215), (215, -130), (-250, -30)]:
        s += small_flower(x, y, 9, "#ffffff", "#e9c46a")
    # loveseat
    s += '<path d="M-235 20 C-245 -60 -230 -150 -160 -165 C-80 -180 80 -180 160 -165 C230 -150 245 -60 235 20Z" fill="#e7c79c" stroke="#b99363" stroke-width="2"/>'
    s += '<path d="M-205 0 C-210 -60 -195 -125 -140 -138 C-60 -150 60 -150 140 -138 C195 -125 210 -60 205 0Z" fill="#f1dcba"/>'
    s += '<path d="M-250 -20 C-275 -25 -280 10 -262 25 L-245 80 L-215 80 L-215 0Z" fill="#e2c093" stroke="#b99363" stroke-width="2"/>'
    s += '<path d="M250 -20 C275 -25 280 10 262 25 L245 80 L215 80 L215 0Z" fill="#e2c093" stroke="#b99363" stroke-width="2"/>'
    s += '<rect x="-225" y="0" width="450" height="58" rx="14" fill="#ecd1aa" stroke="#b99363" stroke-width="2"/>'
    s += '<path d="M-215 58 L-208 92 M215 58 L208 92" stroke="#9c7a4c" stroke-width="7" stroke-linecap="round"/>'

    # ---- groom (centre x=-80, facing right) ----
    g = '<g transform="translate(-85 0)">'
    g += '<path d="M-6 30 L66 26 Q86 30 84 48 L80 140 L60 140 L58 52 L-10 56Z" fill="#f4efe6" stroke="#cfc6b6" stroke-width="1.5"/>'      # far leg
    g += '<path d="M-20 14 L80 10 Q100 16 96 36 L94 150 L72 150 L70 40 L-24 44Z" fill="#fbf8f2" stroke="#cfc6b6" stroke-width="1.5"/>'     # near leg
    g += '<path d="M66 146 Q90 140 104 152 Q92 160 64 158Z" fill="url(#gold)"/><path d="M52 138 Q76 132 88 144 Q76 151 50 150Z" fill="#c9a24a"/>'
    g += '<path d="M-46 -150 Q-58 -60 -50 40 L40 44 Q50 -60 36 -150 Q-5 -166 -46 -150Z" fill="#fbf8f2" stroke="#cfc6b6" stroke-width="1.5"/>'  # kurta
    g += '<path d="M-42 -150 Q-52 -80 -44 -10 L34 -8 Q42 -80 30 -150 Q-6 -164 -42 -150Z" fill="#e8a3b3" stroke="#c97d92" stroke-width="1.5"/>'  # jacket
    g += '<path d="M-6 -158 L-4 -10" stroke="#c97d92" stroke-width="1.5"/>' + "".join(f'<circle cx="-5" cy="{y}" r="2.6" fill="url(#gold)"/>' for y in (-140, -118, -96, -74))
    g += '<path d="M10 -120 L26 -118 L24 -108 L10 -110Z" fill="#fff6f8"/>'                                                  # pocket square
    g += '<path d="M22 -140 Q60 -110 70 -80 Q90 -66 104 -64" fill="none" stroke="#fbf8f2" stroke-width="24" stroke-linecap="round"/>'
    g += '<path d="M22 -140 Q60 -110 70 -80 Q100 -66 128 -64" fill="none" stroke="#cfc6b6" stroke-width="1.2" stroke-dasharray="0 0" opacity=".0"/>'
    g += f'<ellipse cx="110" cy="-63" rx="11" ry="9" fill="{SKIN}"/>'
    g += f'<path d="M-12 -170 L4 -170 L5 -152 L-12 -152Z" fill="{SKIN_D}"/>'
    g += f'<ellipse cx="-2" cy="-196" rx="24" ry="28" fill="{SKIN}"/><path d="M20 -196 Q26 -190 21 -184" fill="{SKIN}" />'
    g += f'<path d="M-27 -194 Q-30 -228 -2 -230 Q22 -231 25 -210 Q12 -216 4 -212 Q-6 -200 -16 -194 Q-20 -182 -26 -180Z" fill="{HAIR}"/>'
    g += f'<ellipse cx="-14" cy="-192" rx="4" ry="6" fill="{SKIN_D}"/>'
    s += g + "</g>"

    # ---- bride (centre x=+95, facing left) ----
    b = '<g transform="translate(95 0)">'
    b += '<path d="M40 -205 Q78 -190 74 -120 Q92 -20 118 70 L84 78 Q54 -30 44 -130Z" fill="#e57f98" opacity=".75"/>'          # dupatta back fall
    _gid[0] += 1; lg = f"leh{_gid[0]}"
    defs.append(f'<linearGradient id="{lg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b8375a"/><stop offset="1" stop-color="#d9617f"/></linearGradient>'
                '<pattern id="zari" width="16" height="16" patternUnits="userSpaceOnUse"><circle cx="4" cy="4" r="1.5" fill="#f1cf7f"/><circle cx="12" cy="12" r="1.1" fill="#f1cf7f" opacity=".8"/></pattern>')
    skirt = "M-26 -40 Q-70 10 -132 150 Q-10 172 112 150 Q66 10 28 -40Z"
    b += f'<path d="{skirt}" fill="url(#{lg})"/><path d="{skirt}" fill="url(#zari)" opacity=".8"/>'
    b += '<path d="M-130 146 Q-10 168 110 146 L114 158 Q-10 182 -134 158Z" fill="url(#gold)"/>'
    for x in (-95, -55, -15, 25, 65):
        b += f'<path d="M{x} 140 Q{x+8} 60 {x*0.3+2} -30" fill="none" stroke="#9e2c4c" stroke-opacity=".35" stroke-width="2"/>'
    b += '<path d="M-26 -150 Q-34 -100 -28 -40 L28 -40 Q32 -100 20 -150 Q-2 -160 -26 -150Z" fill="#c4405f"/>'
    b += f'<path d="M-22 -70 L24 -70 L26 -42 L-24 -42Z" fill="{SKIN}"/>'
    b += '<path d="M-26 -150 Q-34 -100 -30 -72 L26 -72 Q30 -100 20 -150Z" fill="#c4405f"/><path d="M-30 -76 L28 -76" stroke="url(#gold)" stroke-width="4"/>'
    b += '<path d="M-16 -142 Q-40 -112 -46 -84 Q-56 -66 -60 -63" fill="none" stroke="#c4405f" stroke-width="20" stroke-linecap="round"/>'
    b += f'<ellipse cx="-64" cy="-62" rx="10" ry="8" fill="{SKIN}"/>'
    b += '<path d="M-50 -76 L-46 -88" stroke="url(#gold)" stroke-width="6"/>'                                                   # bangles
    b += f'<path d="M-8 -172 L8 -172 L8 -152 L-8 -152Z" fill="{SKIN_D}"/>'
    b += f'<ellipse cx="0" cy="-194" rx="22" ry="26" fill="{SKIN}"/>'
    b += f'<path d="M-20 -200 Q-16 -226 6 -226 Q28 -224 26 -196 Q30 -176 22 -166 Q14 -186 4 -200 Q-8 -206 -20 -200Z" fill="{HAIR}"/><circle cx="30" cy="-176" r="13" fill="{HAIR}"/>'
    b += '<circle cx="-4" cy="-214" r="3" fill="url(#gold)"/><path d="M-4 -226 L-4 -214" stroke="url(#gold)" stroke-width="1.2"/>'  # maang tikka
    b += '<path d="M-26 -206 Q-10 -246 30 -226 Q56 -206 52 -150 Q48 -120 40 -100 L30 -110 Q40 -150 32 -190 Q20 -224 -18 -200Z" fill="#e57f98" opacity=".82"/>'  # dupatta over head
    b += '<path d="M-26 -206 Q-10 -246 30 -226 Q56 -206 52 -150 Q48 -120 40 -100" fill="none" stroke="url(#gold)" stroke-width="3"/>'
    b += '<path d="M-22 -150 Q20 -120 30 -60 Q36 -20 20 30" fill="none" stroke="#e57f98" stroke-width="16" opacity=".55"/>'
    s += b + "</g>"
    return s

def standing_couple(defs):
    """Groom (left, cream sherwani + safa) and bride (right, peach lehenga). Origin = feet centre; ~300 tall."""
    s = ""
    # groom
    g = '<g transform="translate(-34 0)">'
    g += '<path d="M-14 -120 L-6 0 L-20 0 L-24 -120Z M6 -120 L14 0 L0 0 L-4 -120Z" fill="#f3ead8" stroke="#cbbf9f" stroke-width="1"/>'
    g += '<path d="M-26 -2 Q-14 -8 -4 0 Q-14 5 -28 4Z M-2 -2 Q10 -8 20 0 Q10 5 -4 4Z" fill="url(#gold)"/>'
    g += '<path d="M-30 -232 Q-40 -170 -38 -112 L32 -112 Q36 -170 26 -232 Q-2 -244 -30 -232Z" fill="#efe1c2" stroke="#c9b68e" stroke-width="1.2"/>'
    g += '<path d="M-2 -236 L-2 -114" stroke="#c9a24a" stroke-width="1.2"/>' + "".join(f'<circle cx="-2" cy="{y}" r="2" fill="url(#gold)"/>' for y in (-222, -204, -186, -168, -150))
    g += '<path d="M-26 -226 Q-46 -180 -40 -132" fill="none" stroke="#e8d7b3" stroke-width="16" stroke-linecap="round"/>'
    g += f'<ellipse cx="-40" cy="-126" rx="7" ry="8" fill="{SKIN}"/>'
    g += '<path d="M22 -226 Q40 -190 50 -160" fill="none" stroke="#e8d7b3" stroke-width="16" stroke-linecap="round"/>'
    g += '<path d="M-26 -232 Q0 -214 28 -232 Q30 -200 22 -150 Q0 -196 -22 -150Z" fill="#c75b7a" opacity=".85"/>'          # stole
    g += f'<path d="M-7 -250 L7 -250 L7 -234 L-7 -234Z" fill="{SKIN_D}"/><ellipse cx="0" cy="-268" rx="18" ry="21" fill="{SKIN}"/>'
    g += '<path d="M-21 -270 Q-24 -302 0 -304 Q24 -304 22 -276 Q10 -284 0 -282 Q-12 -282 -21 -270Z" fill="#f0a77b"/>'     # safa
    g += '<path d="M-20 -282 Q0 -292 22 -284 M-18 -292 Q2 -300 20 -292" stroke="#d9865c" stroke-width="2" fill="none"/><circle cx="2" cy="-292" r="3.5" fill="url(#gold)"/>'
    g += '<path d="M14 -300 Q30 -310 26 -290" fill="#f0a77b"/>'
    s += g + "</g>"
    # bride
    b = '<g transform="translate(36 0)">'
    _gid[0] += 1; lg = f"pl{_gid[0]}"
    defs.append(f'<linearGradient id="{lg}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#e9b296"/><stop offset="1" stop-color="#f6d2bd"/></linearGradient>'
                '<pattern id="zari2" width="12" height="12" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1.1" fill="#d6a54c"/><circle cx="9" cy="9" r=".8" fill="#d6a54c"/></pattern>')
    skirt = "M-20 -150 Q-46 -70 -70 0 Q0 10 72 0 Q48 -70 22 -150Z"
    b += f'<path d="{skirt}" fill="url(#{lg})"/><path d="{skirt}" fill="url(#zari2)" opacity=".9"/><path d="M-70 -4 Q0 6 72 -4 L72 4 Q0 14 -70 4Z" fill="url(#gold)"/>'
    b += '<path d="M-20 -232 Q-28 -190 -22 -150 L22 -150 Q26 -190 18 -232 Q0 -242 -20 -232Z" fill="#e3a07e"/><path d="M-24 -170 L24 -170" stroke="url(#gold)" stroke-width="3"/>'
    b += '<path d="M-16 -224 Q-36 -200 -48 -168" fill="none" stroke="#e3a07e" stroke-width="13" stroke-linecap="round"/>'
    b += f'<ellipse cx="-50" cy="-162" rx="7" ry="7" fill="{SKIN}"/>'
    b += f'<path d="M-6 -252 L6 -252 L6 -234 L-6 -234Z" fill="{SKIN_D}"/><ellipse cx="0" cy="-268" rx="17" ry="20" fill="{SKIN}"/>'
    b += f'<path d="M-18 -270 Q-18 -292 2 -292 Q20 -290 19 -268 Q22 -250 14 -240 Q8 -262 0 -270 Q-10 -276 -18 -270Z" fill="{HAIR}"/>'
    b += '<path d="M-22 -276 Q-4 -306 24 -286 Q40 -262 38 -200 Q40 -120 60 -20 L44 -16 Q26 -120 24 -200 Q24 -262 -18 -270Z" fill="#f4c6b6" opacity=".8"/>'
    b += '<path d="M-22 -276 Q-4 -306 24 -286 Q40 -262 38 -200 Q40 -120 60 -20" fill="none" stroke="url(#gold)" stroke-width="2.4"/>'
    b += '<circle cx="0" cy="-286" r="2.6" fill="url(#gold)"/>'
    s += b + "</g>"
    return s

# Neelam and Gulmahal use the owner's own illustrations (docs/core/themes/<theme>/panel.webp).

# =====================================================================
# MAHARANI: warm yellow watercolour, hanging embroidered Rajasthani umbrellas,
#           marigold strings with tassels, thin orange scalloped arch, row of dholaks
# =====================================================================
def marigold_full(cx, cy, r):
    s = f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="#e8790f"/>'
    for ring, (rr, k, col) in enumerate([(r * .82, 12, "#f29a1d"), (r * .58, 9, "#f8b630"), (r * .32, 6, "#fcd05a")]):
        for i in range(k):
            a = 360 * i / k + ring * 13
            s += f'<ellipse cx="{f(cx)}" cy="{f(cy - rr*.55)}" rx="{f(r*.2)}" ry="{f(rr*.5)}" fill="{col}" transform="rotate({f(a)} {f(cx)} {f(cy)})"/>'
    return s + f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r*.16)}" fill="#c9600a"/>'

def marigold(cx, cy, r, yellow=False):
    return f'<use href="#{"mgy" if yellow else "mg"}" transform="translate({f(cx)} {f(cy)}) scale({f(r/15)})"/>'

def tassel(x, y, s_=1, col="#d6213f"):
    return (f'<g transform="translate({f(x)} {f(y)}) scale({f(s_)})"><circle r="5" fill="#f2b632"/>'
            f'<path d="M-6 4 L6 4 L10 34 L-10 34Z" fill="{col}"/><path d="M-6 4 L6 4 L4 10 L-4 10Z" fill="#9c0f2a"/>'
            + "".join(f'<line x1="{f(-8+i*4)}" y1="14" x2="{f(-9+i*4.5)}" y2="34" stroke="#9c0f2a" stroke-width=".8"/>' for i in range(5)) + '</g>')

PALETTES = [("#1f8a9e", "#d9452f", "#f1b233", "#2d6a3c"), ("#c8342b", "#1f7a8c", "#f0a530", "#5b2a6e"),
            ("#2a7d4f", "#e0592a", "#e9c13d", "#1d5c8a"), ("#d14b2a", "#2b8c7a", "#f2c440", "#8a2a4a")]

def umbrella(cx, cy, w, tilt, pal, defs):
    """Upside-down embroidered umbrella: rim on top, bowl below, patchwork panels with mirror work, tassel at the tip."""
    h = w * .46
    gid = f"um{_gid[0]}"; _gid[0] += 1
    defs.append(f'<clipPath id="{gid}"><path d="M{-w/2} 0 Q{-w/2} {h} 0 {h*1.05} Q{w/2} {h} {w/2} 0Z"/></clipPath>')
    s = f'<g transform="translate({f(cx)} {f(cy)}) rotate({f(tilt)})">'
    s += f'<line x1="0" y1="{-w*.5}" x2="0" y2="{-w*.05}" stroke="#7a4a1a" stroke-width="2"/>'
    s += f'<ellipse cx="0" cy="0" rx="{w/2}" ry="{w*.11}" fill="{pal[3]}"/><ellipse cx="0" cy="2" rx="{w*.44}" ry="{w*.08}" fill="#3a1d10" opacity=".55"/>'
    s += f'<g clip-path="url(#{gid})"><rect x="{-w/2}" y="0" width="{w}" height="{h*1.1}" fill="{pal[0]}"/>'
    n = 8
    for i in range(n):
        x0 = -w / 2 + i * w / n
        col = pal[i % 3]
        s += f'<path d="M{f(x0)} 0 L{f(x0 + w/n)} 0 L{f((x0 + w/n) * .15)} {f(h*1.05)} L{f(x0 * .15)} {f(h*1.05)}Z" fill="{col}"/>'
    for band, yy in enumerate((h * .3, h * .7)):
        k = 6 - band * 2
        for i in range(k):
            bx = -w * (.42 - band * .1) + i * (2 * w * (.42 - band * .1)) / max(k - 1, 1)
            rr = w * (.045 - band * .008)
            s += f'<circle cx="{f(bx)}" cy="{f(yy)}" r="{f(rr*1.5)}" fill="{pal[(i+band) % 3]}" stroke="#f6e7c4" stroke-width="1.2"/><circle cx="{f(bx)}" cy="{f(yy)}" r="{f(rr*.7)}" fill="#e9eef2"/>'
        s += f'<path d="M{f(-w/2)} {f(yy + w*.04)} Q0 {f(yy + w*.09)} {f(w/2)} {f(yy + w*.04)}" fill="none" stroke="#f6e7c4" stroke-width="2" stroke-dasharray="3 4"/>'
    s += '</g>'
    # scalloped rim trim + bead fringe
    for i in range(16):
        t = -1 + 2 * (i + .5) / 16
        x = t * w / 2; y = math.sqrt(max(0, 1 - t * t)) * w * .11
        s += f'<circle cx="{f(x)}" cy="{f(y)}" r="{f(w*.025)}" fill="{pal[2]}"/><line x1="{f(x)}" y1="{f(y)}" x2="{f(x)}" y2="{f(y + w*.07)}" stroke="#d6213f" stroke-width="1.5"/><circle cx="{f(x)}" cy="{f(y + w*.075)}" r="2.2" fill="#f2b632"/>'
    s += tassel(0, h * 1.02, w / 190)
    return s + "</g>"

def dholak(cx, cy, L, defs):
    r = L * .26
    s = f'<g transform="translate({f(cx)} {f(cy)})">'
    s += f'<path d="M{-L/2} {-r} Q0 {-r*1.35} {L/2} {-r} L{L/2} {r} Q0 {r*1.35} {-L/2} {r}Z" fill="url(#wood)" stroke="#8a4a14" stroke-width="2"/>'
    for i in range(6):
        x = -L * .38 + i * L * .15
        col = ["#d6213f", "#f2b632", "#2b8c7a", "#3a6fb5"][i % 4]
        s += f'<path d="M{f(x)} {f(-r*1.12)} L{f(x + L*.05)} {f(r*1.12)}" stroke="{col}" stroke-width="2.4"/><path d="M{f(x + L*.05)} {f(-r*1.12)} L{f(x)} {f(r*1.12)}" stroke="{col}" stroke-width="2.4" opacity=".8"/>'
        s += f'<circle cx="{f(x + L*.025)}" cy="{f(r*1.2)}" r="3" fill="{col}"/>'
    for sx in (-1, 1):
        s += f'<ellipse cx="{f(sx*L/2)}" cy="0" rx="{f(r*.32)}" ry="{f(r*1.02)}" fill="#f4ecdc" stroke="#c9b28a" stroke-width="2"/><ellipse cx="{f(sx*L/2)}" cy="0" rx="{f(r*.16)}" ry="{f(r*.6)}" fill="#e3d6bd"/>'
    return s + "</g>"

def maharani():
    random.seed(17)
    defs = [GOLD_GRAD, PAPER,
            f'<g id="mg">{marigold_full(0, 0, 15)}</g>',
            '<g id="mgy"><circle r="15" fill="#f2b21c"/>' + "".join(f'<ellipse cx="0" cy="{f(-rr*.55)}" rx="3" ry="{f(rr*.5)}" fill="{c}" transform="rotate({360*i/k + j*13})"/>' for j, (rr, k, c) in enumerate([(12.3, 12, "#f7c531"), (8.7, 9, "#fbd955"), (4.8, 6, "#fde68a")]) for i in range(k)) + '</g>',
            '<linearGradient id="wood" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f0a654"/><stop offset=".45" stop-color="#e58a2e"/><stop offset="1" stop-color="#a85a18"/></linearGradient>',
            '<radialGradient id="warm" cx=".5" cy=".5" r=".7"><stop offset="0" stop-color="#fdf3df"/><stop offset=".7" stop-color="#f9e2ae"/><stop offset="1" stop-color="#f3c879"/></radialGradient>']
    body = '<rect width="900" height="1600" fill="url(#warm)"/><rect width="900" height="1600" fill="#c79a4a" filter="url(#paper)"/>'
    body += '<g filter="url(#wash)" opacity=".55"><ellipse cx="160" cy="300" rx="260" ry="200" fill="#f5c25a"/><ellipse cx="780" cy="420" rx="220" ry="240" fill="#f7cd6e"/>'
    body += '<ellipse cx="120" cy="1150" rx="180" ry="260" fill="#f8d98e"/><ellipse cx="800" cy="1250" rx="160" ry="240" fill="#f6d283"/><ellipse cx="450" cy="250" rx="300" ry="120" fill="#f1b44a"/></g>'

    # arch: soft white interior + thin orange scalloped outline
    x0, x1, spring, peak = 104, 796, 830, 470
    arch = cusped_arch(x0, x1, spring, peak, 1520, 5, .6, step=14)
    body += f'<g filter="url(#wash)" opacity=".9"><path d="{arch}" fill="#fffaf1"/></g><path d="{arch}" fill="#fffaf1" opacity=".75"/>'
    body += f'<path d="{arch}" fill="none" stroke="#f0a04b" stroke-width="5"/>'

    # marigold strings hanging from the top, with tassels
    strings = ""
    for x, length in [(22, 820), (70, 600), (115, 480), (205, 330), (300, 250), (390, 190), (510, 190), (600, 250), (695, 330), (785, 480), (830, 600), (878, 820)]:
        n = int(length / 26)
        strings += f'<line x1="{x}" y1="0" x2="{x}" y2="{length}" stroke="#7a4a1a" stroke-width="1.2"/>'
        for k in range(n):
            strings += marigold(x, 12 + k * 26, 13, yellow=(k % 3 == 1))
        strings += tassel(x, length + 4, 1)
    body += strings

    # embroidered umbrellas, overlapping across the top
    umb = ""
    for cx, cy, w, tilt, p in [(450, 300, 200, 0, 0), (110, 40, 260, -8, 1), (330, 60, 240, 6, 2), (580, 40, 250, -5, 3), (800, 60, 250, 8, 0),
                              (60, 300, 220, 10, 2), (840, 320, 220, -10, 1), (220, 200, 190, -4, 3), (680, 210, 200, 5, 2)]:
        umb += umbrella(cx, cy, w, tilt, PALETTES[p], defs)
    # draw back-to-front: top row first, the lower ones on top
    body += umb

    # row of dholaks on marigold petals
    band = ""
    for i in range(90):
        x = random.uniform(-10, 910); y = random.uniform(1560, 1610)
        band += marigold(x, y, random.uniform(9, 14), yellow=random.random() < .35) if i % 4 else f'<ellipse cx="{f(x)}" cy="{f(y)}" rx="7" ry="4" fill="#d6213f" transform="rotate({random.randint(0,180)} {f(x)} {f(y)})"/>'
    body += band
    for cx in (110, 300, 490, 680, 860):
        body += dholak(cx, 1528, 170, defs)
    for i in range(40):
        x = random.uniform(-10, 910); y = random.uniform(1575, 1610)
        body += marigold(x, y, random.uniform(9, 13), yellow=random.random() < .4)
    save(f"{OUT}/maharani/panel.svg", "".join(defs), body)

maharani()
print("ok")

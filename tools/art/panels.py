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

# =====================================================================
# NEELAM: navy floral border, scalloped ivory arch, hanging diyas, seated couple, peony band
# =====================================================================
def neelam():
    random.seed(3)
    defs = [GOLD_GRAD, PAPER]
    # seamless floral tile for the navy border
    tile = '<path d="M0 100 C50 30 150 170 200 100" fill="none" stroke="#5f8f78" stroke-width="3"/><path d="M100 0 C60 50 140 150 100 200" fill="none" stroke="#5f8f78" stroke-width="2.4"/>'
    td = []
    for x, y, a, L in [(30, 70, -120, 30), (55, 60, -30, 28), (150, 130, 150, 30), (170, 120, 40, 26), (105, 40, 200, 26), (95, 160, 20, 26), (120, 70, -60, 22), (80, 120, 120, 22)]:
        for ox in (0, -200, 200):
            tile += leaf(x + ox, y, L, a, "#4e7f66", "#8db89c", .32, False, td)
    for x, y, r in [(45, 40, 18), (160, 165, 16), (120, 95, 10), (190, 30, 9)]:
        for ox, oy in [(0, 0), (-200, 0), (0, -200), (-200, -200), (200, 0), (0, 200)]:
            tile += small_flower(x + ox, y + oy, r, "#f7f2ea", "#e8c76a", 6)
    for x, y in [(75, 175), (175, 75), (20, 150), (140, 20)]:
        tile += f'<ellipse cx="{x}" cy="{y}" rx="7" ry="10" fill="#e98fa8"/><ellipse cx="{x}" cy="{y+2}" rx="4" ry="7" fill="#f5bccb"/>'
    defs.append(f'<pattern id="vines" width="200" height="200" patternUnits="userSpaceOnUse">{"".join(td)}{tile}</pattern>')
    body = '<rect width="900" height="1600" fill="#1e3c72"/><rect width="900" height="1600" fill="url(#vines)"/>'

    arch = cusped_arch(66, 834, 520, 46, 1640, 4, .62, step=10)
    inner = cusped_arch(84, 816, 536, 66, 1640, 4, .62, step=10)
    defs.append(f'<clipPath id="panel"><path d="{arch}"/></clipPath>')
    body += f'<path d="{arch}" fill="#f6eedd"/>'
    body += '<g clip-path="url(#panel)">'
    body += '<rect width="900" height="1600" fill="#c8b48a" filter="url(#paper)"/>'
    # marbled watercolour wash
    body += '<g filter="url(#wash)" opacity=".55"><ellipse cx="450" cy="1000" rx="330" ry="170" fill="#f2b7c4"/><ellipse cx="300" cy="1080" rx="180" ry="110" fill="#ef9fb4"/>'
    body += '<ellipse cx="620" cy="1060" rx="160" ry="100" fill="#f4c4cf"/><ellipse cx="450" cy="1180" rx="260" ry="90" fill="#f7d3db"/></g>'
    body += '<g filter="url(#wash)" opacity=".35" fill="none" stroke="#c9a7a0" stroke-width="2"><path d="M100 300 C300 260 500 420 800 340"/><path d="M80 700 C320 640 520 820 820 720"/><path d="M120 1300 C360 1240 560 1380 800 1300"/></g>'
    body += "".join(f'<circle cx="{random.randint(200, 700)}" cy="{random.randint(880, 1150)}" r="{random.uniform(1, 2.6):.1f}" fill="#d9b25a" opacity=".7"/>' for _ in range(40))
    body += '</g>'
    body += f'<path d="{arch}" fill="none" stroke="url(#gold)" stroke-width="12"/><path d="{inner}" fill="none" stroke="url(#gold)" stroke-width="2.5"/>'

    # hanging diyas
    def medallion(cx, cy):
        s = "".join(f'<path d="{petal_path(26, .5, False)}" fill="url(#gold)" transform="translate({cx} {cy}) rotate({i*360/14})"/>' for i in range(14))
        s += f'<circle cx="{cx}" cy="{cy}" r="21" fill="#fbf4e3" stroke="url(#gold)" stroke-width="3"/><circle cx="{cx}" cy="{cy}" r="16" fill="none" stroke="#e3bf6a" stroke-width="1"/>'
        s += f'<path d="M{cx-12} {cy+2} Q{cx} {cy+16} {cx+12} {cy+2}Z" fill="url(#gold)"/><path d="M{cx-4} {cy+12} L{cx+4} {cy+12} L{cx+6} {cy+16} L{cx-6} {cy+16}Z" fill="#a87a28"/>'
        s += f'<path d="M{cx} {cy+1} C{cx-5} {cy-5} {cx-2} {cy-11} {cx} {cy-14} C{cx+2} {cy-11} {cx+5} {cy-5} {cx} {cy+1}Z" fill="#ee8a2e"/><path d="M{cx} {cy-1} C{cx-2} {cy-4} {cx} {cy-8} {cx} {cy-9} C{cx+1} {cy-6} {cx+2} {cy-4} {cx} {cy-1}Z" fill="#ffd36b"/>'
        return s
    for x, top, y in [(232, 150, 430), (318, 92, 340), (404, 62, 230), (496, 62, 230), (582, 92, 340), (668, 150, 430)]:
        body += f'<line x1="{x}" y1="{top}" x2="{x}" y2="{y-26}" stroke="url(#gold)" stroke-width="2"/>'
        yy, k = top + 18, 0
        while yy < y - 50:
            if k % 2 == 0:
                body += f'<path d="M{x-8} {yy} L{x+8} {yy} L{x} {yy+13}Z" fill="#fbf4e3" stroke="url(#gold)" stroke-width="2"/>'
            else:
                body += f'<path d="M{x} {yy-2} L{x+5} {yy+6} L{x} {yy+14} L{x-5} {yy+6}Z" fill="url(#gold)"/>'
            yy += 30; k += 1
        body += medallion(x, y)

    # couple on the loveseat
    body += f'<g transform="translate(450 1300) scale(1.02)">{seated_couple(defs)}</g>'

    # peony band
    random.seed(21)
    band = ""
    for x, y, L, a in [(0, 1480, 150, -40), (60, 1450, 120, -70), (190, 1490, 100, -100), (300, 1500, 90, -60), (420, 1510, 90, -95), (560, 1500, 90, -80),
                       (680, 1480, 110, -110), (800, 1460, 130, -130), (900, 1480, 150, -150), (120, 1520, 120, -160), (760, 1520, 120, -20)]:
        band += leaf(x, y, L, a, "#5c8a68", "#a6c79f", .3, True, defs, curve=.2)
    for x, y in [(150, 1480), (330, 1500), (590, 1500), (760, 1480)]:
        for i in range(5):
            band += small_flower(x + random.randint(-40, 40), y + random.randint(-40, 30), 8, "#f6d9c4", "#e2a86a")
    for cx, cy, r, lt, dk in [(70, 1560, 120, "#f9e7d6", "#e7b98f"), (250, 1580, 110, "#fbd2dc", "#e27c99"), (450, 1590, 125, "#f8e4d2", "#e0b083"),
                              (650, 1575, 110, "#fbd2dc", "#e27c99"), (840, 1555, 120, "#f9e7d6", "#e7b98f"), (160, 1500, 70, "#fbd2dc", "#e990a8"),
                              (330, 1525, 60, "#f6c2cf", "#d9607f"), (580, 1525, 60, "#fbd2dc", "#e990a8"), (745, 1500, 70, "#f6c2cf", "#d9607f"), (0, 1450, 80, "#fbd2dc", "#e27c99"), (900, 1440, 80, "#fbd2dc", "#e27c99")]:
        band += peony(cx, cy, r, lt, dk, "#e9c46a", random.randint(-20, 20), defs)
    body += band
    save(f"{OUT}/neelam/panel.svg", "".join(defs), body)

# =====================================================================
# GULMAHAL: carved blush arch, toran of leaves & bells, dove, palace with standing couple, lotuses
# =====================================================================
def gulmahal():
    random.seed(5)
    defs = [GOLD_GRAD, PAPER,
            '<linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#eef0ea"/><stop offset="1" stop-color="#e6e9e1"/></linearGradient>',
            '<linearGradient id="pinkstone" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#eab3ae"/><stop offset=".5" stop-color="#e2a29e"/><stop offset="1" stop-color="#d48f8c"/></linearGradient>',
            '<linearGradient id="ivory" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4efe2"/><stop offset="1" stop-color="#ddd3bb"/></linearGradient>',
            '<linearGradient id="domeg" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#d9d1b9"/><stop offset=".4" stop-color="#f3eee0"/><stop offset="1" stop-color="#cbc1a5"/></linearGradient>',
            '<linearGradient id="lotus" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#f7c2d0"/><stop offset="1" stop-color="#d8476f"/></linearGradient>']
    body = '<rect width="900" height="1600" fill="url(#sky)"/><rect width="900" height="1600" fill="#9aa08a" filter="url(#paper)"/>'
    body += '<g filter="url(#wash)" opacity=".35"><ellipse cx="450" cy="700" rx="380" ry="260" fill="#ffffff"/><ellipse cx="300" cy="1000" rx="300" ry="160" fill="#dfe6da"/></g>'

    # carved pink arch frame (top portion), opening = cusped arch
    opening_rev = cusped_arch(118, 782, 470, 70, 900, 3, .7)
    body += f'<path d="M0 0 H900 V900 H0Z {opening_rev}Z" fill="url(#pinkstone)" fill-rule="evenodd"/>'
    body += f'<path d="M0 0 H900 V900 H0Z {opening_rev}Z" fill="#a85d5d" fill-rule="evenodd" filter="url(#paper)" opacity=".6"/>'
    # carving: relief edge + rosettes + panel lines
    inner_edge = cusped_arch(100, 800, 470, 50, 900, 3, .7)
    body += f'<path d="{inner_edge}" fill="none" stroke="#f3c7c2" stroke-width="5"/><path d="{inner_edge}" fill="none" stroke="#c07c7a" stroke-width="2" transform="translate(3 3)"/>'
    body += f'<path d="{opening_rev}" fill="none" stroke="#b9706f" stroke-width="4"/>'
    for cx, cy in [(70, 70), (830, 70)]:
        for k, rr in enumerate([52, 38, 22]):
            body += "".join(f'<path d="{petal_path(rr, .45, False)}" fill="{["#eeb9b4", "#e7aaa5", "#f2c4bf"][k]}" stroke="#c47f7c" stroke-width="1.4" transform="translate({cx} {cy}) rotate({i*360/(12-k*2) + k*10})"/>' for i in range(12 - k * 2))
        body += f'<circle cx="{cx}" cy="{cy}" r="9" fill="#d99592" stroke="#b9706f"/>'
    for x in (34, 866):
        body += f'<rect x="{x-14}" y="170" width="28" height="700" rx="6" fill="none" stroke="#c47f7c" stroke-width="2"/>'
        body += "".join(f'<path d="M{x} {y} l9 14 l-9 14 l-9 -14Z" fill="#f0bfba" stroke="#c47f7c"/>' for y in range(200, 840, 60))
    body += '<rect x="0" y="880" width="118" height="26" fill="#d99592"/><rect x="782" y="880" width="118" height="26" fill="#d99592"/>'

    # toran: hanging leaf garlands + brass diyas
    def garland(x0, y0, length, flip):
        s = f'<path d="M{x0} {y0} q{8*flip} {length*.5} 0 {length}" stroke="#7a6a3e" stroke-width="1.5" fill="none"/>'
        for i in range(int(length / 34)):
            yy = y0 + 12 + i * 34
            s += leaf(x0, yy, 62 - i * 3, 60 + 40 * flip, "#2f6b3f", "#6fa56b", .42, True, defs, curve=.3)
            s += leaf(x0, yy + 12, 56 - i * 3, 120 - 40 * flip, "#3b7a48", "#86b97c", .42, True, defs, curve=-.3)
        cy = y0 + length + 18
        s += f'<line x1="{x0}" y1="{y0+length}" x2="{x0}" y2="{cy}" stroke="#7a6a3e"/>'
        s += f'<path d="M{x0-16} {cy} Q{x0} {cy+16} {x0+16} {cy}Z" fill="url(#gold)"/><path d="M{x0} {cy-1} C{x0-4} {cy-6} {x0-1} {cy-11} {x0} {cy-13} C{x0+1} {cy-11} {x0+4} {cy-6} {x0} {cy-1}Z" fill="#ee8a2e"/>'
        s += f'<path d="M{x0-6} {cy+12} L{x0} {cy+26} L{x0+6} {cy+12}" fill="url(#gold)"/>'
        return s
    # leafy bunch at the arch shoulders
    for side in (1, -1):
        bx = 450 - side * 300
        for i in range(9):
            body += leaf(bx + side * random.randint(-20, 30), 150 + random.randint(-20, 40), random.randint(80, 120), 90 + side * random.randint(10, 70), "#2f6b3f", "#79ad72", .26, True, defs)
        for x0, L in [(bx - side * 40, 120), (bx, 175), (bx + side * 45, 95), (bx + side * 90, 140)]:
            body += garland(x0, 175, L, side)
    # dove
    body += '<g transform="translate(720 600) rotate(-12)"><path d="M0 0 Q20 -10 40 -2 Q60 -2 70 8 Q50 10 40 14 Q20 24 0 0Z" fill="#fbfbf8" stroke="#c9c9c0"/>'
    body += '<path d="M20 -2 Q10 -40 40 -56 Q36 -26 44 -4Z" fill="#ffffff" stroke="#c9c9c0"/><path d="M28 0 Q40 -30 70 -36 Q58 -12 46 4Z" fill="#f3f3ee" stroke="#c9c9c0"/>'
    body += '<circle cx="64" cy="6" r="1.6" fill="#333"/><path d="M70 7 L78 9 L70 11Z" fill="#e0a050"/></g>'

    # ---- palace ----
    def chhatri(cx, base, wd, ht, detail=True):
        s = ""
        s += f'<path d="M{cx-wd/2} {base-8} C{cx-wd/2} {base-ht*.62} {cx-wd*.2} {base-ht*.9} {cx} {base-ht} C{cx+wd*.2} {base-ht*.9} {cx+wd/2} {base-ht*.62} {cx+wd/2} {base-8}Z" fill="url(#domeg)" stroke="#a99d7e" stroke-width="1.5"/>'
        for k in range(-4, 5):
            s += f'<path d="M{cx+k*wd*.1} {base-8} Q{cx+k*wd*.07} {base-ht*.6} {cx} {base-ht}" fill="none" stroke="#b5aa8b" stroke-width=".9"/>'
        s += f'<rect x="{cx-wd*.56}" y="{base-12}" width="{wd*1.12}" height="14" fill="url(#ivory)" stroke="#a99d7e"/>'
        s += f'<path d="M{cx} {base-ht} L{cx} {base-ht-30}" stroke="url(#gold)" stroke-width="4"/><circle cx="{cx}" cy="{base-ht-14}" r="6" fill="url(#gold)"/><circle cx="{cx}" cy="{base-ht-32}" r="4" fill="url(#gold)"/>'
        if detail:
            s += "".join(f'<path d="M{cx+k*wd*.13-6} {base-12} l6 -10 l6 10Z" fill="#e6dfcc" stroke="#a99d7e" stroke-width=".8"/>' for k in range(-4, 5))
        return s
    def colonnade(x0, x1, top, bottom, n):
        s = f'<rect x="{x0}" y="{top}" width="{x1-x0}" height="{bottom-top}" fill="url(#ivory)" stroke="#a99d7e" stroke-width="1.5"/>'
        s += f'<rect x="{x0-6}" y="{top-4}" width="{x1-x0+12}" height="12" fill="#efe9da" stroke="#a99d7e"/>'
        w = (x1 - x0) / n
        for i in range(n):
            ax = x0 + i * w + w * .18; aw = w * .64
            s += f'<path d="M{ax} {bottom} L{ax} {top+60} Q{ax} {top+28} {ax+aw/2} {top+22} Q{ax+aw} {top+28} {ax+aw} {top+60} L{ax+aw} {bottom}Z" fill="#cfc4a6" stroke="#a99d7e"/>'
            s += f'<path d="M{ax+6} {bottom} L{ax+6} {top+64} Q{ax+6} {top+38} {ax+aw/2} {top+32} Q{ax+aw-6} {top+38} {ax+aw-6} {top+64} L{ax+aw-6} {bottom}Z" fill="#bdb193" opacity=".6"/>'
        s += f'<rect x="{x0-4}" y="{top+90}" width="{x1-x0+8}" height="8" fill="#efe9da" stroke="#a99d7e"/>'
        return s
    p = ""
    for cx in (130, 770):
        p += colonnade(cx - 135, cx + 135, 1230, 1600, 3) + chhatri(cx, 1230, 250, 190)
    # central gateway
    p += '<rect x="290" y="1230" width="320" height="370" fill="url(#ivory)" stroke="#a99d7e" stroke-width="1.5"/>'
    p += chhatri(450, 1230, 200, 120) + "".join(chhatri(x, 1222, 46, 44, False) for x in (305, 595))
    gate = cusped_arch(340, 560, 1340, 1262, 1600, 3, .7)
    p += f'<path d="{cusped_arch(326, 574, 1336, 1246, 1600, 3, .7)}" fill="#e3c9a1" stroke="#a99d7e" stroke-width="2"/><path d="{gate}" fill="#fff6e8" stroke="#c98680" stroke-width="2"/>'
    p += '<g filter="url(#wash)" opacity=".5"><ellipse cx="450" cy="1480" rx="90" ry="120" fill="#ffffff"/></g>'
    for x in (300, 600):
        p += f'<rect x="{x-12}" y="1260" width="24" height="340" fill="#e7dfca" stroke="#a99d7e"/><path d="M{x-12} 1300 H{x+12} M{x-12} 1560 H{x+12}" stroke="#a99d7e"/>'
    # floral garland on the gateway
    random.seed(9)
    for i in range(16):
        t = i / 15
        x, y = bez((330, 1335), (360, 1250), (540, 1250), (570, 1335), t)
        p += rose(x, y + 6, 11, "#fbe0e6", "#e38aa2", defs) if i % 3 else small_flower(x, y + 6, 10, "#ffffff", "#e9c46a")
    # couple inside the gateway
    p += f'<g transform="translate(450 1588) scale(.98)">{standing_couple(defs)}</g>'
    # bird on the gateway
    p += '<g transform="translate(372 1222)"><path d="M0 0 Q14 -16 30 -8 Q40 -2 44 6 Q24 10 8 8Z" fill="#3c78b6"/><path d="M8 -4 Q20 -24 38 -20 Q28 -6 24 2Z" fill="#2e5f97"/><path d="M30 -8 L44 -12 L34 -2Z" fill="#e2a33a"/><circle cx="31" cy="-6" r="1.4" fill="#111"/><path d="M0 0 L-20 6 L-4 8Z" fill="#2e5f97"/><path d="M14 8 Q20 6 26 12" stroke="#e2a33a" stroke-width="3" fill="none"/></g>'
    body += p

    # ---- garden foreground: palms, banana leaves, lotuses ----
    def palm(x, y, s_, ang):
        out = f'<g transform="translate({x} {y}) rotate({ang}) scale({s_})"><path d="M0 0 Q60 -20 130 -10" fill="none" stroke="#3f6e45" stroke-width="3"/>'
        for i in range(18):
            t = (i + 1) / 19; px, py = 130 * t, -20 * t * (1 - t) * 4 * .5
            out += f'<path d="M{f(px)} {f(py)} q{f(10 - t*4)} {f(-34 + t*12)} {f(26 - t*10)} {f(-46 + t*18)}" stroke="#4f8a55" stroke-width="3" fill="none" stroke-linecap="round"/>'
            out += f'<path d="M{f(px)} {f(py)} q{f(10 - t*4)} {f(30 - t*10)} {f(26 - t*10)} {f(42 - t*16)}" stroke="#6ea66a" stroke-width="3" fill="none" stroke-linecap="round"/>'
        return out + "</g>"
    g = ""
    g += palm(0, 1140, 1.3, -30) + palm(-10, 1260, 1.2, -5) + palm(900, 1150, 1.3, 210) + palm(910, 1270, 1.2, 185)
    for x, y, L, a in [(40, 1600, 260, -75), (140, 1600, 230, -100), (860, 1600, 260, -105), (760, 1600, 230, -80), (250, 1600, 170, -60), (650, 1600, 170, -120)]:
        g += leaf(x, y, L, a, "#2f6b3f", "#8fc07f", .22, True, defs)
    def lotus(x, y, s_, open_=True):
        out = f'<g transform="translate({x} {y}) scale({s_})">'
        if open_:
            for a in (-75, -50, -25, 0, 25, 50, 75):
                out += f'<path d="M0 0 C16 -14 14 -44 0 -60 C-14 -44 -16 -14 0 0Z" fill="url(#lotus)" stroke="#c43b62" stroke-width=".8" transform="rotate({a})"/>'
            for a in (-30, 0, 30):
                out += f'<path d="M0 0 C11 -12 10 -36 0 -48 C-10 -36 -11 -12 0 0Z" fill="#f7a7bd" stroke="#c43b62" stroke-width=".8" transform="rotate({a})"/>'
            out += '<ellipse cx="0" cy="-6" rx="10" ry="5" fill="#f2c84b"/>'
        else:
            out += '<path d="M0 0 C14 -16 12 -40 0 -56 C-12 -40 -14 -16 0 0Z" fill="url(#lotus)" stroke="#c43b62"/><path d="M0 0 C8 -14 6 -34 0 -46" fill="none" stroke="#f7c2d0"/>'
        return out + "</g>"
    for (x0, y0), (x1, y1), s_, o in [((80, 1600), (60, 1390), 1.05, True), ((830, 1600), (850, 1360), 1.1, True), ((210, 1600), (200, 1470), .8, True),
                                     ((700, 1600), (712, 1460), .8, True), ((20, 1600), (20, 1300), .7, False), ((880, 1600), (870, 1250), .7, False),
                                     ((270, 1600), (262, 1520), .6, False), ((640, 1600), (650, 1510), .6, False)]:
        g += f'<path d="M{x0} {y0} Q{(x0+x1)/2+20} {(y0+y1)/2} {x1} {y1}" stroke="#4f7d48" stroke-width="5" fill="none"/>' + lotus(x1, y1, s_, o)
    # tall lotus on the right like a flowering stem
    g += '<path d="M900 1050 Q820 1000 800 940" stroke="#4f7d48" stroke-width="4" fill="none"/>' + lotus(800, 945, .9, True).replace("scale(.9)", "scale(.9) rotate(-20)")
    g += '<path d="M900 980 Q860 930 820 880" stroke="#4f7d48" stroke-width="3" fill="none"/>' + lotus(822, 885, .6, False).replace("scale(.6)", "scale(.6) rotate(-35)")
    for x, y in [(330, 1580), (380, 1590), (520, 1590), (570, 1580), (300, 1540), (600, 1545)]:
        g += rose(x, y, 16, "#fbe0e6", "#e38aa2", defs)
    body += g
    save(f"{OUT}/gulmahal/panel.svg", "".join(defs), body)

# =====================================================================
# MAHARANI: maroon & gold damask, ivory arch edged with a marigold-rose garland,
#           twinkling fairy lights across the top, glowing diyas along the bottom
# =====================================================================
def arc_points(a, b, r, step):
    """Points along the SVG arc a->b (radius r, small arc, sweep=1)."""
    dx, dy = b[0] - a[0], b[1] - a[1]; d = math.hypot(dx, dy)
    h = math.sqrt(max(r * r - d * d / 4, 0))
    cx, cy = (a[0] + b[0]) / 2 - dy / d * h, (a[1] + b[1]) / 2 + dx / d * h
    t0, t1 = math.atan2(a[1] - cy, a[0] - cx), math.atan2(b[1] - cy, b[0] - cx)
    if t1 < t0: t1 += 2 * math.pi
    n = max(2, int(r * (t1 - t0) / step))
    return [(cx + r * math.cos(t0 + (t1 - t0) * i / n), cy + r * math.sin(t0 + (t1 - t0) * i / n)) for i in range(n)]

def marigold_full(cx, cy, r):
    s = f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r)}" fill="#e8790f"/>'
    for ring, (rr, k, col) in enumerate([(r * .82, 12, "#f29a1d"), (r * .58, 9, "#f8b630"), (r * .32, 6, "#fcd05a")]):
        for i in range(k):
            a = 360 * i / k + ring * 13
            s += f'<ellipse cx="{f(cx)}" cy="{f(cy - rr*.55)}" rx="{f(r*.2)}" ry="{f(rr*.5)}" fill="{col}" transform="rotate({f(a)} {f(cx)} {f(cy)})"/>'
    return s + f'<circle cx="{f(cx)}" cy="{f(cy)}" r="{f(r*.16)}" fill="#c9600a"/>'

def marigold(cx, cy, r):
    return f'<use href="#mg" transform="translate({f(cx)} {f(cy)}) scale({f(r/15)})"/>'

def red_rose(cx, cy, r):
    return f'<use href="#rs" transform="translate({f(cx)} {f(cy)}) scale({f(r/12)})"/>'

def maharani():
    random.seed(17)
    defs = [GOLD_GRAD, PAPER,
            '<radialGradient id="maroon" cx=".5" cy=".42" r=".75"><stop offset="0" stop-color="#7a2b3a"/><stop offset="1" stop-color="#3f111c"/></radialGradient>',
            '<radialGradient id="glow"><stop offset="0" stop-color="#fff6c8" stop-opacity=".95"/><stop offset=".25" stop-color="#ffd970" stop-opacity=".55"/><stop offset="1" stop-color="#ffb52e" stop-opacity="0"/></radialGradient>',
            f'<g id="mg">{marigold_full(0, 0, 15)}</g>',
            '<radialGradient id="flameglow"><stop offset="0" stop-color="#ffe7a0" stop-opacity=".9"/><stop offset="1" stop-color="#ff9a1f" stop-opacity="0"/></radialGradient>']
    # gold damask tile
    dm = '<g fill="none" stroke="#d6ad5a" stroke-width="1.4" opacity=".22">'
    dm += '<path d="M60 14 C78 34 78 58 60 74 C42 58 42 34 60 14Z M60 74 C84 66 100 82 96 104 C80 96 66 90 60 74Z M60 74 C36 66 20 82 24 104 C40 96 54 90 60 74Z"/>'
    dm += '<circle cx="60" cy="44" r="5"/><path d="M0 0 l8 8 -8 8 -8 -8Z M120 0 l8 8 -8 8 -8 -8Z M0 120 l8 -8 8 8 -8 8Z M120 120 l8 -8 8 8 -8 8Z"/></g>'
    defs.append(f'<pattern id="damask" width="120" height="120" patternUnits="userSpaceOnUse">{dm}</pattern>')
    rs_defs = []
    defs.append('<g id="rs">' + rose(0, 0, 12, "#e2475f", "#8e0f2c", rs_defs) + '</g>')
    defs.extend(rs_defs)
    body = '<rect width="900" height="1600" fill="url(#maroon)"/><rect width="900" height="1600" fill="url(#damask)"/>'

    x0, x1, spring, peak = 96, 804, 600, 220
    arch = cusped_arch(x0, x1, spring, peak, 1640, 4, .62, step=10)
    inner = cusped_arch(x0 + 16, x1 - 16, spring + 14, peak + 20, 1640, 4, .62, step=10)
    defs.append(f'<clipPath id="mpanel"><path d="{arch}"/></clipPath>')
    body += f'<path d="{arch}" fill="#fbf3e3"/><g clip-path="url(#mpanel)"><rect width="900" height="1600" fill="#c8b48a" filter="url(#paper)"/>'
    # faint mandala watermark behind the text
    mand = ""
    for k, (rr, n, op) in enumerate([(250, 24, .07), (190, 18, .08), (130, 14, .09), (70, 10, .1)]):
        mand += "".join(f'<path d="{petal_path(rr * .45, .45, False)}" fill="none" stroke="#b8862f" stroke-width="2" opacity="{op*1.6}" transform="translate(450 {f(860)}) rotate({f(360*i/n)}) translate(0 {f(-rr*.55)})"/>' for i in range(n))
        mand += f'<circle cx="450" cy="860" r="{rr}" fill="none" stroke="#b8862f" stroke-width="1.5" opacity="{op}"/>'
    body += mand
    body += '<g filter="url(#wash)" opacity=".35"><ellipse cx="450" cy="900" rx="320" ry="380" fill="#f6dcc0"/></g></g>'
    body += f'<path d="{arch}" fill="none" stroke="url(#gold)" stroke-width="10"/><path d="{inner}" fill="none" stroke="url(#gold)" stroke-width="2.5"/>'

    # ---- flower garland border following the arch outline ----
    cx_ = (x0 + x1) / 2; wd = x1 - x0
    L = [bez((x0 + 10, spring), (x0 + 10, spring - (spring - peak) * .65), (cx_ - wd * .14, peak + 20), (cx_, peak), i / 4) for i in range(5)]
    R = [(2 * cx_ - x, y) for x, y in reversed(L)]
    pts = [(x0, y) for y in range(1600, spring + 18, -30)]
    for seq in (L, R):
        for a, b in zip(seq, seq[1:]):
            pts += arc_points(a, b, math.dist(a, b) * .62, 30)
    pts += [(x1, y) for y in range(spring + 30, 1600, 30)]
    garland = ""
    for i, (px, py) in enumerate(pts):
        ang = random.uniform(0, 360)
        garland += f'<path d="M0 0 Q15 -10 30 0 Q15 10 0 0Z" fill="{"#4d7a43" if i % 2 else "#78a465"}" transform="translate({f(px)} {f(py)}) rotate({f(ang)})"/>'
    for i, (px, py) in enumerate(pts):
        kind = i % 4
        if kind in (0, 2):
            garland += marigold(px, py, 15 if kind == 0 else 13)
        elif kind == 1:
            garland += red_rose(px, py, 12)
        else:
            garland += small_flower(px, py, 8, "#fffaf0", "#f2c75c", 5)
    body += garland

    # ---- fairy lights: three swags across the top, bulbs twinkle (CSS in the SVG) ----
    lights_wire, lights_bulbs = "", ""
    def swag(xa, ya, xb, yb, sag, n, cls_off):
        nonlocal lights_wire, lights_bulbs
        mx, my = (xa + xb) / 2, max(ya, yb) + sag
        lights_wire += f'<path d="M{xa} {ya} Q{mx} {my * 2 - (ya + yb) / 2} {xb} {yb}" fill="none" stroke="#2a1410" stroke-width="2"/>'
        for i in range(1, n):
            t = i / n
            bx = (1 - t) ** 2 * xa + 2 * (1 - t) * t * mx + t * t * xb
            by = (1 - t) ** 2 * ya + 2 * (1 - t) * t * (my * 2 - (ya + yb) / 2) + t * t * yb
            cls = "tw a" if (i + cls_off) % 2 else "tw b"
            lights_bulbs += f'<g class="{cls}"><circle cx="{f(bx)}" cy="{f(by+8)}" r="22" fill="url(#glow)"/></g>'
            lights_bulbs += f'<rect x="{f(bx-3)}" y="{f(by-2)}" width="6" height="6" fill="#3a2418"/><ellipse cx="{f(bx)}" cy="{f(by+8)}" rx="5" ry="7" fill="#fff1b8"/>'
    swag(-10, 20, 300, 40, 70, 9, 0); swag(300, 40, 600, 40, 80, 9, 1); swag(600, 40, 910, 20, 70, 9, 0)
    swag(-10, 150, 150, 330, 25, 5, 1); swag(910, 150, 750, 330, 25, 5, 0)
    body += lights_wire + lights_bulbs

    # ---- hanging marigold strings inside the arch top (toran) ----
    for x, top, n in [(300, 330, 5), (370, 270, 7), (450, 245, 8), (530, 270, 7), (600, 330, 5)]:
        body += f'<line x1="{x}" y1="{top}" x2="{x}" y2="{top + n*24}" stroke="#7a5a2a" stroke-width="1.2"/>'
        for k in range(n):
            body += marigold(x, top + 10 + k * 24, 10.5) if k % 3 != 2 else red_rose(x, top + 10 + k * 24, 9)
        body += f'<path d="M{x-5} {top + n*24 + 4} L{x} {top + n*24 + 20} L{x+5} {top + n*24 + 4}Z" fill="url(#gold)"/>'

    # ---- bottom: flower mound + glowing diyas ----
    band = ""
    for x, y, Ln, a in [(0, 1500, 150, -40), (120, 1480, 120, -80), (250, 1500, 110, -60), (650, 1500, 110, -120), (780, 1480, 120, -100), (900, 1500, 150, -140)]:
        band += leaf(x, y, Ln, a, "#3f6b3a", "#86ad6e", .3, True, defs)
    for cx, cy, r in [(40, 1560, 60), (150, 1585, 52), (750, 1585, 52), (860, 1560, 60), (95, 1500, 40), (805, 1500, 40)]:
        band += peony(cx, cy, r, "#f7c6cf", "#b8284c", "#f2c75c", random.randint(-20, 20), defs)
    for i in range(48):
        x = random.uniform(-10, 910); y = 1600 - abs(random.gauss(0, 40)) - (30 if 180 < x < 720 else 60)
        band += marigold(x, y, random.uniform(12, 18)) if i % 3 else red_rose(x, y, 12)
    for dx in (230, 340, 450, 560, 670):
        y = 1500
        band += f'<g class="fl"><circle cx="{dx}" cy="{y-26}" r="46" fill="url(#flameglow)"/></g>'
        band += f'<path d="M{dx-34} {y} Q{dx} {y+34} {dx+34} {y}Z" fill="url(#gold)"/><path d="M{dx-34} {y} Q{dx} {y+10} {dx+34} {y}" fill="#8a5a1a"/>'
        band += f'<path d="M{dx-12} {y+20} L{dx+12} {y+20} L{dx+18} {y+30} L{dx-18} {y+30}Z" fill="#a87a28"/>'
        band += f'<g class="fl"><path d="M{dx} {y-2} C{dx-10} {y-14} {dx-4} {y-30} {dx} {y-38} C{dx+4} {y-30} {dx+10} {y-14} {dx} {y-2}Z" fill="#ff9a1f"/><path d="M{dx} {y-4} C{dx-4} {y-12} {dx-1} {y-22} {dx} {y-26} C{dx+1} {y-22} {dx+4} {y-12} {dx} {y-4}Z" fill="#ffe27a"/></g>'
    body += band
    style = ("@keyframes tw{0%,100%{opacity:1}50%{opacity:.25}}@keyframes fl{0%,100%{opacity:1}50%{opacity:.8}}"
             ".tw.a{animation:tw 2.4s ease-in-out infinite}.tw.b{animation:tw 2.4s ease-in-out 1.2s infinite}.fl{animation:fl 1.1s ease-in-out infinite}"
             "@media (prefers-reduced-motion:reduce){.tw,.fl{animation:none}}")
    save(f"{OUT}/maharani/panel.svg", "".join(defs), body, style)

neelam()
gulmahal()
maharani()
print("ok")

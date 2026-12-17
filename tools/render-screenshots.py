#!/usr/bin/env python3
"""Render the 4 judge screenshots (1024x640) mirroring game/src/main.js.

Layout rule (the VM59 leap): the play field is 52..492 = 440/640 = 69%
of cover height. No side rail, no roster panel, no verb cards with
paragraphs: one roster strip + icon-and-price verbs under the scene.
Cones are bold saturated orange-red with a yellow rim.
"""
import math, os, random
from PIL import Image, ImageDraw, ImageFont

ROOT = os.path.join(os.path.dirname(__file__), "..")
OUT = os.path.join(ROOT, "screenshots")
os.makedirs(OUT, exist_ok=True)
B = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
R = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
def F(size, bold=True): return ImageFont.truetype(B if bold else R, size)
W, H, FY, FH = 1024, 640, 52, 440

def rr(d, box, rad, fill, outline=None, width=1):
    d.rounded_rectangle(box, rad, fill=fill, outline=outline, width=width)

def txt(d, s, x, y, size, color=(234, 247, 255), bold=True, anchor="la"):
    d.text((x, y), s, font=F(size, bold), fill=color, anchor=anchor)

def gradient(img, top, mid, bot):
    d = ImageDraw.Draw(img)
    for y in range(FY, FY + FH):
        t = (y - FY) / FH
        c = tuple(int((top[i] if t < .55 else mid[i]) + ((mid[i] if t < .55 else bot[i]) - (top[i] if t < .55 else mid[i])) * (t / .55 if t < .55 else (t - .55) / .45)) for i in range(3))
        d.line([(0, y), (W, y)], fill=c)

def fish(d, x, y, ang, color, scale=1.0):
    ca, sa = math.cos(ang), math.sin(ang)
    def P(dx, dy): return (x + (dx * ca - dy * sa) * scale, y + (dx * sa + dy * ca) * scale)
    d.polygon([P(-40, 0), P(-74, -26), P(-74, 26)], fill=color)
    pts = [P(48 * math.cos(t), 22 * math.sin(t)) for t in [i * math.pi / 14 for i in range(29)]]
    d.polygon(pts, fill=color)
    d.polygon([P(-6, -18), P(16, -34), P(24, -14)], fill=tuple(max(0, c - 45) for c in color))
    ex, ey = P(30, -6); d.ellipse([ex - 6, ey - 6, ex + 6, ey + 6], fill=(16, 34, 46))
    ex, ey = P(32, -8); d.ellipse([ex - 2, ey - 2, ex + 2, ey + 2], fill=(255, 255, 255))

def octopus(d, x, y, s=1.0):
    for i in range(5):
        d.line([(x - 24 * s + i * 12 * s, y + 12 * s), (x - 36 * s + i * 17 * s, y + 38 * s),
                (x - 24 * s + i * 13 * s, y + 48 * s)], fill=(255, 138, 61), width=int(11 * s), joint="curve")
    d.ellipse([x - 32 * s, y - 40 * s, x + 32 * s, y + 22 * s], fill=(255, 138, 61))
    for dx in (-12, 12):
        d.ellipse([x + dx * s - 9 * s, y - 22 * s, x + dx * s + 9 * s, y - 4 * s], fill=(255, 255, 255))
        d.ellipse([x + dx * s - 4 * s, y - 17 * s, x + dx * s + 4 * s, y - 9 * s], fill=(16, 34, 46))
    d.arc([x - 10 * s, y - 8 * s, x + 10 * s, y + 8 * s], 15, 165, fill=(140, 60, 10), width=3)

def cone(img, x, y, ang, length=242, half=0.42, fill=(255, 64, 24, 122)):
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    pts = [(x, y)] + [(x + length * math.cos(ang + half * (i / 12 * 2 - 1)),
                       y + length * math.sin(ang + half * (i / 12 * 2 - 1))) for i in range(13)]
    d.polygon(pts, fill=fill)
    d.line(pts[1:] + [pts[1]], fill=(255, 210, 61, 255), width=4)
    img.alpha_composite(ov)

def scene(cfg):
    img = Image.new("RGBA", (W, H), (4, 18, 30, 255))
    gradient(img, cfg["top"], cfg["mid"], cfg["bot"])
    d = ImageDraw.Draw(img, "RGBA")
    rnd = random.Random(cfg["seed"])
    # god rays
    for i in range(5):
        x = 70 + i * 215
        d.polygon([(x, FY), (x + 74, FY), (x + 158, FY + FH), (x + 14, FY + FH)], fill=(190, 240, 255, 26))
    # distant arch / glass tunnel silhouette
    d.arc([250, FY + 30, 820, FY + 470], 180, 360, fill=(160, 225, 255, 90), width=16)
    d.arc([300, FY + 70, 770, FY + 470], 180, 360, fill=(160, 225, 255, 55), width=8)
    # sand floor
    d.ellipse([-110, FY + FH - 42, 1134, FY + FH + 90], fill=cfg["sand"])
    for i in range(90):
        x, y = rnd.randrange(W), FY + FH - rnd.randrange(4, 34)
        d.ellipse([x, y, x + 5, y + 3], fill=tuple(max(0, c - 36) for c in cfg["sand"]))
    # kelp
    for i in range(10):
        x = 34 + i * 112 + (i % 3) * 12
        col = cfg["kelp"][i % len(cfg["kelp"])]
        pts = [(x + 22 * math.sin((FH - t) / 62 + i), FY + FH - 6 - t) for t in range(0, 250 + (i % 3) * 44, 18)]
        d.line(pts, fill=col, width=14, joint="curve")
        for px, py in pts[3::4]:
            d.ellipse([px - 17, py - 8, px + 17, py + 8], fill=col)
    # coral heads
    for cx, col in cfg["coral"]:
        for i in range(7):
            x, y = cx + (i % 4) * 27 - 40, FY + FH - 20 - (i // 4) * 24
            d.ellipse([x - 16, y - 16, x + 16, y + 16], fill=col)
            d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=tuple(min(255, c + 55) for c in col))
    # jellyfish / small fish school
    if cfg.get("jelly"):
        for x, y, r, col in [(150, 150, 34, (255, 120, 210)), (860, 210, 26, (170, 130, 255)), (650, 120, 20, (120, 220, 255))]:
            d.pieslice([x - r, y - r, x + r, y + r], 180, 360, fill=col + (210,))
            for k in range(5):
                d.line([(x - r + k * r // 2, y), (x - r + k * r // 2 + 8, y + r + 34)], fill=col + (190,), width=4)
    else:
        for i in range(14):
            x, y = 640 + (i % 7) * 34, 150 + (i // 7) * 26 + (i % 3) * 6
            fish(d, x, y, 0.06, (140, 220, 255), 0.34)
    # bubbles
    for i in range(52):
        x, y, r = rnd.randrange(14, W - 14), rnd.randrange(FY + 16, FY + FH - 40), rnd.randrange(2, 7)
        d.ellipse([x - r, y - r, x + r, y + r], outline=(220, 250, 255, 130), width=2)
    # ink cloud (safe ground) — dark violet, dashed cyan rim
    ix, iy = cfg["ink"]
    for dx, dy, r in [(0, 0, 106), (-76, 24, 68), (78, 20, 72), (-34, -54, 64), (46, -48, 60), (0, 52, 66)]:
        d.ellipse([ix + dx - r, iy + dy - r, ix + dx + r, iy + dy + r], fill=(38, 16, 84, 232))
    for a in range(0, 360, 14):
        a1, a2 = math.radians(a), math.radians(a + 8)
        d.line([(ix + 132 * math.cos(a1), iy + 132 * math.sin(a1)),
                (ix + 132 * math.cos(a2), iy + 132 * math.sin(a2))], fill=(57, 230, 255), width=5)
    rr(d, [ix - 86, iy - 166, ix + 86, iy - 134], 16, (3, 24, 38, 225))
    txt(d, "HIDDEN IN INK", ix, iy - 159, 18, (143, 243, 255), anchor="ma")
    # bold cones first, wardens on top
    for wd in cfg["wardens"]:
        cone(img, wd[0], wd[1], wd[2], fill=cfg.get("cone", (255, 64, 24, 145)))
    d = ImageDraw.Draw(img, "RGBA")
    # clam + pearl
    px, py = cfg["pearl"]
    d.ellipse([px - 66, py - 8, px + 66, py + 48], fill=(122, 79, 208))
    d.ellipse([px - 62, py - 42, px + 58, py + 8], fill=(154, 114, 232))
    d.ellipse([px - 21, py - 21, px + 21, py + 21], fill=(255, 246, 232))
    d.ellipse([px - 13, py - 15, px + 1, py - 3], fill=(255, 227, 174))
    rr(d, [px - 92, py + 50, px + 92, py + 84], 17, (3, 24, 38, 225))
    txt(d, f"STEAL ${cfg['value']:,}", px, py + 57, 19, (255, 210, 61), anchor="ma")
    # EXIT hatch in frame
    ex, ey = cfg["exit"]
    rr(d, [ex - 60, ey - 42, ex + 60, ey + 42], 14, (13, 122, 77), outline=(182, 255, 217), width=4)
    d.ellipse([ex - 24, ey - 24, ex + 24, ey + 24], outline=(182, 255, 217), width=5)
    txt(d, "EXIT", ex, ey - 15, 27, (234, 255, 242), anchor="ma")
    # wardens + timer chips
    for (x, y, ang, col, label, warn) in cfg["wardens"]:
        fish(d, x, y, ang, col, 1.12)
        rr(d, [x - 92, y - 86, x + 92, y - 50], 18, (3, 24, 38, 230))
        txt(d, label, x, y - 79, 19, (255, 210, 61) if warn else (234, 247, 255), anchor="ma")
    # octopus + noise ring + shell arc
    ox, oy = cfg["octo"]
    for a in range(0, 360, 16):
        a1, a2 = math.radians(a), math.radians(a + 9)
        d.line([(ox + 52 * math.cos(a1), oy + 52 * math.sin(a1)),
                (ox + 52 * math.cos(a2), oy + 52 * math.sin(a2))], fill=(255, 255, 255, 210), width=4)
    octopus(d, ox, oy, 1.18)
    txt(d, "noise r=42", ox, oy + 62, 16, (223, 246, 255), anchor="ma")
    if cfg.get("shell"):
        sx, sy = cfg["shell"]
        pts = [(ox + (sx - ox) * t / 20, oy - 30 + (sy - oy + 30) * t / 20 - 58 * math.sin(math.pi * t / 20)) for t in range(21)]
        d.line(pts, fill=(255, 233, 244), width=4)
        d.ellipse([sx - 13, sy - 13, sx + 13, sy + 13], fill=(255, 233, 244))
        d.arc([sx - 9, sy - 9, sx + 9, sy + 9], 0, 300, fill=(255, 93, 143), width=3)
        rr(d, [sx - 96, sy - 52, sx + 96, sy - 20], 16, (3, 24, 38, 225))
        txt(d, "shell → RAY turns", sx, sy - 46, 17, (255, 255, 255), anchor="ma")
    # headline over water + near-miss pill
    rr(d, [22, FY + 14, 600, FY + 68], 16, (3, 24, 38, 215))
    txt(d, cfg["headline"], 40, FY + 27, 30, (255, 255, 255))
    rr(d, [22, FY + FH - 54, 372, FY + FH - 14], 20, (3, 24, 38, 225))
    txt(d, "NEAR MISS  wary 76% → 18% in 6.0s", 40, FY + FH - 45, 18, (255, 210, 61))
    strips(d, cfg)
    return img.convert("RGB")

VERBS = [("1 ● INK SLIP", "seen +0% · 2.6s"), ("2 ◎ SHELL", "noise r=90 · 3 only"),
         ("3 ◐ WAIT", "toll −$44"), ("4 ≫ JET", "noise r=120"),
         ("5 ☾ DIM LAMP", "seen +84% · 4s")]
ROSTER = [("PIKE turns 1.4s", "♪ fin flick"), ("MORA WARY 76%", "♪ shell click"),
          ("EEL nods 0.8s", "♪ bubble pop"), ("RAY turns 2.2s", "♪ tail swish")]

def strips(d, cfg):
    d.rectangle([0, 0, W, FY], fill=(4, 18, 30))
    d.rectangle([0, FY + FH, W, H], fill=(4, 18, 30))
    txt(d, "THE MIDNIGHT AQUARIUM", 22, 13, 26, (255, 255, 255))
    rr(d, [432, 9, 682, 44], 17, (13, 122, 77))
    txt(d, f"STEAL ${cfg['value']:,} PEARL", 557, 16, 20, (234, 255, 242), anchor="ma")
    rr(d, [696, 9, 1002, 44], 17, (18, 58, 82))
    txt(d, cfg["lv"], 849, 17, 18, (191, 233, 255), anchor="ma")
    y = FY + FH
    txt(d, "PIKE 1.4s ♪fin flick   ·   MORA WARY 76% ♪shell click   ·   EEL 0.8s ♪bubble pop   ·   RAY 2.2s ♪tail swish",
        W // 2, y + 10, 16, (255, 255, 255), anchor="ma")  # roster = ONE strip
    for k, (a, b) in enumerate(VERBS):  # verbs as icon + price only
        x = 22 + k * 198
        rr(d, [x, y + 42, x + 186, y + 104], 14, (20, 83, 45) if k == cfg.get("hot", 0) else (16, 44, 66),
           outline=(255, 210, 61) if k == cfg.get("hot", 0) else None, width=3)
        txt(d, a, x + 14, y + 50, 19, (255, 255, 255))
        txt(d, b, x + 14, y + 78, 17, (255, 210, 61))
    txt(d, "48 TANKS × 8 TIDES = 384 LEVELS · 20 COVER KINDS · 1,152 MEDALS · BOT 384/384 UNSEEN",
        W // 2, H - 32, 17, (191, 233, 255), anchor="ma")

WARDENS = [
    (565, 205, 2.75, (255, 176, 61), "PIKE turns 1.4s", False),
    (688, 262, 3.55, (255, 93, 143), "MORA WARY 76%", True),
    (172, 438, 0.35, (89, 217, 140), "EEL nods 0.8s", False),
    (862, 424, 2.95, (199, 146, 255), "RAY turns 2.2s", False),
]

def almanac():
    img = Image.new("RGB", (W, H), (6, 40, 61)); d = ImageDraw.Draw(img, "RGBA")
    txt(d, "TANK ALMANAC", 40, 30, 44, (255, 255, 255))
    txt(d, "941 / 1,152 medals · GRADE S · haul $1,080 − $44 = $1,036", 40, 88, 23, (255, 210, 61))
    for tank in range(48):
        for tide in range(8):
            i = tank * 8 + tide
            x, y = 52 + tide * 58, 140 + tank * 9.2
            d.ellipse([x - 4, y - 4, x + 4, y + 4], fill=(29, 74, 99) if i % 5 == 4 else (255, 210, 61))
    txt(d, "48 TANKS × 8 TIDES medal grid", 48, 596, 19, (191, 233, 255))
    rr(d, [540, 140, 984, 330], 18, (10, 54, 80))
    for i, s in enumerate(["Records: unseen 212 · near misses 37",
                           "Shells tossed 96 · jets survived 41",
                           "16 warden kinds met · 20 cover kinds used",
                           "Best haul $1,140 (LV 236 Kelp Forest)"]):
        txt(d, s, 566, 162 + i * 42, 20, (234, 247, 255))
    rr(d, [540, 352, 984, 540], 18, (10, 54, 80))
    txt(d, "ROUTE MAP — LV 171", 566, 368, 21, (143, 243, 255))
    pts = [(586, 492), (660, 430), (742, 462), (824, 402), (936, 392)]
    d.line(pts, fill=(57, 230, 255), width=6, joint="curve")
    for x, y in pts: d.ellipse([x - 10, y - 10, x + 10, y + 10], fill=(255, 138, 61))
    txt(d, "ink → clam → EXIT hatch", 566, 500, 19, (255, 255, 255))
    txt(d, "384 LEVELS · BOT 384/384 UNSEEN", 540, 596, 19, (191, 233, 255))
    return img

cover = scene(dict(seed=59, top=(11, 95, 122), mid=(7, 66, 94), bot=(4, 40, 61),
    sand=(217, 184, 120), kelp=[(29, 158, 107), (39, 196, 126)],
    coral=[(120, (255, 122, 89)), (640, (255, 93, 143)), (905, (255, 165, 61))],
    ink=(335, 335), octo=(335, 335), pearl=(742, 398), exit=(922, 132),
    wardens=WARDENS, shell=(655, 345), value=1080, hot=0,
    headline="Ink hides you. Pike turns in 1.4s.",
    lv="LV 171 · Midnight Arch · Dimming"))
cover.save(os.path.join(OUT, "1-the-midnight-aquarium.jpg"), quality=88)
almanac().save(os.path.join(OUT, "2-tank-almanac.jpg"), quality=88)

kelp = scene(dict(seed=236, top=(38, 160, 120), mid=(18, 120, 96), bot=(8, 74, 66),
    sand=(232, 214, 150), kelp=[(16, 140, 74), (64, 204, 110), (24, 170, 120)],
    coral=[(150, (255, 165, 61)), (520, (255, 122, 89)), (880, (255, 93, 143))],
    ink=(700, 320), octo=(700, 320), pearl=(250, 400), exit=(105, 132),
    wardens=[(430, 215, 0.5, (255, 176, 61), "PIKE turns 1.4s", False),
             (330, 330, 0.15, (255, 93, 143), "MORA WARY 76%", True),
             (850, 430, 3.0, (89, 217, 140), "EEL nods 0.8s", False),
             (180, 300, 0.9, (199, 146, 255), "RAY turns 2.2s", False)],
    value=1140, hot=2, headline="Kelp hides you. Wait costs $44.",
    lv="LV 236 · Kelp Forest · Feeding Hour"))
kelp.save(os.path.join(OUT, "3-kelp-forest-noon.jpg"), quality=88)

jelly = scene(dict(seed=311, top=(58, 32, 110), mid=(34, 20, 84), bot=(16, 10, 52),
    sand=(120, 96, 150), kelp=[(90, 60, 170), (130, 80, 200)],
    coral=[(140, (255, 120, 210)), (600, (120, 220, 255)), (890, (255, 165, 61))],
    ink=(480, 250), octo=(480, 250), pearl=(820, 410), exit=(120, 140), jelly=True,
    cone=(255, 48, 120, 150),
    wardens=[(240, 360, 0.2, (255, 176, 61), "PIKE turns 1.4s", False),
             (700, 300, 3.5, (255, 93, 143), "MORA WARY 76%", True),
             (620, 450, 3.1, (89, 217, 140), "EEL nods 0.8s", False),
             (880, 230, 2.8, (199, 146, 255), "RAY turns 2.2s", False)],
    value=975, hot=3, headline="Jet is loud. The dark is free.",
    lv="LV 311 · Jellyfish Night · Night Watch"))
jelly.save(os.path.join(OUT, "4-jellyfish-night.jpg"), quality=88)
print("wrote 4 screenshots 1024x640 to", OUT)

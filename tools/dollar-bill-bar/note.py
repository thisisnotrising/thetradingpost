"""THE 1 HEART NOTE, step 2: engrave the heart and print the whole note.

The bones:
- Every engraved pattern here (the heart's shading lines, the wavy border, the rosettes, the faint underprint)
  is drawn the same way: a "phase field", a number for every pixel that rises steadily across the paper. Wherever
  the number passes a whole number, a line is drawn. Bend the field and the lines bend; make the line thicker where
  a spot should look darker. That's how banknote engravers' machines (guilloche lathes) worked, done with math.
- Everything is drawn at twice the final size and shrunk at the end, which smooths the edges.
- The live parts (the visitor's handwriting, the serial number, the cat stamp, the date) are NOT in this picture:
  the page draws them on top, so one blank note serves every bill.
Output: note-blank.webp (2400 x 1020) and note.json (where the page should put the live parts).
"""
import json, math
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
import heart3d

S = 2                      # drawing scale (twice the final size)
FW, FH = 2400, 1020        # final note size (a real banknote's shape: about 2.35 : 1)
W, H = FW * S, FH * S
F = "fonts/"   # Cinzel and Pinyon Script, from Google Fonts (github.com/google/fonts, ofl/cinzel, ofl/pinyonscript)
rng = np.random.default_rng(9)

INK = np.array([43, 33, 28]) / 255          # the deep brown-black engraving ink
CRIMSON = np.array([138, 26, 36]) / 255     # THE SPEAK's crimson (the ivy, the red door)
ROSE = np.array([226, 178, 166]) / 255      # underprint, faint
GOLD = np.array([222, 200, 146]) / 255      # underprint, faint
PAPER = np.array([241, 232, 211]) / 255

yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)

def tri(phase):
    """distance (in phase units) to the nearest whole number: 0 on a line, 0.5 halfway between lines"""
    return np.abs(phase - np.round(phase))

def lines(phase, spacing_px, width_px, aa=1.2):
    """coverage (0..1) of lines that sit wherever phase is a whole number"""
    d = tri(phase) * spacing_px
    return np.clip((width_px / 2 - d) / aa + 0.5, 0, 1)

img = np.ones((H, W, 3), np.float32) * PAPER

def ink(cov, color, strength=1.0):
    """lay ink on the paper (multiplies, like real ink: dark over dark stays dark)"""
    global img
    a = np.clip(cov * strength, 0, 1)[..., None]
    img = img * (1 - a * (1 - color))

# ---- 1 · the paper: a gentle tone, plus the little red and blue fibres real banknote paper has ----
glow = 1 - 0.05 * (((xx / W - .5) * 2) ** 2 + ((yy / H - .5) * 2) ** 2)
img *= glow[..., None]
fib = Image.new("L", (W, H), 0); fd = ImageDraw.Draw(fib)
fibc = Image.new("L", (W, H), 0); fdc = ImageDraw.Draw(fibc)
for i in range(260):
    x0, y0 = rng.uniform(0, W), rng.uniform(0, H); a = rng.uniform(0, math.pi); L = rng.uniform(14, 40)
    pts = [(x0 + math.cos(a + .3 * math.sin(t)) * L * t / 4, y0 + math.sin(a + .3 * math.sin(t)) * L * t / 4) for t in range(5)]
    (fd if i % 2 else fdc).line(pts, fill=255, width=2)
ink(np.asarray(fib, np.float32) / 255, np.array([150, 40, 50]) / 255, .35)
ink(np.asarray(fibc, np.float32) / 255, np.array([50, 70, 150]) / 255, .3)

# ---- 2 · the underprint: two faint interference patterns across the face ----
u1 = (yy + 26 * S * np.sin(xx / (95 * S)) + 14 * S * np.sin(xx / (31 * S) + yy / (57 * S))) / (9 * S)
ink(lines(u1, 9 * S, 1.6 * S), ROSE, .55)
u2 = (xx * .35 + yy + 30 * S * np.cos(xx / (140 * S) - yy / (70 * S))) / (13 * S)
ink(lines(u2, 13 * S, 1.4 * S), GOLD, .5)

# ---- 3 · the frame: a band of crossing waves (guilloche) between fine double rules ----
def sd_box(px, py, cx, cy, hw, hh, r):
    qx = np.abs(px - cx) - (hw - r); qy = np.abs(py - cy) - (hh - r)
    return np.sqrt(np.maximum(qx, 0) ** 2 + np.maximum(qy, 0) ** 2) + np.minimum(np.maximum(qx, qy), 0) - r
O = 34 * S; B = 56 * S
outer = sd_box(xx, yy, W / 2, H / 2, W / 2 - O, H / 2 - O, 22 * S)
n = -outer                                   # distance inward from the frame's outer edge
s = np.where(np.abs(xx - W / 2) / (W / 2 - O) > np.abs(yy - H / 2) / (H / 2 - O), yy, xx)   # position along the edge
band = (n > 0) & (n < B)
for sign in (1, -1):
    ph = (n + sign * 9 * S * np.sin(2 * np.pi * s / (38 * S))) / (7 * S)
    ink(lines(ph, 7 * S, 1.5 * S) * band, INK, .9)
for off, wpx in ((0, 3.2), (6, 1.2), (B / S, 3.2), (B / S + 6, 1.2)):
    ink(np.clip((wpx * S / 2 - np.abs(n - off * S)) / 1.2 + .5, 0, 1), INK, 1)
# tiny repeated wording (microprint) along the inside edge of the frame: written below with the text

# ---- 4 · rosettes: the corner medallions and the seal ----
def rosette(cx, cy, r0, r1, k, color, strength=1.0, sp=6.0, amp=.12, rings=True, fill_lines=2):
    dx, dy = xx - cx, yy - cy
    r = np.sqrt(dx * dx + dy * dy); th = np.arctan2(dy, dx)
    inside = (r > r0) & (r < r1)
    for j in range(fill_lines):
        ph = (r + amp * (r1 - r0) * np.sin(k * th + j * np.pi / k) * np.sin(np.pi * (r - r0) / (r1 - r0) * 1.0)) / (sp * S)
        ink(lines(ph, sp * S, 1.3 * S) * inside, color, strength)
    if rings:
        for rr, wpx in ((r0, 2.6), (r1, 2.6), (r1 + 7 * S, 1.2)):
            ink(np.clip((wpx * S / 2 - np.abs(r - rr)) / 1.2 + .5, 0, 1), color, strength)
    return r

CORNERS = [(175, 175), (2225, 175), (175, 845), (2225, 845)]
for (cx, cy) in CORNERS:
    cx, cy = cx * S, cy * S
    r = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2)
    a = np.clip((118 * S - r) / 2, 0, 1)[..., None]
    img = img * (1 - a) + (PAPER * .99) * a          # clear the frame under the medallion
    rosette(cx, cy, 70 * S, 116 * S, 18, INK, .85, sp=6, amp=.22)
    th = np.arctan2(yy - cy, xx - cx)
    petals = (r < 70 * S) * lines((r * (1 + .06 * np.cos(12 * th))) / (5 * S), 5 * S, 1.1 * S)
    ink(petals, CRIMSON, .45)

SEAL = (560 * S, 520 * S)
rosette(SEAL[0], SEAL[1], 96 * S, 168 * S, 24, CRIMSON, .95, sp=5.2, amp=.25, fill_lines=3)
r = np.sqrt((xx - SEAL[0]) ** 2 + (yy - SEAL[1]) ** 2); th = np.arctan2(yy - SEAL[1], xx - SEAL[0])
ink((r < 96 * S) * lines((r * (1 + .05 * np.cos(16 * th))) / (4.5 * S), 4.5 * S, 1 * S), CRIMSON, .35)
ink(np.clip((2.4 * S / 2 - np.abs(r - 60 * S)) / 1.2 + .5, 0, 1), CRIMSON, .9)

# ---- 5 · the vignette: an oval window of fine horizontal lines, darker toward its rim, the heart inside ----
VC = (1200 * S, 540 * S); RX, RY = 258 * S, 302 * S
er = np.sqrt(((xx - VC[0]) / RX) ** 2 + ((yy - VC[1]) / RY) ** 2)

# the heart, rendered in 3D (heart3d.py) to fill most of the oval
HB_H = int(RY * 2 * .86); x0w, x1w, y0w, y1w = -1.25, 1.35, -1.38, 1.98
HB_W = int(HB_H * (x1w - x0w) / (y1w - y0w))
hx0 = int(VC[0] - HB_W / 2 + 6 * S); hy0 = int(VC[1] - HB_H / 2 + 8 * S)
m = heart3d.render(HB_W, HB_H, x0w, x1w, y0w, y1w)
hit = m["hit"]; Xw, Yw = m["X"], m["Y"]; Z = m["z"]; lab = m["label"]
dark = np.clip((1 - m["shade"] - .06) / .86, 0, 1) ** .85
dark = np.maximum(dark, (m["rim"] ** 3) * .85)
sp = 8.5 * S / 2 * 2        # line spacing in drawing pixels
pxu = HB_H / (y1w - y0w)    # drawing pixels per world unit

def axis_phase(segs):
    """for tubes: signed distance across the nearest tube's axis, so the lines run along the vessel"""
    best = np.full(Xw.shape, 1e9); val = np.zeros(Xw.shape)
    for (a, b, ra, rb, cut) in segs:
        ax, ay, bx, by = a[0], a[1], b[0], b[1]
        vx, vy = bx - ax, by - ay; L2 = vx * vx + vy * vy
        h = np.clip(((Xw - ax) * vx + (Yw - ay) * vy) / L2, 0, 1)
        px, py = ax + vx * h, ay + vy * h
        d = np.hypot(Xw - px, Yw - py)
        side = np.sign(vx * (Yw - ay) - vy * (Xw - ax))
        better = d < best
        best = np.where(better, d, best); val = np.where(better, side * d, val)
    return val

phase = np.zeros(Xw.shape); phase2 = np.zeros(Xw.shape)
# chambers: lines across the heart's long axis, bowed by depth so they wrap around it like latitude lines
a = np.radians(31)
along = -(Xw * np.sin(a) - Yw * np.cos(a))
across = Xw * np.cos(a) + Yw * np.sin(a)
body = (lab == 1)
phase = np.where(body, (along + .42 * Z) * pxu / sp, phase)
phase2 = np.where(body, (across - .3 * Z) * pxu / (sp * .9), phase2)
atr = (lab == 2)
b = np.radians(-58)
phase = np.where(atr, ((Xw * np.cos(b) + Yw * np.sin(b)) + .5 * Z) * pxu / (sp * .95), phase)
phase2 = np.where(atr, ((Xw * np.sin(b) - Yw * np.cos(b)) - .3 * Z) * pxu / (sp * .95), phase2)
for L, segs in heart3d.VESSELS.items():
    ap = axis_phase(segs)
    msk = lab == L
    phase = np.where(msk, ap * pxu / (sp * .62), phase)
    # cross lines on vessels: rings around the tube
    phase2 = np.where(msk, (Yw * .7 + Xw * .3 + .2 * Z) * pxu / (sp * .8), phase2)

wpx = (.10 + .82 * dark) * sp
cov = lines(phase, sp, wpx) * hit
cross = np.clip((dark - .55) / .45, 0, 1)
cov = np.maximum(cov, lines(phase2, sp * .9, cross * sp * .55) * hit)

# outlines: the silhouette, and where one part passes in front of another
hm = Image.fromarray((hit * 255).astype(np.uint8))
edge = (np.asarray(hm.filter(ImageFilter.MaxFilter(5)), np.float32) - np.asarray(hm.filter(ImageFilter.MinFilter(3)), np.float32)) / 255
labi = Image.fromarray(lab.astype(np.uint8) * 20)
lmax = np.asarray(labi.filter(ImageFilter.MaxFilter(3))).astype(int); lmin = np.asarray(labi.filter(ImageFilter.MinFilter(3))).astype(int)
zi = Image.fromarray(((Z + 3) * 40).clip(0, 255).astype(np.uint8))
zmax = np.asarray(zi.filter(ImageFilter.MaxFilter(3))).astype(float); zmin = np.asarray(zi.filter(ImageFilter.MinFilter(3))).astype(float)
occl = ((lmax != lmin) & ((zmax - zmin) > 3.5) & hit).astype(np.float32)
occl = np.asarray(Image.fromarray((occl * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)), np.float32) / 255
cov = np.maximum(cov, np.maximum(edge, occl * .9))

# the coronary arteries, drawn on the surface: a dark-edged tube with a light core, and their branches
def spline(pts, n=60):
    pts = np.array(pts, float); out = []
    P = np.vstack([pts[0], pts, pts[-1]])
    for i in range(1, len(P) - 2):
        p0, p1, p2, p3 = P[i - 1], P[i], P[i + 1], P[i + 2]
        for t in np.linspace(0, 1, n, endpoint=False):
            out.append(.5 * ((2 * p1) + (-p0 + p2) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (-p0 + 3 * p1 - 3 * p2 + p3) * t ** 3))
    out.append(P[-2]); return np.array(out)
def to_px(pt): return ((pt[0] - x0w) * pxu, (y1w - pt[1]) * pxu)
VES = [  # (points in heart units, width in units)
    ([(0.42, 0.22), (0.4, -0.05), (0.46, -0.4), (0.55, -0.75), (0.64, -1.08)], .05),     # left anterior descending
    ([(0.45, -0.1), (0.68, -0.26), (0.86, -0.38)], .03), ([(0.5, -0.5), (0.74, -0.64), (0.9, -0.7)], .028),   # diagonals
    ([(0.42, 0.05), (0.26, -0.12), (0.18, -0.3)], .022),
    ([(-0.22, 0.12), (-0.38, -0.08), (-0.46, -0.36), (-0.42, -0.66), (-0.3, -0.92)], .045),  # right coronary
    ([(-0.42, -0.5), (-0.16, -0.72), (0.08, -0.98)], .028), ([(-0.38, -0.2), (-0.12, -0.3), (0.02, -0.46)], .022),
    ([(0.56, 0.34), (0.74, 0.1), (0.9, -0.12)], .03),                                         # circumflex peeking out
]
vmask = Image.new("L", (HB_W, HB_H), 0); vcore = Image.new("L", (HB_W, HB_H), 0)
vd, vc = ImageDraw.Draw(vmask), ImageDraw.Draw(vcore)
for pts, w in VES:
    sp_pts = [to_px(p) for p in spline(pts)]
    vd.line(sp_pts, fill=255, width=max(2, int(w * pxu * 1.25)), joint="curve")
    vc.line(sp_pts, fill=255, width=max(1, int(w * pxu * .45)), joint="curve")
vm = np.asarray(vmask, np.float32) / 255 * hit; vcr = np.asarray(vcore, np.float32) / 255 * hit
cov = np.where(vm > 0, np.maximum(vm * .95, 0) * (1 - vcr * .85), cov)

heart_cov = np.zeros((H, W), np.float32)
heart_cov[hy0:hy0 + HB_H, hx0:hx0 + HB_W] = cov
hit_full = np.zeros((H, W), np.float32); hit_full[hy0:hy0 + HB_H, hx0:hx0 + HB_W] = hit
halo = np.asarray(Image.fromarray((hit_full * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(15)).filter(ImageFilter.GaussianBlur(4)), np.float32) / 255

# the oval: clear paper inside, horizontal lines (stopping short of the heart), the rim's rules and beads
inside = np.clip((1 - er) * 60, 0, 1)
img = img * (1 - inside[..., None] * .9) + PAPER * inside[..., None] * .9
bg = lines(yy / (5 * S), 5 * S, (0.7 + 2.2 * np.clip((er - .45) / .55, 0, 1) ** 1.6) * S)
ink(bg * inside * (1 - halo), INK, .8)
ink(heart_cov, CRIMSON, 1.0)
for rr, wpx in ((1.0, 3.4), (1.035, 1.3), (1.12, 3.0)):
    ink(np.clip((wpx * S / 2 - np.abs(er - rr) * RY) / 1.2 + .5, 0, 1), INK, 1)
eth = np.arctan2((yy - VC[1]) / RY, (xx - VC[0]) / RX)
beads = (np.abs(er - 1.078) * RY < 7 * S) * (tri(eth / (2 * np.pi) * 120) < .32)
ink(beads.astype(np.float32), INK, .9)
ring = (er > 1.0) & (er < 1.12)
ink(lines((eth / (2 * np.pi) * 360 + 14 * np.sin(er * 40)) , 1, .35 * (1 + 0 * er)) * ring * 0 + 0, INK, 0)

# ---- 6 · the lettering ----
def font(name, size, wght=None):
    f = ImageFont.truetype(F + name, int(size * S))
    if wght:
        try: f.set_variation_by_axes([wght])
        except Exception as e: print("variation", e)
    return f
txt_ink = Image.new("L", (W, H), 0); ti = ImageDraw.Draw(txt_ink)
txt_red = Image.new("L", (W, H), 0); tr = ImageDraw.Draw(txt_red)
txt_clear = Image.new("L", (W, H), 0); tc = ImageDraw.Draw(txt_clear)

def spaced(d, cx, cy, text, f, track, fill=255, anchor="mm", clear=None):
    """letter-spaced text centred on (cx, cy) in final pixels"""
    widths = [d.textlength(ch, font=f) for ch in text]
    total = sum(widths) + track * S * (len(text) - 1)
    x = cx * S - total / 2
    for ch, w in zip(text, widths):
        if clear is not None: clear.text((x + w / 2, cy * S), ch, font=f, fill=255, anchor="mm", stroke_width=int(9 * S))
        d.text((x + w / 2, cy * S), ch, font=f, fill=fill, anchor="mm")
        x += w + track * S
    return total / S

cin = "Cinzel[wght].ttf"
# the panel behind the big title, cleared of underprint
title_f = font(cin, 92, 700)
spaced(ti, 1200, 168, "THE SPEAK", title_f, 16, clear=tc)
spaced(ti, 1200, 112, "777 DAYDREAM ST.  ·  BELOW THE TRADING POST", font(cin, 25, 600), 5, clear=tc)
for (cx, cy) in CORNERS:
    tc.ellipse(((cx - 66) * S, (cy - 66) * S, (cx + 66) * S, (cy + 66) * S), fill=255)
    ti.text((cx * S, (cy + 4) * S), "1", font=font(cin, 132, 800), fill=255, anchor="mm")
# the seal's ring of words and its heart of the matter: door 9¾
def arc_text(d, cx, cy, rad, text, f, start_deg, track_deg):
    ang = math.radians(start_deg)
    for ch in text:
        w = d.textlength(ch, font=f)
        a = ang + (w / 2) / (rad * S)
        lay = Image.new("L", (int(f.size * 2), int(f.size * 2)), 0)
        ImageDraw.Draw(lay).text((f.size, f.size), ch, font=f, fill=255, anchor="mm")
        lay = lay.rotate(-math.degrees(a) - 90, resample=Image.BICUBIC)
        px = cx * S + math.cos(a) * rad * S - lay.width / 2; py = cy * S + math.sin(a) * rad * S - lay.height / 2
        tmp = Image.new("L", (W, H), 0); tmp.paste(lay, (int(px), int(py)))
        d._image.paste(255, mask=tmp) if False else d.bitmap((int(px), int(py)), lay, fill=255)
        ang += (w / (rad * S)) + math.radians(track_deg)
tc.ellipse(((560 - 58) * S, (520 - 58) * S, (560 + 58) * S, (520 + 58) * S), fill=255)
arc_text(tr, 560, 520, 78, "THE SPEAK · DOOR NINE AND THREE QUARTERS · ", font(cin, 15, 700), -90 - 158, 1.2)
tr.text((560 * S, 526 * S), "9¾", font=font(cin, 64, 700), fill=255, anchor="mm")
# the banner under the oval: ONE HEART
bx0, bx1, by0, by1 = 950, 1450, 852, 914
tc.rounded_rectangle((bx0 * S, by0 * S, bx1 * S, by1 * S), radius=8 * S, fill=255)
ti.rounded_rectangle((bx0 * S, by0 * S, bx1 * S, by1 * S), radius=8 * S, outline=255, width=int(3 * S))
ti.rounded_rectangle(((bx0 + 7) * S, (by0 + 7) * S, (bx1 - 7) * S, (by1 - 7) * S), radius=5 * S, outline=255, width=int(1.2 * S))
for sx in (bx0 - 40, bx1 + 40):       # ribbon tails
    dirn = -1 if sx < bx0 else 1
    edge_x = bx0 if dirn < 0 else bx1
    ti.polygon([(edge_x * S, (by0 + 10) * S), ((edge_x + dirn * 46) * S, (by0 + 10) * S), ((edge_x + dirn * 30) * S, ((by0 + by1) / 2 + 5) * S),
                ((edge_x + dirn * 46) * S, (by1 + 0) * S), (edge_x * S, by1 * S)], outline=255, width=int(2.4 * S))
spaced(ti, 1200, 884, "ONE HEART", font(cin, 44, 800), 14)
# the promise, left and right of the oval
spaced(ti, 835, 285, "THIS NOTE IS", font(cin, 19, 700), 3, clear=tc)
spaced(ti, 835, 312, "NOT LEGAL TENDER.", font(cin, 19, 700), 3, clear=tc)
spaced(ti, 835, 760, "IT IS", font(cin, 19, 700), 3, clear=tc)
spaced(ti, 835, 787, "TENDER.", font(cin, 19, 700), 3, clear=tc)
spaced(ti, 1565, 285, "SERIES", font(cin, 19, 700), 3, clear=tc)
spaced(ti, 1565, 312, "2026", font(cin, 19, 700), 3, clear=tc)
# signatures: Kathi's (printed in script, as on every note) and the Human's line, left for the stamp
for (lx0, lx1, cap) in ((380, 740, "CHIEF ABSURDIST OFFICER"), (1650, 2030, "THE HUMAN")):
    tc.ellipse(((lx0 - 30) * S, 712 * S, (lx1 + 30) * S, 836 * S), fill=150)
    ti.line((lx0 * S, 792 * S, lx1 * S, 792 * S), fill=255, width=int(2.2 * S))
    spaced(ti, (lx0 + lx1) / 2, 815, cap, font(cin, 17, 700), 4)
ti.text((560 * S, 752 * S), "Kathi", font=font("PinyonScript-Regular.ttf", 74), fill=255, anchor="mm")
# microprint along the frame's inner edge
micro = font(cin, 8.5, 700)
mt = "NOT RISING · THE SPEAK · " * 60
ti.text((330 * S, 96.5 * S), mt[:240], font=micro, fill=255, anchor="lm")

# clear the underprint behind the lettering a touch, then print it
clear = np.asarray(txt_clear.filter(ImageFilter.GaussianBlur(3 * S)), np.float32) / 255
img = img * (1 - clear[..., None] * .55) + PAPER * clear[..., None] * .55
ink(np.asarray(txt_ink, np.float32) / 255, INK, 1)
ink(np.asarray(txt_red, np.float32) / 255, CRIMSON, 1)

# ---- 7 · the watermark window (right): a lighter disc of paper with a soft heart in it ----
WM = (1840 * S, 470 * S)
wr = np.sqrt((xx - WM[0]) ** 2 + (yy - WM[1]) ** 2)
disc = np.clip((178 * S - wr) / (30 * S), 0, 1)
img = img * (1 - disc[..., None] * .5) + (PAPER * 1.03).clip(0, 1) * disc[..., None] * .5
hx = (xx - WM[0]) / (115 * S); hy = -(yy - WM[1]) / (115 * S) + .25
hz = (hx ** 2 + hy ** 2 - 1) ** 3 - hx ** 2 * hy ** 3      # the classic heart curve, as a soft watermark
wmk = np.clip(-hz * 8, 0, 1) * .06
img = img * (1 - wmk[..., None]) + np.array([.86, .8, .7]) * wmk[..., None]

# ---- 8 · finish: shrink to final size, a breath of paper grain, save ----
out = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8)).resize((FW, FH), Image.LANCZOS)
grain = rng.normal(0, 0.6, (FH, FW, 1))
arr = np.clip(np.asarray(out, np.float32) + grain, 0, 255).astype(np.uint8)
out = Image.fromarray(arr)
out.save("out/note-blank.png")
out.save("out/note-2400.webp", quality=82, method=6)
out.resize((1600, 680), Image.LANCZOS).save("out/note-1600.webp", quality=78, method=6)
json.dump({
    "size": [FW, FH],
    "serialTopRight": [1840, 252], "serialBottomLeft": [560, 300],
    "stamp": [1840, 735], "stampR": 92,
    "writing": {"x": 300, "y": 300, "w": 1800, "h": 470},
    "seal": [560, 520], "vignette": [1200, 540]
}, open("out/note.json", "w"), indent=1)
print("saved")

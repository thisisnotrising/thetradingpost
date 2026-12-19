"""
MAKE THE WINTER PHONE STAGE              python3 tools/make-phone-stage.py
(needs Python 3 with Pillow, numpy and OpenCV: pip install pillow numpy opencv-python-headless)

Phones get their own winter picture: Kathi's tall snowy holiday picture of the shop with door 9
(tools/ref/winter-phone-stage-ref.webp, 941 x 1672, Dec 8, 2026), made for a phone held upright. Bigger screens keep
the wide one (tools/make-stage.py). This gets it ready the same way, and makes it match the wide picture, in twelve steps:

  1. The frozen flakes: the falling snow painted into the picture is painted out where it shows, so only the
     live snow (assets/snowfall.js) falls. tools/clean-stage.py finds them; ZONES and KEEP below say where to look.
  2. The marquee: the painted words (NOW SOARING / CASEY KEEN) are wiped, row by row, leaving the clean
     striped board; the real words from data.js are set on it live.
  3. The Newsstand window: the painted covers are swapped for the dark shop behind the glass; the real
     covers are set on it live.
  4. The poster window: the painted poster is painted out to its plain black board; the live Best Storyteller
     poster (POSTERS in data.js) hangs over it.
  5. The Speakeasy sign: SPEAK is the clear, bright part; EASY stays visible, just faded.
  6. Door 9's glass reads 9, like the wide picture (Kathi, Dec 8: "just 9 on both"; the floating NEBULA 9
     sign carries the name): the painted NEBULA 9 is painted out and the wide picture's own gold 9 is laid on.
  7. The RAMH Library A-frame (the phone picture has none; Kathi, Dec 8: bring it over): the wide picture's
     own A-frame, lifted out whole, stands on the wet pavement in front of the poster window, with a soft
     shadow at its feet and a faint reflection in the wet street.
  8. The striped awning, from the wide picture (Kathi, Dec 17: the same awning on both), over the shop windows.
  9. The old NOT RISING board and its bracket painted out, as on the wide picture: winter now hangs Kathi's own
     laser-cut metal sign, live (Dec 17).
  10. The warmth: the shopfront and the wet pavement cooled toward THE POST's twilight, as on the wide picture (Dec 17).
  11. The white brick: clean white, the same as the wide picture's (Kathi, Dec 17; tools/white-brick.py).
  12. Saved as assets/img/storefront/winter-phone-stage.webp, 1080 pixels wide (a touch sharpened). The shop
     already runs edge to edge (door 9's canopy at the left, door 10 and the lamp post at the right) and the
     picture starts at the snowy ivy, so nothing is cropped.

All positions are in the phone picture's own pixels (941 x 1672), the same numbers as STAGES.winter.phone in
storefront.js; positions in the wide picture (steps 6 and 7) are its own pixels (1312 x 1199).
"""
import os, sys, numpy as np, cv2
from PIL import Image, ImageFilter
from importlib import import_module

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
clean = import_module("clean-stage")
OUT = os.path.join(HERE, "..", "assets", "img", "storefront")
W0, H0 = 941, 1672

im = cv2.imread(os.path.join(HERE, "ref", "winter-phone-stage-ref.webp"))
wide = cv2.imread(os.path.join(HERE, "ref", "winter-stage-ref.webp"))          # the wide picture: the 9 and the A-frame come from it
assert im is not None and im.shape[:2] == (H0, W0), f"the phone picture should be {W0} x {H0}"
rng = np.random.default_rng(7)

# 1. the frozen flakes
ZONES = [
    (48, 734, 855, 847),      # the black fascia (THE POST)
    (15, 845, 200, 965),      # the NR canopy over door 9
    (214, 965, 320, 1380),    # the Speakeasy transom and the red door
    (780, 975, 895, 1370),    # door 10 and its transom
    (880, 380, 941, 1420),    # the lamp post
    (190, 553, 806, 715),     # the marquee's dark frame
    (380, 280, 645, 505),     # the upstairs window
    (340, 1255, 760, 1385),   # the panels under the shop windows
    (170, 965, 214, 1380), (320, 965, 345, 1250), (752, 965, 785, 1385),   # the piers
    (350, 968, 530, 1244),    # the poster window's board
]
KEEP = [
    (300, 760, 700, 840),     # THE POST / 777 DAYDREAM ST.
    (234, 608, 762, 698),     # the marquee board (rebuilt in step 2)
    (80, 860, 135, 915),      # the NR monogram
    (214, 975, 318, 1035),    # SPEAKEASY and 9 3/4
    (800, 982, 870, 1020),    # 10
    (815, 1060, 870, 1170),   # the OPEN sign
    (895, 520, 941, 600),     # the lamp's glass
    (684, 326, 808, 444),     # the NOT RISING hanging sign
]
mask, n = clean.find(im, ZONES, KEEP)
im = cv2.inpaint(im, mask, 4, cv2.INPAINT_TELEA)
print("1. painted flakes removed:", n)

# 2. the marquee: each row of the words refilled with that row's own stripe, blended from left of the words to right of them
a = im.astype(np.float32)
X0, X1, Y0, Y1 = 366, 638, 602, 677
for y in range(Y0, Y1):
    left = np.median(a[y, 336:362], axis=0)
    right = np.median(a[y, 642:668], axis=0)
    t = (np.arange(X0, X1) - X0)[:, None] / (X1 - X0)
    fill = left * (1 - t) + right * t
    edge = np.minimum(1, np.minimum((np.arange(X0, X1) - X0) / 6, (X1 - 1 - np.arange(X0, X1)) / 6))[:, None]
    a[y, X0:X1] = a[y, X0:X1] * (1 - edge) + fill * edge
a[Y0:Y1, X0:X1] += rng.normal(0, 1.6, (Y1 - Y0, X1 - X0, 1))
im = np.clip(a, 0, 255).astype(np.uint8)
print("2. marquee board cleared")

# 3. the Newsstand window: the dark shop behind the glass (THE NEWSSTAND's arched lettering above it stays)
NX0, NY0, NX1, NY1 = 551, 1011, 750, 1234
h, w = NY1 - NY0, NX1 - NX0
shop = Image.open(os.path.join(OUT, "fall-desk-window-2.webp")).convert("RGB").resize((w, h), Image.LANCZOS).filter(ImageFilter.GaussianBlur(4))
shop = cv2.cvtColor(np.asarray(shop), cv2.COLOR_RGB2BGR).astype(np.float32)
yy, xx = np.mgrid[0:h, 0:w]
WALL = np.float32([6, 13, 22])                # (blue, green, red): the darkest third of the gaps between the painted covers
shop = np.clip(WALL + (shop - shop.mean(axis=(0, 1))) * .2, 0, 255)
shop *= (1.25 - .55 * (((xx / w - .5) * 2) ** 2 + ((yy / h - .4) * 2) ** 2).clip(0, 1))[..., None]
feather = np.clip(np.minimum.reduce([xx / 5, (w - 1 - xx) / 5, yy / 8, (h - 1 - yy) / 5]), 0, 1)[..., None]
im[NY0:NY1, NX0:NX1] = np.clip(im[NY0:NY1, NX0:NX1] * (1 - feather) + shop * feather, 0, 255).astype(np.uint8)
print("3. Newsstand window cleared for the real covers")

# 3b. (Dec 19) THE NEWSSTAND's arched gilt lettering, painted out while the window shows a poster, as on the wide
#     picture (tools/make-stage.py, step 3b, says how). NEWS_LETTERING = True brings it back.
NEWS_LETTERING = False
LETTERS = (555, 972, 744, 1016)               # x0, y0, x1, y1: around THE NEWSSTAND
if not NEWS_LETTERING:
    x0, y0, x1, y1 = LETTERS
    part = im[y0:y1, x0:x1].astype(np.int16)
    b_, g_, r_ = part[..., 0], part[..., 1], part[..., 2]
    gilt = ((r_ > 85) & (g_ > 60) & (r_ - b_ > 25)).astype(np.uint8)
    gilt = cv2.dilate(gilt, np.ones((5, 5), np.uint8))
    mask = np.zeros(im.shape[:2], np.uint8); mask[y0:y1, x0:x1] = gilt * 255
    im = cv2.inpaint(im, mask, 5, cv2.INPAINT_TELEA)
    f = im.astype(np.float32)
    soft = cv2.GaussianBlur(mask.astype(np.float32) / 255, (0, 0), 1.5)[..., None]
    f += soft * np.random.default_rng(19).normal(0, 1.4, (im.shape[0], im.shape[1], 1))
    im = np.clip(f, 0, 255).astype(np.uint8)
    print("3b. THE NEWSSTAND lettering painted out (the window shows a poster)")

# 4. the poster window: back to its plain black board
PX0, PY0, PX1, PY1 = 350, 968, 531, 1245
f = im.astype(np.float32)
board = np.median(np.concatenate([f[PY0:PY1, PX0 - 2:PX0 + 2].reshape(-1, 3), f[PY0:PY1, PX1 - 2:PX1 + 2].reshape(-1, 3)]), axis=0)
board = np.full(3, min(float(board.mean()), 20), np.float32)   # neutral black: the glass's tint left out
ph, pw = PY1 - PY0, PX1 - PX0
yy, xx = np.mgrid[0:ph, 0:pw]
side = np.minimum(xx, pw - 1 - xx) / pw
fill = board[None, None, :] * (1 + .35 * np.clip(.18 - side, 0, .18)[..., None] / .18) + rng.normal(0, 1.2, (ph, pw, 1))
edge = np.clip(np.minimum.reduce([xx / 4, (pw - 1 - xx) / 4, yy / 4, (ph - 1 - yy) / 4]), 0, 1)[..., None]
f[PY0:PY1, PX0:PX1] = f[PY0:PY1, PX0:PX1] * (1 - edge) + fill * edge
im = np.clip(f, 0, 255).astype(np.uint8)
print("4. poster window painted back to its black board")

# 5. the Speakeasy sign: SPEAK lit, EASY faded (as in tools/make-stage.py)
SX0, SX1, SY0, SY1 = 214, 317, 979, 1008
SPLIT, EASY_LEFT = 270, .38
f = im.astype(np.float32)
sign = f[SY0:SY1, SX0:SX1]
dark = cv2.morphologyEx(sign, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
ramp = np.clip((np.arange(SX0, SX1) - (SPLIT - 2)) / 4, 0, 1)[None, :, None]
sign = sign * (1 - ramp) + (dark + (sign - dark) * EASY_LEFT) * ramp
gilt = ((sign[..., 2] > 120) & (sign[..., 2] - sign[..., 0] > 30)).astype(np.float32)
gilt[:, SPLIT - SX0 - 1:] = 0
gilt[SY1 - SY0 - 9:, :] = 0                    # not the swash
sign = sign + cv2.GaussianBlur(gilt, (0, 0), 3)[..., None] * np.array([70, 150, 235], np.float32) * .6 + gilt[..., None] * sign * .1
f[SY0:SY1, SX0:SX1] = sign
im = np.clip(f, 0, 255).astype(np.uint8)
print("5. Speakeasy sign: SPEAK lit, EASY faded")

# 6. door 9's glass: NEBULA 9 painted out, then the wide picture's gold 9 laid on (its light only: the gold minus the
#    dark glass behind it, so it sits on this glass the way it sat on that one)
TX0, TY0, TX1, TY1 = 56, 990, 162, 1028
reg = im[TY0:TY1, TX0:TX1].astype(np.int32)
L = reg.sum(2) / 3
gold = ((reg[..., 2] > 85) & (reg[..., 2] - reg[..., 0] > 22)) | (L > 95)
gm = cv2.dilate(gold.astype(np.uint8) * 255, np.ones((5, 5), np.uint8))
full = np.zeros(im.shape[:2], np.uint8); full[TY0:TY1, TX0:TX1] = gm
im = cv2.inpaint(im, full, 5, cv2.INPAINT_TELEA)
src = wide[694:742, 170:208].astype(np.float32)                        # the 9 on the wide picture's door 9
light = np.clip(src - cv2.morphologyEx(src, cv2.MORPH_OPEN, np.ones((11, 11), np.uint8)), 0, 255)
k = 118 / 130                                                          # door 9 is 118 wide here, 130 on the wide picture
light = cv2.resize(light, (round(src.shape[1] * k), round(src.shape[0] * k)), interpolation=cv2.INTER_AREA)
# in this picture's own gold: the colour of the 9 3/4 beside it (its brightest letter pixels), at the 9's own brightness
g = im[1008:1034, 250:305].reshape(-1, 3).astype(np.float32)
g = g[np.argsort(g.sum(1))[-len(g) // 12:]].mean(0)
light = light.max(axis=2, keepdims=True) * (g / g.max())[None, None, :]
lh, lw = light.shape[:2]
cx, cy = 109, 1011                                                     # the middle of door 9's glass
x0, y0 = cx - lw // 2, cy - lh // 2
f = im.astype(np.float32); f[y0:y0 + lh, x0:x0 + lw] += light
im = np.clip(f, 0, 255).astype(np.uint8)
print("6. door 9 reads 9")

# 7. the RAMH Library A-frame, from the wide picture, standing on the wet pavement in front of the poster window
AX0, AY0, AX1, AY1 = 436, 942, 525, 1093          # the A-frame on the wide picture (frame, poster and legs)
af = wide[AY0:AY1, AX0:AX1].copy()
am = np.ones(af.shape[:2], np.float32)
am[1079 - AY0:, 447 - AX0:514 - AX0] = 0           # the pavement seen between its legs stays this picture's own
red = (af[..., 2].astype(int) - af[..., 1].astype(int) > 55)                 # the wide picture's red door, just behind its left edge
red[22:128, 12:76] = False                                                    # (never the poster: its red logo stripe stays)
am[cv2.dilate(red.astype(np.uint8), np.ones((3, 3), np.uint8)) > 0] = 0
am[:, :2] = 0
amask, _ = clean.find(af, [(6, 8, 82, 130)], [(14, 26, 76, 92), (14, 92, 76, 112)])   # specks of snow on the black poster
af = cv2.inpaint(af, amask, 3, cv2.INPAINT_TELEA)
S = 1.15                                            # a touch bigger than the doors' scale: it stands nearer than the shopfront
aw, ah = round(af.shape[1] * S), round(af.shape[0] * S)
af = cv2.resize(af, (aw, ah), interpolation=cv2.INTER_CUBIC).astype(np.float32)
am = cv2.GaussianBlur(cv2.resize(am, (aw, ah), interpolation=cv2.INTER_LINEAR), (0, 0), .7)[..., None]
FX, FY = 470, 1434                                  # where it stands: the middle of its feet
x0, y0 = FX - aw // 2, FY - ah
f = im.astype(np.float32)
# its shadow on the wet pavement: soft and dark, a little wider than its feet
sh = np.zeros(im.shape[:2], np.float32)
cv2.ellipse(sh, (FX, FY - 2), (aw // 2 + 8, 7), 0, 0, 360, 1, -1)
sh = cv2.GaussianBlur(sh, (0, 0), 5)[..., None]
f *= 1 - .55 * sh
# its reflection in the wet street: upside down under its feet, faint, fading out, a little soft
ref = cv2.GaussianBlur(af[::-1], (0, 0), 1.6) * .8
rm = am[::-1] * np.clip(.32 - np.arange(ah)[:, None, None] / ah * .55, 0, 1)
ry1 = min(H0, FY + ah)
f[FY:ry1, x0:x0 + aw] = f[FY:ry1, x0:x0 + aw] * (1 - rm[:ry1 - FY]) + ref[:ry1 - FY] * rm[:ry1 - FY]
# the sign itself
f[y0:FY, x0:x0 + aw] = f[y0:FY, x0:x0 + aw] * (1 - am) + af * am
im = np.clip(f, 0, 255).astype(np.uint8)
print("7. RAMH A-frame on the pavement:", dict(x=x0, y=y0, w=aw, h=ah))

# 8. the striped awning (Kathi, Dec 17: "awning on both"): the wide picture's black-and-white awning, lifted out whole
#    (its snowy rail, the slanted stripes and the valance), its painted flakes taken off, and hung here the same way:
#    from the fascia's ledge down to the bulbs over the shop windows, from the NR canopy to just short of the lamp post.
#    It covers this picture's pine garland and its three bows, which the wide picture doesn't have either.
WX0, WY0, WX1, WY1 = 300, 509, 1265, 642            # the awning on the wide picture
aw = wide[WY0:WY1, WX0:WX1].copy()
fm, _ = clean.find(aw, [(0, 0, WX1 - WX0, WY1 - WY0)], [])
aw = cv2.inpaint(aw, fm, 3, cv2.INPAINT_TELEA)
amask = np.ones(aw.shape[:2], np.float32)
for y in range(aw.shape[0]):                        # its right end is slanted: wider at the valance than at the rail
    yy = WY0 + y
    right = 1170 + (1263 - 1170) * np.clip((yy - 515) / (610 - 515), 0, 1) if yy < 610 else 1263
    amask[y, int(right) - WX0:] = 0
amask[:, :6] *= np.linspace(0, 1, 6)[None, :]       # its left end tucks in behind the NR canopy's edge
PX0, PX1, PY0 = 200, 885, 852                       # where it hangs here: left, right, top
k = (PX1 - PX0) / (WX1 - WX0)
aw_w, aw_h = PX1 - PX0, round((WY1 - WY0) * k)
awr = cv2.resize(aw, (aw_w, aw_h), interpolation=cv2.INTER_AREA).astype(np.float32)
amr = cv2.GaussianBlur(cv2.resize(amask, (aw_w, aw_h), interpolation=cv2.INTER_AREA), (0, 0), .8)[..., None]
f = im.astype(np.float32)
# first the garland's band is turned back into the shopfront's own dark face (the fascia's plain left end, x 60-330, tiled
# and mirrored), so no snowy sprig or bow peeks out above the awning's rail or behind its slanted right end
GY0, GY1, GX0, GX1 = 836, 948, 203, 886
tex = f[800:836, 60:330]
tex = np.concatenate([tex, tex[::-1]], 0); tex = np.concatenate([tex, tex[:, ::-1]], 1)
tex = np.tile(tex, (int(np.ceil((GY1 - GY0) / tex.shape[0])), int(np.ceil((GX1 - GX0) / tex.shape[1])), 1))[:GY1 - GY0, :GX1 - GX0]
gm = np.zeros(im.shape[:2], np.float32); gm[GY0:GY1, GX0:GX1] = 1
gm[GY0:845, 360:680] = 0                            # (never over 777 DAYDREAM ST., just above)
gm = cv2.GaussianBlur(gm, (0, 0), 1.5)[GY0:GY1, GX0:GX1, None]
f[GY0:GY1, GX0:GX1] = f[GY0:GY1, GX0:GX1] * (1 - gm) + tex * gm
# its shadow: a soft dark band just under the valance, on the bulbs and the tops of the shop windows
sh = np.zeros(im.shape[:2], np.float32); sh[PY0 + aw_h - 2:PY0 + aw_h + 8, PX0:PX1 - 6] = 1
sh = cv2.GaussianBlur(sh, (0, 0), 4)[..., None]
f *= 1 - .35 * sh
f[PY0:PY0 + aw_h, PX0:PX1] = f[PY0:PY0 + aw_h, PX0:PX1] * (1 - amr) + awr * amr
im = np.clip(f, 0, 255).astype(np.uint8)
print("8. the striped awning:", dict(x=PX0, y=PY0, w=aw_w, h=aw_h))

# 9. the old NOT RISING board, its chains and its bracket, painted out (as on the wide picture: tools/white-brick.py, refill)
brick = import_module("white-brick")
im, _ = brick.refill(im, (674, 310, 808, 448), (0, 200, 941, 548))
print("9. the old sign painted out")

# 10. the warmth, toward THE POST's twilight (tools/white-brick.py, cool): from the fascia down, as on the wide picture
im = brick.cool(im, top=738)
print("10. the shopfront's warmth matched to THE POST")

# 11. the white brick, clean white (tools/white-brick.py): the upstairs wall (the marquee's board with it) and the
#    thin strips of white wall at either end of the shopfront; not the lit window, the
#    marquee's bulbs (its frame: top, bottom, left, right) or the lamp
whiten = import_module("white-brick").whiten
im = whiten(im, walls=[(0, 0, 941, 738), (0, 738, 34, 1395), (898, 738, 941, 1395),
                       (PX0, PY0 - 4, PX1, PY0 + aw_h)],   # (and the awning's white stripes: "as crisp white as the brick", Kathi, Dec 17)
            keep=[(376, 276, 646, 545),
                  (190, 553, 806, 611), (190, 687, 806, 715), (190, 611, 236, 687), (760, 611, 806, 687),
                  (848, 515, 935, 630)])   # (the lamp: its lit glass only)
print("11. white brick: clean white")

# 12. save
pic = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB))
if len(sys.argv) > 1: pic.save(sys.argv[1])
phone = pic.resize((1080, round(H0 * 1080 / W0)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1, 40, 2))
phone.save(os.path.join(OUT, "winter-phone-stage.webp"), "WEBP", quality=80, method=6)
print("12. winter-phone-stage.webp", phone.size, os.path.getsize(os.path.join(OUT, "winter-phone-stage.webp")) // 1024, "KB")

"""
MAKE THE WINTER STAGE PICTURE          python3 tools/make-stage.py
(needs Python 3 with Pillow, numpy and OpenCV: pip install pillow numpy opencv-python-headless)

Kathi's snowy holiday picture of the shop with door 9 (tools/ref/winter-stage-ref.webp, 1312 x 1199, Dec 8, 2026)
is the winter street. From left to right: white door 9 under the NR canopy (Nebula 9), the red Speakeasy door 9 3/4,
the poster window, the Newsstand window, and black door 10 (THE POST).
This gets it ready to be the stage, in nine steps:

  1. The frozen flakes: the picture has falling snow painted in. The live snow (assets/snowfall.js)
     falls over it, so painted flakes would hang frozen in the air. They're painted out on the dark
     parts where they show (tools/clean-stage.py finds them; ZONES and KEEP below say where to look).
  2. The marquee: its painted words (NOW SOARING / FARIDA KHALAF) are wiped, leaving the clean striped
     board, so the real words from data.js (SIGNS and SOARING) can be set on it live and changed any time.
  3. The Newsstand window: the painted covers are made-up faces, not NOT RISING's features, so
     they're swapped for the dim bookshop behind the glass. The real covers are set on it live.
  4. The poster window: the painted poster is painted out to its plain black board; the live
     Best Storyteller poster (POSTERS in data.js) hangs over it, so a new poster never shows the old one behind it.
  5. The Speakeasy sign: SPEAK is the clear, bright part; EASY stays visible, just faded (Kathi, Nov 22).
  6. The old NOT RISING board and its bracket are painted out (the wall pieced back in from its own brick), because
     winter now hangs Kathi's own laser-cut metal sign, the same as the fall street's, live (Dec 17, coherence check).
  7. The warmth: the shopfront and the wet pavement cooled toward THE POST's twilight inside, the bulbs, lanterns
     and snow left as warm as they are (Dec 17, coherence check; tools/white-brick.py, cool).
  8. The white brick: clean white, like THE POST's white brick inside (Kathi, Dec 17): the pink and the grime
     taken out of the white walls, and the brick brought up a little (tools/white-brick.py says how).
  9. Saved as assets/img/storefront/winter-desk-stage.webp (1.5 times the picture's size, sharpened
     a little). Phones have their own tall picture, made by tools/make-phone-stage.py.

All positions are in the reference picture's own pixels (1312 x 1199), the same numbers as the
STAGES plan in storefront.js.
"""
import os, sys, numpy as np, cv2
from PIL import Image, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..")
sys.path.insert(0, HERE)
from importlib import import_module
clean = import_module("clean-stage")

REF = os.path.join(HERE, "ref", "winter-stage-ref.webp")   # her picture, saved without any loss
IMG = os.path.join(ROOT, "assets", "img")
OUT = os.path.join(IMG, "storefront")
W0, H0 = 1312, 1199

im = cv2.imread(REF)
assert im is not None and im.shape[:2] == (H0, W0), f"the reference picture should be {W0} x {H0}"

# 1. paint out the frozen flakes
ZONES = [   # where painted flakes show: x0, y0, x1, y1
    (75, 420, 1215, 520),     # the black fascia band (THE POST)
    (55, 505, 290, 650),      # the NR canopy over door 9
    (105, 655, 255, 748),     # door 9's dark transom
    (322, 668, 458, 1062),    # the Speakeasy transom and the red door
    (1078, 690, 1218, 1062),  # door 10 and its transom
    (1205, 100, 1312, 1170),  # the lamp post
    (333, 262, 1015, 412),    # the marquee's dark frame
    (548, 35, 828, 240),      # the upstairs window
    (515, 940, 1050, 1075),   # the panels under the shop windows
    (537, 682, 717, 928),     # the poster window's board
]
KEEP = [   # lettering and pictures never touched
    (505, 428, 868, 508),     # THE POST / 777 DAYDREAM ST.
    (375, 292, 970, 392),     # the marquee board (rebuilt in step 2)
    (145, 535, 210, 595),     # the NR monogram
    (168, 688, 206, 738),     # 9
    (330, 676, 450, 745),     # SPEAKEASY sign and 9 3/4
    (1128, 702, 1172, 742),   # 10
    (1108, 772, 1172, 898),   # the OPEN sign
    (1215, 240, 1305, 320),   # the lamp's glass
    (870, 70, 1002, 190),     # the NOT RISING hanging sign
]
mask, n = clean.find(im, ZONES, KEEP)
im = cv2.inpaint(im, mask, 4, cv2.INPAINT_TELEA)
print("1. painted flakes removed:", n)

# 2. the marquee: every row of the board is the same stripe all the way across, so each row of the words is
#    refilled with that row's own colour, blended from just left of the words to just right of them
a = im.astype(np.float32)
X0, X1, Y0, Y1 = 538, 822, 311, 386          # the words
for y in range(Y0, Y1):
    left = np.median(a[y, 506:534], axis=0)
    right = np.median(a[y, 826:854], axis=0)
    for x in range(X0, X1):
        t = (x - X0) / (X1 - X0)
        fill = left * (1 - t) + right * t
        edge = min(1, (x - X0) / 6, (X1 - 1 - x) / 6)      # blend in over the first and last 6 pixels
        a[y, x] = a[y, x] * (1 - edge) + fill * edge
rng = np.random.default_rng(7)
a[Y0:Y1, X0:X1] += rng.normal(0, 1.6, (Y1 - Y0, X1 - X0, 1))  # the board's fine grain, so the patch doesn't look too smooth
im = np.clip(a, 0, 255).astype(np.uint8)
print("2. marquee board cleared")

# 3. the Newsstand window: the bookshop behind the glass, out of focus and dim, where the painted covers were
#    (THE NEWSSTAND's arched lettering above them, y 685-715, stays)
NX0, NY0, NX1, NY1 = 775, 717, 1013, 932
shop = Image.open(os.path.join(OUT, "fall-desk-window-2.webp")).convert("RGB")
shop = shop.resize((NX1 - NX0, NY1 - NY0), Image.LANCZOS).filter(ImageFilter.GaussianBlur(4))
shop = cv2.cvtColor(np.asarray(shop), cv2.COLOR_RGB2BGR).astype(np.float32)
h, w = NY1 - NY0, NX1 - NX0
yy, xx = np.mgrid[0:h, 0:w]
# the window's own dark, warm inside (the darkest third of the gaps between the painted covers) sets the colour;
# the shelves of the shop behind show faintly through it, a little lighter in the middle, darker toward the corners
WALL = np.float32([8, 20, 34])               # (blue, green, red): a very dark warm brown
shop = WALL + (shop - shop.mean(axis=(0, 1))) * .2
vig = 1.25 - .55 * (((xx / w - .5) * 2) ** 2 + ((yy / h - .4) * 2) ** 2).clip(0, 1)[..., None]
shop = np.clip(shop, 0, 255) * vig
feather = np.clip(np.minimum.reduce([xx / 5, (w - 1 - xx) / 5, yy / 8, (h - 1 - yy) / 5]), 0, 1)[..., None]
part = im[NY0:NY1, NX0:NX1].astype(np.float32)
im[NY0:NY1, NX0:NX1] = np.clip(part * (1 - feather) + shop * feather, 0, 255).astype(np.uint8)
print("3. Newsstand window cleared for the real covers")

# 3b. (Dec 19) THE NEWSSTAND's arched gilt lettering: while the window shows a poster (POSTERS in data.js, the line
#     with newsWindow: true, today the Vol. 1 Global Launch poster), the lettering is painted out, so the window reads
#     as a poster window. The gilt letters are found by their colour (bright and warm against the dark glass) inside
#     LETTERS, widened a little to take their dark outline too, and filled in from the glass around them.
#     To bring the lettering back with the little Newsstand: NEWS_LETTERING = True, then run this again.
NEWS_LETTERING = False
LETTERS = (790, 686, 995, 723)                # x0, y0, x1, y1: around THE NEWSSTAND (its arch rises to y 690 in the middle)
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
    f += soft * np.random.default_rng(19).normal(0, 1.4, (im.shape[0], im.shape[1], 1))   # the glass's fine grain, so the patch isn't too smooth
    im = np.clip(f, 0, 255).astype(np.uint8)
    print("3b. THE NEWSSTAND lettering painted out (the window shows a poster)")

# 4. the poster window: the painted poster (its words and the book) goes back to the plain black board.
#    The board's own colour is taken from its edges, with a soft lift toward the bulbs at either side.
PX0, PY0, PX1, PY1 = 539, 684, 716, 927
f = im.astype(np.float32)
board = np.median(np.concatenate([f[PY0:PY1, PX0 - 2:PX0 + 2].reshape(-1, 3), f[PY0:PY1, PX1 - 2:PX1 + 2].reshape(-1, 3)]), axis=0)
board = np.full(3, min(float(board.mean()), 20), np.float32)   # neutral black: the glass's tint left out
ph, pw = PY1 - PY0, PX1 - PX0
yy, xx = np.mgrid[0:ph, 0:pw]
side = np.minimum(xx, pw - 1 - xx) / pw       # 0 at the sides, .5 in the middle
fill = board[None, None, :] * (1 + .35 * np.clip(.18 - side, 0, .18)[..., None] / .18)   # a touch lighter by the bulbs
fill = fill + rng.normal(0, 1.2, (ph, pw, 1))
edge = np.clip(np.minimum.reduce([xx / 4, (pw - 1 - xx) / 4, yy / 4, (ph - 1 - yy) / 4]), 0, 1)[..., None]
f[PY0:PY1, PX0:PX1] = f[PY0:PY1, PX0:PX1] * (1 - edge) + fill * edge
im = np.clip(f, 0, 255).astype(np.uint8)
print("4. poster window painted back to its black board")

# 5. the Speakeasy sign: SPEAK lit, EASY faded but readable. The glass is found by lifting the letters out
#    (a morphological opening); EASY and the right end of the swash under it are laid back at EASY_LEFT of their
#    strength, and SPEAK gets a warm glow, as if lit from behind.
SX0, SX1, SY0, SY1 = 332, 446, 679, 716
SPLIT = 398                                   # between the K of SPEAK and the E of EASY
EASY_LEFT = .38                               # how much of EASY's gilt is left (1 = as painted, 0 = gone)
f = im.astype(np.float32)
sign = f[SY0:SY1, SX0:SX1]
dark = cv2.morphologyEx(sign, cv2.MORPH_OPEN, np.ones((7, 7), np.uint8))
worn = dark + (sign - dark) * EASY_LEFT
ramp = np.clip((np.arange(SX0, SX1) - (SPLIT - 2)) / 4, 0, 1)[None, :, None]   # a 4-pixel blend at the split
sign = sign * (1 - ramp) + worn * ramp
b_, g_, r_ = sign[..., 0], sign[..., 1], sign[..., 2]
gilt = ((r_ > 120) & (r_ - b_ > 30)).astype(np.float32)
gilt[:, SPLIT - SX0 - 1:] = 0                 # SPEAK's letters only
gilt[SY1 - SY0 - 12:, :] = 0                  # not the swash
glow = cv2.GaussianBlur(gilt, (0, 0), 4)[..., None] * np.array([70, 150, 235], np.float32) * .6   # warm light (blue, green, red)
sign = sign + glow + gilt[..., None] * sign * .1
f[SY0:SY1, SX0:SX1] = sign
im = np.clip(f, 0, 255).astype(np.uint8)
print("5. Speakeasy sign: SPEAK lit, EASY faded")

# 6. the old NOT RISING board, its chains and its bracket, painted out: the wall pieced back in from its own brick
#    (tools/white-brick.py, refill). The live cut-metal sign hangs here instead (STAGES.winter.sign in storefront.js).
brick = import_module("white-brick")
im, _ = brick.refill(im, (864, 66, 1004, 200), (180, 20, 1200, 262))
print("6. the old sign painted out")

# 7. the warmth, toward THE POST's twilight (tools/white-brick.py, cool): from the fascia down
im = brick.cool(im, top=428)
print("7. the shopfront's warmth matched to THE POST")

# 8. the white brick, clean white (tools/white-brick.py): the upstairs wall (the marquee's board with it) and the
#    strips of white wall at either end of the shopfront; not the lit window, the marquee's
#    bulbs (its frame: top, bottom, left, right) or the lamp
whiten = import_module("white-brick").whiten
im = whiten(im, walls=[(0, 0, 1312, 428), (0, 428, 62, 1075), (1262, 428, 1312, 1075),
                       (290, 505, 1268, 645)],          # (and the awning's white stripes: "as crisp white as the brick", Kathi, Dec 17)
            keep=[(540, 30, 832, 240),
                  (333, 262, 1015, 316), (333, 394, 1015, 412), (333, 316, 388, 394), (960, 316, 1015, 394),
                  (1210, 210, 1312, 335)])   # (the lamp: its lit glass only)
print("8. white brick: clean white")

# 9. save
pic = Image.fromarray(cv2.cvtColor(im, cv2.COLOR_BGR2RGB))
if len(sys.argv) > 1: pic.save(sys.argv[1])    # (a full-size copy to check, if asked for)
desk = pic.resize((round(W0 * 1.5), round(H0 * 1.5)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.2, 45, 2))
desk.save(os.path.join(OUT, "winter-desk-stage.webp"), "WEBP", quality=80, method=6)
print("9. winter-desk-stage.webp", desk.size, os.path.getsize(os.path.join(OUT, "winter-desk-stage.webp")) // 1024, "KB")

"""PHOTOREAL PASS (Nov 30): the jukebox wall made to read like the hall's photograph.
  1. THE FLOOR: the hall's black terrazzo. The floor's own light (the jukebox's glow, the lanterns' and candles'
     reflections) is kept but deepened (the grey goes to charcoal, the bright streaks stay bright), then the site's own
     terrazzo chips (assets/img/post/obsidian-floor.webp, the room's floor) are laid in perspective: smaller and flatter
     toward the wall. Nothing standing on the floor is painted over.
  2. THE BRICK: worn whitewash like the hall's: grey patches where the whitewash has thinned, a little tone from face to
     face, and the fine roughness of real brick. Only on the white brick (never the paint, the jukebox, the sheepskin...).
  3. THE CAMERA: the hall's fine grain and its crispness (local contrast), over the whole picture.
Reads wall-assembled.png, writes wall-master.png."""
import cv2, numpy as np
from PIL import Image
TOP, FLOOR = 510, 2156
im = cv2.imread("wall-assembled.png").astype(np.float32); H, W = im.shape[:2]
rng = np.random.default_rng(2026)
def lab_of(x):
    l = cv2.cvtColor(np.clip(x, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
    return l[..., 0] * 100 / 255, l[..., 1] - 128, l[..., 2] - 128
L, A, B = lab_of(im); C = np.hypot(A, B)
def noise(sigma, seed):
    n = cv2.GaussianBlur(np.random.default_rng(seed).normal(0, 1, (H, W)).astype(np.float32), (0, 0), sigma)
    return n / (n.std() + 1e-6)

# ---------- 1. THE FLOOR ----------
OBJ = [(0, 200, 2205), (175, 905, 2200), (895, 1060, 2215), (1045, 1135, 2195), (1160, 1770, 2190), (3320, 3840, 2242)]
ys, xs = np.mgrid[0:H, 0:W]
zone = ys >= FLOOR - 4
objz = np.zeros((H, W), bool)
for x0, x1, base in OBJ: objz |= (xs >= x0) & (xs < x1) & (ys < base)
# (inside an object's footprint, only the floor between its legs: not wood, chrome, glass, fur or candlelight)
thing = (C > 16) | (L > 64)
thing[2150:2250, 3555:3690] |= L[2150:2250, 3555:3690] < 9            # (the café table's black foot)
fl_obj = cv2.erode((~thing & objz & zone).astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
fmask = (zone & ~objz) | fl_obj
fsoft = cv2.GaussianBlur(fmask.astype(np.float32), (0, 0), 1.0)
ramp = np.clip((ys - (FLOOR - 4)) / 8, 0, 1)                       # (eases in at the foot of the wall)
fsoft *= ramp
# its light, deepened: grey -> charcoal, the glow and reflections kept
LF = cv2.GaussianBlur(im, (0, 0), sigmaX=2.2, sigmaY=2.2)
LF2 = cv2.GaussianBlur(im, (0, 0), sigmaX=3, sigmaY=6)                # (the floor carried forward: smoother, blended in)
e = np.clip((ys - 2250) / 60, 0, 1)[..., None]
LF = LF * (1 - e) + LF2 * e
LF = cv2.GaussianBlur(LF, (0, 0), sigmaX=.1, sigmaY=4) * fsoft_pre[..., None] + LF * (1 - fsoft_pre[..., None]) if False else LF
deep = 255 * (LF / 255) ** 1.15                                       # (charcoal, as the hall's: base about 90-100 of 255)
# the chips, in perspective (the room's own terrazzo picture, repeated)
T = cv2.cvtColor(np.asarray(Image.open("/home/claude/thetradingpost/assets/img/post/obsidian-floor.webp").convert("RGB")), cv2.COLOR_RGB2GRAY).astype(np.float32)
t = np.clip((np.arange(H) - FLOOR) / (H - FLOOR), 0, 1)
ku = np.full_like(t, 1.15)                                          # texture pixels per picture pixel, across (no shear)
kv = ku / (.45 + .35 * t)                                           # ... and in depth (flatter toward the wall)
v = np.cumsum(kv); v -= v[FLOOR]
cx = W / 2
mapx = ((xs - cx) * ku[:, None] + 360).astype(np.float32); mapy = np.repeat(v[:, None], W, 1).astype(np.float32) + 100
chips = cv2.remap(T, mapx, mapy, cv2.INTER_AREA if False else cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
chip = np.clip((chips - 55) / 80, 0, 1)
chip *= np.clip(.8 + .2 * t, 0, 1)[:, None]                         # (a touch fainter toward the wall)
cval = np.clip(175 + .4 * deep, 0, 240)
floor = deep * (1 - .95 * chip[..., None]) + cval * .95 * chip[..., None]
floor *= (1 + .09 * noise(22, 21) + .05 * noise(6, 22))[..., None]   # (cloudy, like polished terrazzo)
floor += rng.normal(0, 1.6, floor.shape).astype(np.float32)        # (the terrazzo's own fine grain)
im = im * (1 - fsoft[..., None]) + floor * fsoft[..., None]

# ---------- 2. THE BRICK: worn whitewash ----------
fg = np.load("fg.npy")                                              # (what stands in front of the mural wall: mural.py)
reg = np.zeros((H, W), bool)
r0 = TOP + 20
reg[r0:FLOOR - 2, 1560:] = ~fg[20:FLOOR - 2 - TOP, 1560:]
reg[r0:TOP + 125, :1560] = True                                     # above NOW SOARING
reg[r0:TOP + 1380, :95] = True                                      # left of the Newsstand
juke = np.array([(1560, 522), (1595, 545), (1650, 582), (1712, 628), (1784, 722), (1810, 820), (1818, 900), (1815, 1000),
                 (1772, 1012), (1772, 1700), (1560, 1700), (1150, 1700), (1150, 520)], np.int32)
side = np.zeros((H, W), np.uint8); cv2.rectangle(side, (1095, TOP + 125), (1560, FLOOR - 2), 1, -1)
jm = np.zeros((H, W), np.uint8); cv2.fillPoly(jm, [juke + np.array([0, TOP])], 1)
reg |= side.astype(bool) & ~jm.astype(bool)
sb = np.zeros((H, W), bool); sb[TOP:TOP + 1769] = cv2.dilate(np.load("stand-brick.npy").astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
sb[TOP:TOP + 1769] |= np.load("stand-area.npy")
reg &= ~sb                                                          # (the Newsstand's brick: already the real brick photo)
ink = np.zeros((H, W), np.float32); ink[TOP:TOP + 1769] = np.load("ink-final.npy").astype(np.float32)
L, A, B = lab_of(im); C = np.hypot(A, B)
brick = reg & (L > 58) & (C < 20) & (ink < .15)
bsoft = cv2.GaussianBlur(brick.astype(np.float32), (0, 0), 1.2)
# (a) the joints: the render's thin reddish hairlines become grey, shadowed mortar, lit from above (the brick above each
#     joint casts a little shadow into it; the top edge of the brick below catches the light)
area = reg & (ink < .15) & (C < 26) & (L > 30)
asoft = cv2.GaussianBlur(area.astype(np.float32), (0, 0), 1.0)
g = cv2.cvtColor(np.clip(im, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
M = np.clip((cv2.GaussianBlur(g, (0, 0), 3.5) - g) / 14, 0, 1) * area
M = np.maximum(M, cv2.GaussianBlur(M, (0, 0), .9))                   # (a touch wider: joints are recessed, not lines)
down = np.roll(M, 2, axis=0); up = np.roll(M, -2, axis=0)
hi = np.clip(np.roll(M, 3, axis=0) - M, 0, 1)                        # (just below a joint: the lit top edge)
lo = np.clip(np.roll(M, -2, axis=0) - M, 0, 1)                       # (just above a joint: the brick's shaded underside)
shade = 1 - .26 * M - .07 * lo + .05 * hi
Lg = (im[..., 0] + im[..., 1] + im[..., 2]) / 3
im = np.where(area[..., None], im * (1 - .8 * M[..., None]) + Lg[..., None] * .8 * M[..., None], im)   # (joints neutral grey)
# (b) the brick's faces: the fine roughness of real painted brick, from the site's own white-brick photo
BT = cv2.cvtColor(np.asarray(Image.open("/home/claude/thetradingpost/assets/img/post/baked/brick-white.webp").convert("RGB")), cv2.COLOR_RGB2GRAY).astype(np.float32)
bt = BT - cv2.GaussianBlur(BT, (0, 0), 2.0)
bt = np.clip(bt, -14, 14) / (bt.std() + 1e-6)
tile = np.tile(bt, (H // bt.shape[0] + 1, W // bt.shape[1] + 1))[:H, :W]
# (c) a little wear: small grey flecks where the whitewash has chipped, more low on the wall, and a little tone from face
#     to face
height = np.clip((ys - TOP) / (FLOOR - TOP), 0, 1)
fleck = np.clip((noise(1.2, 3) + .6 * noise(6, 2) - (2.6 - .5 * height)) / .6, 0, 1)
tone = .02 * noise(12, 5)
mult = shade + .035 * tile + tone - .16 * fleck
wb = im * mult[..., None]
im = im * (1 - asoft[..., None]) + wb * asoft[..., None]
brick = area
# (d) under the black paint: the joints show through as grey, not reddish (the paint is neutral black)
pk = np.clip(ink * 1.5, 0, 1) * reg
Lg = (im[..., 0] + im[..., 1] + im[..., 2]) / 3
im = im * (1 - .85 * pk[..., None]) + Lg[..., None] * .85 * pk[..., None]

# ---------- 2c. ONE SHADE (Nov 30, Kathi: the Wishing Wall "the same shade as the newsstand") ----------
# The render's brick (the Wishing Wall, above the sign, beside the jukebox) is lifted to the brick round the Newsstand
# (the site's brick photo): its faces to the same brightness and tint, its wear marks and joints to the same contrast.
# Only brick moves: the black paint, and everything standing in front of the wall, keep their own shade.
TARGET_L, TARGET_A, TARGET_B, CONTRAST = 95.6, 1.5, 3.2, .72
lab = cv2.cvtColor(np.clip(im, 0, 255).astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
L2, A2, B2 = lab[..., 0] * 100 / 255, lab[..., 1] - 128, lab[..., 2] - 128
faces = reg & (L2 > 62) & (np.hypot(A2, B2) < 22) & (ink < .1)
def nb(x, m, sg):
    num = cv2.GaussianBlur(x * m, (0, 0), sg); den = cv2.GaussianBlur(m, (0, 0), sg)
    return num / np.maximum(den, 1e-4), den
fm = faces.astype(np.float32)
F, den = nb(L2, fm, 30); Fw, _ = nb(L2, fm, 120); F = np.where(den > .05, F, Fw)       # the faces' local brightness
Fa, _ = nb(A2, fm, 60); Fb, _ = nb(B2, fm, 60)
# how much of each pixel is brick: all of a face or a joint; none of the black paint (it keeps its shade)
brickness = np.clip((L2 - 38) / 22, 0, 1) * (1 - np.clip(ink * 2.5, 0, 1))
wgt = cv2.GaussianBlur((reg.astype(np.float32) * brickness), (0, 0), .8)
Ln = TARGET_L + (L2 - F) * CONTRAST
An = A2 + (TARGET_A - Fa) * np.clip(1 - (np.hypot(A2, B2) - 14) / 14, 0, 1)            # (a warm bulb glow keeps some warmth)
Bn = B2 + (TARGET_B - Fb) * np.clip(1 - (np.hypot(A2, B2) - 14) / 14, 0, 1)
L3 = L2 * (1 - wgt) + Ln * wgt; A3 = A2 * (1 - wgt) + An * wgt; B3 = B2 * (1 - wgt) + Bn * wgt
# the paint on lifted brick: its soft edges blend into the new shade, its solid core stays black
im = cv2.cvtColor(np.clip(np.dstack([L3 * 255 / 100, A3 + 128, B3 + 128]), 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)

# ---------- 3. THE CAMERA ----------
blur6 = cv2.GaussianBlur(im, (0, 0), 6)
im = im + .16 * (im - blur6)                                        # (crispness: the hall's local contrast)
lum_grain = rng.normal(0, 3.1, (H, W)).astype(np.float32)
im += cv2.GaussianBlur(lum_grain, (0, 0), .55)[..., None]          # (fine sensor grain, as in the hall)
cv2.imwrite("wall-master.png", np.clip(im, 0, 255).astype(np.uint8))
np.save("brickmask.npy", brick)
print("floor px", int(fmask.sum()), "brick px", int(brick.sum()))

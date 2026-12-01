"""THE WISHING WALL on the new jukebox wall: the render's made-up wishes and cowboy come off the brick, and the real
mural (assets/img/post/room/wall.webp) goes on, block by block, where the render painted each one (wall2ren.json)."""
import cv2, numpy as np, json
from blocks import BLOCKS
FLOOR = 1646
im = cv2.imread("base-master.png").astype(np.float32); H, W = im.shape[:2]
lab = cv2.cvtColor(im.astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32)
L = lab[..., 0]*100/255; a = lab[..., 1]-128; b = lab[..., 2]-128; ch = np.hypot(a, b)
IR = np.load("render-ink.npy").astype(np.float32)

# 1. WHAT'S IN FRONT OF THE WALL (the jukebox, the garland and bow, vines, chairs, table, candle, plant): kept as drawn.
#    The wall is neutral: white brick (lamplit brick is warm but never green or red) and black paint.
wallish = ((L > 52) & (ch < 30) & (a < 12) & (a > -6)) | (ch < 13)
fg = ~wallish
fg = cv2.morphologyEx(fg.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3,3), np.uint8))      # (stray coloured specks on brick)
fg = cv2.morphologyEx(fg, cv2.MORPH_CLOSE, np.ones((7,7), np.uint8))                        # (whole leaves, whole chair rails)
fg[FLOOR-4:] = 1                                                                            # the floor
fg[1365:, 3560:3668] = 1                                                                    # the café table's black pole and base
fg[1100:, 3640:] = 1                                                                        # the plant, its basket, the far chair
fg[1456:, 3290:3700] = 1                                                                    # below the letters: only chairs and brick
# the near chair's back, traced (its dark shading looks just like the paint behind it)
chair = np.zeros((H, W), np.uint8)
rail = np.array([(3322,1302),(3342,1300),(3372,1305),(3397,1313),(3418,1324),(3436,1341),(3451,1361),(3461,1385),(3467,1417),
                 (3470,1460),(3472,1500),(3456,1500),(3455,1460),(3453,1420),(3448,1389),(3439,1366),(3425,1348),(3404,1333),
                 (3372,1324),(3338,1328),(3322,1322)], np.int32)
cv2.fillPoly(chair, [rail], 1)
for pts, w in (([(3335,1320),(3352,1355),(3368,1392),(3380,1430),(3388,1467),(3393,1500)], 17),     # left post
               ([(3348,1322),(3362,1350),(3378,1380),(3390,1410),(3396,1440),(3397,1475)], 13),     # the inner bend
               ([(3405,1332),(3407,1380),(3409,1420),(3410,1460),(3412,1500)], 16)):                 # the middle spindle
    cv2.polylines(chair, [np.array(pts, np.int32)], False, 1, w)
chair = cv2.dilate(chair, np.ones((3,3), np.uint8))
fg = fg | chair
fg[:, :1560] = 1                                                                            # (left of the mural: not touched here)
juke = np.array([(1560, 522), (1595, 545), (1650, 582), (1712, 628), (1784, 722), (1810, 820), (1818, 900), (1815, 1000),
                 (1772, 1012), (1772, 1700), (1560, 1700)], np.int32)                         # the jukebox and its garland
jm = np.zeros((H, W), np.uint8); cv2.fillPoly(jm, [juke], 1); fg = fg | jm
# the long garland along the top: everything above its lowest needles (column by column) stays as drawn
top = fg[:360].astype(np.uint8)
n_, lbl, st_, _ = cv2.connectedComponentsWithStats(top, connectivity=8)
hang = np.isin(lbl, [i for i in range(1, n_) if st_[i, 1] == 0])                           # (only what hangs from the top)
low = np.array([np.nonzero(hang[:, x])[0].max() if hang[:, x].any() else 0 for x in range(W)], np.float32)
low = cv2.dilate(low[None, :], np.ones((1, 15), np.uint8))[0]                               # (the tips between needles too)
fg[np.arange(H)[:, None] < (low[None, :] + 8)] = 1
fg = fg.astype(bool)
cv2.imwrite("/home/claude/crops/fg-mask.jpg", cv2.resize((fg*255).astype(np.uint8)[0:1769, 1500:3840], None, fx=.4, fy=.4))

# 2. THE RENDER'S OWN PAINT, to take off
E = (IR > .06) & ~fg
E = cv2.dilate(E.astype(np.uint8), cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (7,7))).astype(bool) & ~fg
src_ok = ~E & ~fg & (L > 50)
src_ok = cv2.erode(src_ok.astype(np.uint8), np.ones((3,3), np.uint8)).astype(bool)
src_ok[:110] = False

# 3. BRICK BACK IN: each hidden pixel takes the brick from the same row a brick or more along (the mortar lines stay
#    straight), or failing that a course or more up/down; the light is matched to where it lands (low + high split).
def nblur(img, m, s):
    num = cv2.GaussianBlur(img*m[..., None], (0,0), s); den = cv2.GaussianBlur(m.astype(np.float32), (0,0), s)[..., None]
    return num / np.maximum(den, 1e-4), den[..., 0]
LF, den = nblur(im, src_ok.astype(np.float32), 14)
LFw, _ = nblur(im, src_ok.astype(np.float32), 60)
LF = np.where((den > .02)[..., None], LF, LFw)
HF = im - LF
out = im.copy(); todo = E.copy()
cands = []
for k in range(1, 26):
    for sgn in (1, -1): cands.append((sgn*int(round(41.5*k)), 0.0))
for k in range(1, 9):
    for sgn in (1, -1):
        for dx in (0, 21, -21): cands.append((dx, sgn*21.4*k))
ys, xs = np.nonzero(todo); print("pixels to fill", len(xs))
filled = np.zeros(len(xs), bool)
for dx, dy in cands:
    rem = ~filled
    if not rem.any(): break
    sx = xs[rem] + dx; sy = ys[rem] + dy
    ok = (sx >= 0) & (sx < W) & (sy >= 0) & (sy < H - 1)
    syi = np.clip(np.round(sy).astype(int), 0, H-1); sxi = np.clip(sx, 0, W-1)
    ok &= src_ok[syi, sxi]
    if dy % 1:   # sub-pixel rows: both rows must be good brick
        y0 = np.clip(np.floor(sy).astype(int), 0, H-2); ok &= src_ok[y0, sxi] & src_ok[y0+1, sxi]
    idx = np.nonzero(rem)[0][ok]
    if not len(idx): continue
    sy2 = sy[ok]; sx2 = sxi[ok]; y0 = np.floor(sy2).astype(int); f = (sy2 - y0)[:, None]
    hf = HF[y0, sx2]*(1-f) + HF[np.minimum(y0+1, H-1), sx2]*f
    out[ys[idx], xs[idx]] = LF[ys[idx], xs[idx]] + hf
    filled[idx] = True
left = ~filled; print("left after copying", int(left.sum()))
if left.any():
    m = np.zeros((H, W), np.uint8); m[ys[left], xs[left]] = 255
    out = cv2.inpaint(np.clip(out, 0, 255).astype(np.uint8), m, 5, cv2.INPAINT_TELEA).astype(np.float32)
# soften the very edge of each filled patch into its surroundings
soft = cv2.GaussianBlur(E.astype(np.float32), (0,0), 1.0)[..., None]
sm = cv2.GaussianBlur(out, (0,0), .6)
out = np.where(E[..., None], out*(1-.35) + sm*.35, out)
cv2.imwrite("erased.png", np.clip(out, 0, 255).astype(np.uint8))

# 4. THE REAL MURAL, painted on: black paint over the brick (a little of the brick's own shading shows through it),
#    never over anything in front of the wall
A = np.load("wall-ink.npy").astype(np.float32); T = json.load(open("wall2ren.json"))
ink = np.zeros((H, W), np.float32)
for k, (x0,y0,x1,y1) in BLOCKS.items():
    src = np.zeros_like(A); src[y0:y1, x0:x1] = A[y0:y1, x0:x1]
    if k == "cowboy":
        for kk, (p0,q0,p1,q1) in BLOCKS.items():
            if kk != "cowboy": src[q0:q1, p0:p1] = 0
    t = T[k]; M = np.float32([[t["s"],0,t["tx"]],[0,t["s"],t["ty"]]])
    ink = np.maximum(ink, cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_AREA))
keep = cv2.GaussianBlur((~fg).astype(np.float32), (0,0), .8)
ink *= keep; ink[FLOOR-2:] = 0
np.save("ink-final.npy", ink.astype(np.float16))
# (Nov 30, photoreal pass) the paint follows the brick, as stencil spray does in the hall: the recessed mortar joints
# take less paint (the brick's lines show through the letters), the paint carries the brick's own relief, and the
# spray is a little uneven
g = cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
mortar = np.clip((cv2.GaussianBlur(g, (0, 0), 4) - g) / 22, 0, 1)
rng = np.random.default_rng(11)
spray = cv2.GaussianBlur(rng.normal(0, 1, (H, W)).astype(np.float32), (0, 0), 1.6); spray /= spray.std() + 1e-6
ink = ink * np.clip(1 - .5 * mortar, 0, 1) * np.clip(.93 + .05 * spray, 0, 1)
relief = np.clip(out - cv2.GaussianBlur(out, (0, 0), 2.5), -30, 30)
paint = 12 + out * .07 + relief * .55
res = out*(1 - ink[..., None]) + paint*ink[..., None]
np.save("fg.npy", fg)
cv2.imwrite("mural.png", np.clip(res, 0, 255).astype(np.uint8))
print("ok")

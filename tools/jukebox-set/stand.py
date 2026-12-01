"""THE NEWSSTAND, IDENTICAL TO THE HALL'S (Nov 30, Kathi: "i want the covers identical").
The render's dark wooden case comes out; the real Newsstand goes on the white brick in its place, made from the very
picture the hall's stand was made from (tools/ref/newsstand-front.webp: the stand the site's recipe builds): the 20
card stacks, their ISSUE tags, the 01-20 / 21-40 / MEMOIRS tabs, the glass panel and its shelf lines, at the stand's
real proportions (1200 x 1545), scaled to run from just under the awning down behind the bench (as in the hall,
where the bench stands in front of the bottom row), centred under the awning. Behind it: the wall's own brick (copied
from the same rows of the cleaned wall, so its courses line up with the brick around it). Round it: a frame of globe
bulbs, as in the hall. The render's NOW SOARING sign and awning, the bench and sheepskin, the lanterns, the basket and
the monstera stay exactly as drawn. Reads mural.png and erased.png; writes news.png, stand.json, stand-brick.npy."""
import cv2, numpy as np, json
REF = "/home/claude/thetradingpost/tools/ref/newsstand-front.webp"
im = cv2.imread("mural.png").astype(np.float32); H, W = im.shape[:2]
er = cv2.imread("erased.png").astype(np.float32)
base = cv2.imread("base-master.png")
lab = cv2.cvtColor(base, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255; A = lab[..., 1] - 128; B = lab[..., 2] - 128; C = np.hypot(A, B)
ys, xs = np.mgrid[0:H, 0:W]

# ---------- where: the flat stand's frame (its corner bulbs) onto the wall ----------
FT, FB, FL, FR = 1003.9, 2549.5, 110.1, 1311.0               # the flat picture's frame (corner bulbs)
Y0, Y1 = 578.0, 1626.0                                       # under the awning ... behind the bench
s = (Y1 - Y0) / (FB - FT)
X0 = 585.0 - (FR - FL) * s / 2                               # centred under the awning (x 95-1075)
X1 = X0 + (FR - FL) * s
M = np.float32([[s, 0, X0 - FL * s], [0, s, Y0 - FT * s]])
print("scale", round(s, 4), "frame", round(X0), round(Y0), round(X1), round(Y1))
def put(img, interp=cv2.INTER_LINEAR):                       # flat -> wall, shrunk properly first (no shimmer)
    k = cv2.resize(img, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
    M2 = np.float32([[1, 0, X0 - FL * s], [0, 1, Y0 - FT * s]])
    return cv2.warpAffine(k, M2, (W, H), flags=interp, borderMode=cv2.BORDER_CONSTANT, borderValue=0)

# ---------- 1. the area that changes, and what stands in front of it ----------
aw = np.load("awning_bottom.npy")
awb = np.full(W, 549)
seg = aw[95:1076].astype(np.int32)
awb[95:1076] = np.array([int(np.median(seg[max(0, i - 2):i + 3])) for i in range(len(seg))]) + 1   # (smoothed: a 5-wide median)
R = (xs >= 0) & (xs <= 1100) & (ys >= awb[np.clip(xs, 0, W - 1)]) & (ys < 1646)
fg = np.zeros((H, W), bool)
for (a0, b0, a1, b1) in [(0, 1412, 98, 1700), (58, 1488, 168, 1700), (880, 1488, 1052, 1700), (982, 1478, 1140, 1652)]:   # lanterns, basket
    fg[b0:b1, a0:a1] = True
bench = np.zeros((H, W), bool); bench[1486:1660, 136:906] = True
fur = (L > 64) & (C < 32); wood = (C > 15) & (ys > 1514)
fg |= bench & (fur | wood)
hue_green = (A < -4) & (B < 2.4 * (-A))                     # (leaf green, not the yellow of a bulb's ring)
plant = hue_green & (C > 9) & (ys > 1240)                    # the monstera, and any vine or garland leaf
leaf = ((A < -6) & (C > 10)) | ((A > 18) & (B < 30) & (L < 60))
green = hue_green & (C > 10)
berry = (A > 22) & (L < 66)
fg |= plant | (green & (xs > 1040)) | (green & (xs < 90)) | (berry & (xs > 1072)) | ((L < 40) & (xs < 70) & (ys < 1400))
fg = cv2.morphologyEx(fg.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((5, 5), np.uint8)).astype(bool)
fg = cv2.morphologyEx(fg.astype(np.uint8), cv2.MORPH_OPEN, np.ones((3, 3), np.uint8)).astype(bool)
fgs = cv2.GaussianBlur(fg.astype(np.float32), (0, 0), .8)
Rs = cv2.GaussianBlur(R.astype(np.float32), (0, 0), 6) * R + R * 0                 # (eased at its left and right edges)
Rs = np.where(R, np.clip(cv2.GaussianBlur(R.astype(np.float32), (0, 0), 9) * 2 - 1, 0, 1), 0)
Rs[:, :40] = R[:, :40]                                        # (the picture's own edge: no seam to hide)
Rs[ys < 560] = R[ys < 560]                                   # (hard under the awning: the case shows between scallops)
Rs[ys > 1600] = R[ys > 1600]
use = Rs * (1 - fgs)

# ---------- 2. the brick behind it: the site's own white-brick photo (the brick the hall's stand sits on), each course
#      locked onto the wall's own mortar lines (so the courses run straight on into the brick round it), lit like the
#      wall's brick beside the stand ----------
from PIL import Image
T = cv2.cvtColor(np.asarray(Image.open("/home/claude/thetradingpost/assets/img/post/baked/brick-white.webp").convert("RGB")), cv2.COLOR_RGB2BGR).astype(np.float32)
T = cv2.GaussianBlur(T, (0, 0), .6)                              # (it's shrunk about 1.3x: no shimmer)
TH_, TW_ = T.shape[:2]; TP = 28.0                                # the photo: a course every 28 px, 20 to a tile
tg = T.mean(2); tprof = tg.mean(1) - cv2.GaussianBlur(tg.mean(1).reshape(-1, 1), (0, 0), 5).ravel()
tph = min(np.arange(0, TP, .25), key=lambda f: tprof[np.round(np.arange(f, TH_ - 1, TP)).astype(int)].mean())
co = json.load(open("courses.json")); p = co["p"]
gE = cv2.cvtColor(er.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
prof = np.median((gE - cv2.GaussianBlur(gE, (0, 0), 5))[:, 1850:3500], axis=1)
Wm = []
for y in np.arange(co["y0"] - 5 * p, 1700, p):                  # each of the wall's mortar lines, found to the pixel
    yi = int(round(y))
    if 6 <= yi < H - 6: Wm.append(yi - 4 + int(np.argmin(prof[yi - 4:yi + 5])) if 500 < yi < 1660 else y)
Wm = np.array(Wm, np.float32)
k = np.interp(np.arange(H), Wm, np.arange(len(Wm)), left=None, right=None)
k = np.where(np.arange(H) < Wm[0], (np.arange(H) - Wm[0]) / p, k)
k = np.where(np.arange(H) > Wm[-1], len(Wm) - 1 + (np.arange(H) - Wm[-1]) / p, k)
ty = (tph + k * TP) % TH_                                         # the photo's row for each of the wall's rows
sx = TP / p
mapx = ((xs * sx + 137) % TW_).astype(np.float32); mapy = np.repeat(ty[:, None], W, 1).astype(np.float32)
tex = cv2.remap(T, mapx, mapy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
tl = tex.mean(2); detail = tl / cv2.GaussianBlur(tl, (0, 0), 25)          # the photo's relief, around 1
# its light: the wall's own brick colour beside the stand (left edge and right, row by row, smooth), blended across
def strip(x0, x1):
    pl = base[:, x0:x1].astype(np.float32); ok = ~((A[:, x0:x1] < -4) & (C[:, x0:x1] > 8)) & (L[:, x0:x1] > 55)
    col = np.array([np.median(pl[y][ok[y]], 0) if ok[y].sum() > 5 else np.array([np.nan] * 3) for y in range(H)])
    for c in range(3):
        v = col[:, c]; good = ~np.isnan(v); col[:, c] = np.interp(np.arange(H), np.nonzero(good)[0], v[good])
    return cv2.GaussianBlur(col.astype(np.float32).reshape(H, 1, 3), (0, 0), sigmaX=.1, sigmaY=40).reshape(H, 3)
cl, cr = strip(1880, 1990), strip(1104, 1146)                 # (left: the plain wall past the jukebox, row by row)
t = np.clip((xs - 1000) / 110.0, 0, 1)[..., None] ** 1.5      # (the jukebox's amber only right beside it)
light = cl[:, None, :] * (1 - t) + cr[:, None, :] * t
# the relief as strong as the wall's own (its brick faces and joints), measured on clean wall
rel_wall = float((gE - cv2.GaussianBlur(gE, (0, 0), 25))[1460:1630, 1900:3000].std() / gE[1460:1630, 1900:3000].mean())
rel_tex = float((detail - 1).std()); amp = rel_wall / rel_tex
brick = light * (1 + amp * (detail[..., None] - 1)) * 1.04
print("brick: courses locked on", len(Wm), "mortar lines; relief x", round(amp, 2))
out = im * (1 - use[..., None]) + brick * use[..., None]

# ---------- 3. the real stand's parts, from the flat picture ----------
F = cv2.imread(REF).astype(np.float32)
Fg = cv2.cvtColor(F.astype(np.uint8), cv2.COLOR_BGR2GRAY)
geo = json.load(open("flat-geom.json"))
parts = np.zeros(Fg.shape, np.float32); cards_only = np.zeros(Fg.shape, np.float32)
darkF = (Fg < 70).astype(np.uint8)
for (x, y, w, h, _) in geo["cards"]:
    sub = darkF[y - 2:y + h + 2, x - 2:x + w + 2].copy()
    ff = sub.copy(); mask = np.zeros((sub.shape[0] + 2, sub.shape[1] + 2), np.uint8)
    cv2.floodFill(ff, mask, (0, 0), 2)                           # (the brick round it)
    sil = (ff != 2).astype(np.float32)                           # the stack's whole outline, its photo included
    sil = cv2.morphologyEx(sil, cv2.MORPH_OPEN, np.ones((3, 3), np.uint8))
    parts[y - 2:y + h + 2, x - 2:x + w + 2] = np.maximum(parts[y - 2:y + h + 2, x - 2:x + w + 2], sil)
    cards_only[y - 2:y + h + 2, x - 2:x + w + 2] = np.maximum(cards_only[y - 2:y + h + 2, x - 2:x + w + 2], sil)
TAGS = [t for t in geo["tags"] if t[1] > 1300]
for (x, y, w, h, _) in TAGS: parts[y:y + h, x:x + w] = 1; cards_only[y:y + h, x:x + w] = np.maximum(cards_only[y:y + h, x:x + w], .7)
for (x, y, w, h) in [(136, 1045, 97, 41), (245, 1045, 97, 41), (1124, 1045, 160, 41)]:   # the tabs (with their light rim), and MEMOIRS' little diamond
    parts[y:y + h, x:x + w] = 1
partsW = np.clip(put(parts), 0, 1); shadowsrc = np.clip(put(cards_only), 0, 1)
FW = put(F)
# the shadows they cast on the brick (soft, below and a little right, as in the flat picture)
sh = .42 * np.roll(np.roll(cv2.GaussianBlur(shadowsrc, (0, 0), 4.5), 4, 0), 2, 1) + .25 * np.roll(cv2.GaussianBlur(shadowsrc, (0, 0), 1.2), 1, 0)
inside = use > .5
out = np.where(inside[..., None], out * (1 - sh[..., None] * (1 - partsW[..., None])), out)
# the glass: the panel's edges and the shelf under each row (fine cool lines, a hairline of light above each)
def hline(y, xa, xb):
    Y = Y0 + (y - FT) * s; a = X0 + (xa - FL) * s; b = X0 + (xb - FL) * s
    return Y, int(round(a)), int(round(b))
glass = np.zeros((H, W), np.float32); shine = np.zeros((H, W), np.float32)
for yy, xa, xb in [(1090.5, 122, 1297), (2539, 122, 1297), (1433.5, 192, 1226), (1771, 192, 1226), (2109, 192, 1226), (2446, 192, 1226)]:
    Y, a, b = hline(yy, xa, xb); yi = int(Y)
    glass[yi, a:b] = 1 - (Y - yi); glass[yi + 1, a:b] = Y - yi + .3; shine[yi - 1, a:b] = .6
for xx in (122.5, 1297):
    Xv = X0 + (xx - FL) * s; xi = int(Xv); ya = int(Y0 + (1090.5 - FT) * s); yb = int(Y0 + (2539 - FT) * s)
    glass[ya:yb, xi] = 1 - (Xv - xi); glass[ya:yb, xi + 1] = Xv - xi + .3; shine[ya:yb, xi - 1] = .5
glass = np.clip(glass, 0, 1) * (1 - partsW) * use; shine = np.clip(shine, 0, 1) * (1 - partsW) * use
cool = np.array([.97, .93, .89], np.float32)                 # (BGR: a cool, slightly darker line)
out = out * (1 - glass[..., None]) + out * cool * glass[..., None]
out = out + (255 - out) * .35 * shine[..., None]
# the parts themselves (opaque), lit like the wall round them (the flat picture is evenly lit and a touch bright)
lit = FW * .94
a_ = partsW * use
out = out * (1 - a_[..., None]) + lit * a_[..., None]

# ---------- 4. the frame of globe bulbs (left, top and right; its foot is behind the bench) ----------
def bulb_sprite(r=15, glow=56, S=4):
    """a lit globe bulb drawn like the NOW SOARING sign's: a big white-hot centre, a saturated yellow-to-orange ring,
    a thin dark socket shadow at the lower right, and a warm halo on the brick"""
    n = 2 * glow + 1; yy, xx = (np.mgrid[0:n * S, 0:n * S] / S - glow).astype(np.float32)
    d = np.hypot(xx, yy)
    g = np.exp(-(d / (glow * .36)) ** 2) * .9 + np.exp(-(d / (glow * .85)) ** 2) * .2
    sh = np.clip(r + 2.2 - np.hypot(xx - 2.2, yy - 2.6), 0, 1) * (1 - np.clip(r + .5 - d, 0, 1))   # the socket's shadow
    globe = np.maximum(np.clip(r + .5 - d, 0, 1), sh * .85)
    t = np.clip(d / r, 0, 1)
    ring = np.stack([np.full_like(t, 0), 215 - 95 * t ** 1.4, 255 - 15 * t], -1)      # (BGR) yellow -> orange
    core = np.clip((r * .56 - d) / (r * .12), 0, 1)                                   # the white-hot centre (soft edge)
    col = ring * (1 - core[..., None]) + np.array([242, 250, 255]) * core[..., None]
    col = np.where(((sh > 0) & (d > r))[..., None], np.array([10, 25, 60], np.float32), col)
    sm = lambda x: cv2.resize(x.astype(np.float32), (n, n), interpolation=cv2.INTER_AREA)
    return sm(g), sm(globe), sm(col)
G, Gl, Gc = bulb_sprite()
gw = np.array([70, 170, 255], np.float32)                    # (BGR) the glow's warm light
bulbs = []
nx = 10; for_top = [(X0 + (X1 - X0) * i / nx, Y0) for i in range(nx + 1)]
step = (X1 - X0) / nx
side = [Y0 + step * k for k in range(1, 30) if Y0 + step * k < 1600]
bulbs = for_top + [(X0, y) for y in side] + [(X1, y) for y in side]
glow_l = np.zeros((H, W), np.float32); globe_a = np.zeros((H, W), np.float32); globe_c = np.zeros((H, W, 3), np.float32)
R_ = G.shape[0] // 2
for (bx, by) in bulbs:
    xi, yi = int(round(bx)), int(round(by))
    sl = (slice(yi - R_, yi + R_ + 1), slice(xi - R_, xi + R_ + 1))
    glow_l[sl] = np.maximum(glow_l[sl], G)
    a = np.maximum(globe_a[sl], Gl); upd = Gl > globe_a[sl]
    globe_c[sl] = np.where(upd[..., None], Gc, globe_c[sl]); globe_a[sl] = a
vis = 1 - fgs                                                # (nothing in front of the bench is lit or covered)
ga_ = np.clip(glow_l * .75, 0, 1)[..., None] * vis[..., None]            # (on white brick a halo tints it warm)
out = out * (1 - ga_) + np.minimum(out, 255) * (gw / 255) * ga_ + 18 * ga_
ga = globe_a * vis
out = out * (1 - ga[..., None]) + globe_c * ga[..., None]
cv2.imwrite("news.png", np.clip(out, 0, 255).astype(np.uint8))

# ---------- what the later steps need ----------
cardsW = []
for (x, y, w, h, _) in geo["cards"]:
    cardsW.append([round(X0 + (x - FL) * s), round(Y0 + (y - FT) * s), round(X0 + (x + w - FL) * s), round(Y0 + (y + h - FT) * s)])
panel = [round(X0 + (122.5 - FL) * s), round(Y0 + (1090.5 - FT) * s), round(X0 + (1297 - FL) * s), round(Y0 + (2539 - FT) * s)]
json.dump({"cards": cardsW, "panel": panel, "frame": [round(X0), round(Y0), round(X1), round(Y1)], "bulbs": [[round(x), round(y)] for x, y in bulbs]}, open("stand.json", "w"))
np.save("stand-brick.npy", (use > .5) & (partsW < .05) & (globe_a < .05))
np.save("stand-area.npy", use > .02)
print("ok:", len(bulbs), "bulbs; cards", cardsW[0], "...", cardsW[-1])

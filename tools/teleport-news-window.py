"""
THE TELEPORTING PICTURES GET THE NEWSSTAND WINDOW AS IT IS NOW      python3 tools/teleport-news-window.py
(needs Python 3 with Pillow, numpy and OpenCV: pip install pillow numpy opencv-python-headless)

(Dec 19) The black-and-white "Teleporting" pictures (assets/img/storefront/winter-desk-bw.webp and winter-phone-bw.webp)
show the street for a moment while the colour one loads. They were taken with the little Newsstand in its window.
While that window hangs a poster instead (POSTERS in data.js, newsWindow: true; the Vol. 1 Global Launch poster),
this lays the street picture's own window (tools/make-stage.py and make-phone-stage.py, without THE NEWSSTAND's
lettering) into them, in black and white, empty like the poster window next door: the posters themselves are set live,
so both windows wait empty for a blink and then their posters appear.

How: the black-and-white picture's own greys are matched to the colour picture's brightness from the shopfront around
the windows (a lookup from one to the other), then only the Newsstand window's glass is replaced, blended in at its
edges. Everything else in the picture stays as it is.
To undo (the little Newsstand back): restore the two pictures from before Dec 19 from the repo's history.
"""
import os, numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__))
PICS = os.path.join(HERE, "..", "assets", "img", "storefront")

# name, the street picture's own width in plan units (STAGES in storefront.js), the glass to replace, the area to match greys from
JOBS = [
    ("desk", 1312, (777, 681, 1012, 934), (500, 620, 1060, 960)),
    ("phone", 941, (547, 964, 754, 1248), (330, 900, 770, 1270)),   # (to x 754: the glass shelves ran a little past the glass)
]

for name, ref, (x0, y0, x1, y1), (fx0, fy0, fx1, fy1) in JOBS:
    bw_path = os.path.join(PICS, f"winter-{name}-bw.webp")
    bw = cv2.imread(bw_path)
    st = cv2.imread(os.path.join(PICS, f"winter-{name}-stage.webp"))
    h, w = bw.shape[:2]
    st = cv2.resize(st, (w, h), interpolation=cv2.INTER_AREA)
    k = w / ref                                                   # plan units to this picture's pixels
    X0, Y0, X1, Y1 = (round(v * k) for v in (x0, y0, x1, y1))
    FX0, FY0, FX1, FY1 = (round(v * k) for v in (fx0, fy0, fx1, fy1))
    lum = cv2.cvtColor(st, cv2.COLOR_BGR2GRAY)
    grey = bw[..., 1]
    # the lookup: for each brightness in the colour picture, the black-and-white picture's typical grey
    use = np.zeros((h, w), bool); use[FY0:FY1, FX0:FX1] = True; use[Y0 - 4:Y1 + 4, X0 - 4:X1 + 4] = False
    L, G = lum[use].astype(int), grey[use].astype(int)
    lut = np.full(256, np.nan)
    for v in range(256):
        sel = G[L == v]
        if len(sel) >= 6: lut[v] = np.median(sel)
    known = ~np.isnan(lut)
    lut = np.interp(np.arange(256), np.flatnonzero(known), lut[known])
    lut = np.maximum.accumulate(cv2.GaussianBlur(lut.reshape(1, -1).astype(np.float32), (0, 0), 3).ravel())   # smooth, and never darker for brighter
    new = lut[lum[Y0:Y1, X0:X1]].astype(np.float32)
    ph, pw = Y1 - Y0, X1 - X0
    yy, xx = np.mgrid[0:ph, 0:pw]
    edge = np.clip(np.minimum.reduce([xx / 3, (pw - 1 - xx) / 3, yy / 3, (ph - 1 - yy) / 3]), 0, 1)
    old = grey[Y0:Y1, X0:X1].astype(np.float32)
    out = np.clip(old * (1 - edge) + new * edge, 0, 255).astype(np.uint8)
    bw[Y0:Y1, X0:X1] = out[..., None]
    cv2.imwrite(bw_path, bw, [cv2.IMWRITE_WEBP_QUALITY, 80])
    print(name, "Newsstand window laid in:", (X0, Y0, X1, Y1), os.path.getsize(bw_path) // 1024, "KB")

"""Kathi's face and beanie at THE BAR, taken from her Nebula Cafe picture (same painted style, her approved likeness).
  1. points: eyes, mouth corners, nose tip, chin, read off both pictures by hand
  2. fit: one move-turn-resize (no stretching, so her proportions stay hers) that lays the cafe face on the bar face
  3. colour: the cafe face takes on the bar's light (Lab mean and spread, then the bar's broad shading)
  4. blend: a soft-edged mask over the face only (under the beanie rim, inside the cheeks, clear of her hand)
  4b. the beanie: the Nebula beanie (green rib knit, round red patch front and centre) comes with the same fit, so it
      sits exactly where her head is, and gets the same change of light her face got (cafe daylight to bar lamplight).
      The bar's beanie is a little wider on the left, so first the old knit is dyed the Nebula green (Lab mean and
      spread), then the Nebula beanie goes on top. The headphones (band and both ear cups) stay the bar's.
  5. every width the site uses: bar-1800/2700/3600.webp (WebP, quality 85, as hall_bar.py)
Run (on the bar as it was before Nov 30, git show 998c3fc:assets/img/speak/bar-3600.webp):
      python3 tools/speak-faces/bar_face_nebula.py bar-3600-before.webp assets/img/post/room2/cafe-2400.webp bar-face.png
      then the sizes: see sizes() below (python3 -c "import bar_face_nebula as B; B.sizes('bar-face.png')")"""
import sys, cv2, numpy as np

CAFE = np.float32([(1181.5, 1246), (1262, 1262.6), (1164, 1325), (1245, 1343), (1195, 1299), (1207, 1393)])
BAR = np.float32([(2056, 681.6), (2108, 689), (2048, 735), (2098, 744), (2073, 714), (2076, 778)])
WEIGHT = np.float32([3, 3, 1.5, 1.5, 1, 1])           # the eyes count most

# the face to replace, traced on the bar (x, y in the 3600 x 2026 picture): under the rim, inside the cheeks,
# round the chin, and stepping in at the lower left where her fingers touch her jaw
FACE = [(2034, 668), (2060, 664), (2090, 668), (2116, 678), (2121, 700), (2118, 728), (2110, 752),
        (2096, 768), (2078, 776), (2060, 772), (2047, 760), (2041, 744), (2031, 722), (2029, 694)]
# the Nebula beanie, traced on the bar once it is laid on: inside the headphone band, between the ear cups, down to
# the rim (its left side is the Nebula beanie's own edge)
BEANIE = [(2022, 664), (2020, 640), (2026, 620), (2036, 602), (2050, 590), (2075, 578), (2100, 576), (2125, 578),
          (2150, 585), (2170, 598), (2181, 616), (2185, 640), (2181, 662), (2168, 676), (2140, 676), (2116, 674),
          (2090, 668), (2060, 664), (2034, 668)]
# the bar's old beanie, all of it (to dye): only its knit is touched (not skin, the red patch, hair or headphones)
OLD_BEANIE = [(2008, 692), (2009, 625), (2019, 606), (2032, 594), (2050, 584), (2075, 575), (2100, 573), (2125, 575),
              (2150, 582), (2172, 596), (2184, 616), (2190, 645), (2187, 672), (2174, 690), (2156, 688), (2136, 680),
              (2116, 676), (2090, 669), (2060, 665), (2036, 670), (2028, 692)]
BOX = (1990, 560, 2200, 810)                          # work only here


def similarity(src, dst, w):
    """Least-squares move + turn + resize (Umeyama, weighted)."""
    w = w / w.sum()
    ms, md = (src * w[:, None]).sum(0), (dst * w[:, None]).sum(0)
    s, d = src - ms, dst - md
    cov = (d * w[:, None]).T @ s
    U, S, Vt = np.linalg.svd(cov)
    R = U @ Vt
    if np.linalg.det(R) < 0:
        U[:, -1] *= -1; R = U @ Vt
    var = ((s ** 2).sum(1) * w).sum()
    k = S.sum() / var
    t = md - k * R @ ms
    return np.hstack([k * R, t[:, None]]).astype(np.float32), k


def light_change(src, ref, m):
    """How the light differs: src (the cafe face) against ref (the bar face), inside mask m, in Lab: for each
    channel the mean and the spread. Returns a function that makes any cafe pixels look lit like the bar."""
    a = cv2.cvtColor(src, cv2.COLOR_RGB2LAB).astype(np.float32)
    b = cv2.cvtColor(ref, cv2.COLOR_RGB2LAB).astype(np.float32)
    sel = m > 0.5
    plan = []
    for c in range(3):
        ma, sa = a[..., c][sel].mean(), a[..., c][sel].std() + 1e-3
        mb, sb = b[..., c][sel].mean(), b[..., c][sel].std()
        plan.append((ma, sb / sa if c == 0 else min(sb / sa, 1.3), mb))

    def relight(img):
        x = cv2.cvtColor(img, cv2.COLOR_RGB2LAB).astype(np.float32)
        for c, (ma, spread, mb) in enumerate(plan):
            x[..., c] = (x[..., c] - ma) * spread + mb
        return cv2.cvtColor(np.clip(x, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB)
    return relight


def main(bar_path, cafe_path, out_path, preview=None):
    bar = cv2.cvtColor(cv2.imread(bar_path), cv2.COLOR_BGR2RGB)
    cafe = cv2.cvtColor(cv2.imread(cafe_path), cv2.COLOR_BGR2RGB)
    M, k = similarity(CAFE, BAR, WEIGHT)
    err = np.abs((CAFE @ M[:, :2].T + M[:, 2]) - BAR).max()
    print(f'fit: size x{k:.3f}, worst point off by {err:.1f}px')

    x0, y0, x1, y1 = BOX
    Mb = M.copy(); Mb[:, 2] -= (x0, y0)
    warped = cv2.warpAffine(cafe, Mb, (x1 - x0, y1 - y0), flags=cv2.INTER_AREA if k < 1 else cv2.INTER_CUBIC,
                            borderMode=cv2.BORDER_REFLECT)
    roi = bar[y0:y1, x0:x1].copy()

    mask = np.zeros(roi.shape[:2], np.float32)
    cv2.fillPoly(mask, [np.array([(x - x0, y - y0) for x, y in FACE], np.int32)], 1.0)
    core = cv2.erode(mask, np.ones((9, 9), np.uint8))
    soft = cv2.GaussianBlur(cv2.erode(mask, np.ones((5, 5), np.uint8)), (0, 0), 4.0)

    # the bar's light: overall colour and contrast first, then its broad shading (left cheek lit, right in shadow)
    relight = light_change(warped, roi, core)
    matched = relight(warped).astype(np.float32)
    sig = 10
    lo_bar = cv2.GaussianBlur(roi.astype(np.float32) * core[..., None], (0, 0), sig)
    lo_new = cv2.GaussianBlur(matched * core[..., None], (0, 0), sig)
    n = cv2.GaussianBlur(core, (0, 0), sig)[..., None] + 1e-4
    shade = np.where(n > 0.05, lo_bar / n - lo_new / n, 0)
    lit = np.clip(matched + 0.7 * shade, 0, 255)

    # the beanie, 1: dye the bar's old knit the Nebula green (so any edge of it left showing matches)
    def poly(pts):
        m = np.zeros(roi.shape[:2], np.float32)
        cv2.fillPoly(m, [np.array([(x - x0, y - y0) for x, y in pts], np.int32)], 1.0)
        return m
    bmask = poly(BEANIE)
    Lo = cv2.cvtColor(roi, cv2.COLOR_RGB2LAB).astype(np.float32)
    Ln = cv2.cvtColor(matched.astype(np.uint8), cv2.COLOR_RGB2LAB).astype(np.float32)
    old_knit = poly(OLD_BEANIE) * (Lo[..., 1] < 145) * (Lo[..., 0] > 30)     # not skin or the red patch, not the dark
    new_knit = (cv2.erode(bmask, np.ones((5, 5), np.uint8)) > 0.5) & (Ln[..., 1] < 140) & (Ln[..., 0] > 30)
    sel = old_knit > 0.5
    dyed = Lo.copy()
    for c in range(3):
        mo, so = Lo[..., c][sel].mean(), Lo[..., c][sel].std() + 1e-3
        mn, sn = Ln[..., c][new_knit].mean(), Ln[..., c][new_knit].std()
        dyed[..., c] = (Lo[..., c] - mo) * (sn / so) + mn
    dyed = cv2.cvtColor(np.clip(dyed, 0, 255).astype(np.uint8), cv2.COLOR_LAB2RGB).astype(np.float32)
    dsoft = cv2.GaussianBlur(old_knit, (0, 0), 1.2)[..., None]
    step = roi * (1 - dsoft) + dyed * dsoft

    # the beanie, 2: the Nebula beanie on top, patch and all
    bsoft = cv2.GaussianBlur(cv2.erode(bmask, np.ones((3, 3), np.uint8)), (0, 0), 1.6)[..., None]
    step = step * (1 - bsoft) + matched * bsoft

    out = bar.copy()
    out[y0:y1, x0:x1] = (step * (1 - soft[..., None]) + lit * soft[..., None]).astype(np.uint8)
    cv2.imwrite(out_path, cv2.cvtColor(out, cv2.COLOR_RGB2BGR))
    if preview:
        z = lambda im: cv2.resize(im, None, fx=3, fy=3, interpolation=cv2.INTER_CUBIC)
        side = np.hstack([z(roi), z(out[y0:y1, x0:x1]), z(warped)])
        cv2.imwrite(preview, cv2.cvtColor(side, cv2.COLOR_RGB2BGR))


def sizes(png, out='assets/img/speak'):
    import os
    from PIL import Image
    big = Image.open(png).convert('RGB')
    W, H = big.size
    for w in (1800, 2700, 3600):
        im = big if w == W else big.resize((w, round(w * H / W)), Image.LANCZOS)
        im.save(os.path.join(out, f'bar-{w}.webp'), 'WEBP', quality=85, method=6)
        print('  wrote', f'bar-{w}.webp')


if __name__ == '__main__':
    main(*sys.argv[1:4], preview=sys.argv[4] if len(sys.argv) > 4 else None)

"""
SWAP THE POSTER ON THE POST'S BLACK WALL         python3 tools/post-poster.py
(needs Python 3 with numpy, OpenCV and Pillow 11.3 or newer: pip install numpy opencv-python-headless pillow)

The poster on the black wall is part of the pictures themselves, so nothing extra loads. When it changes
(tools/render-poster.js draws the new one), this hangs the new one in its place, in every picture that shows it:
  the room        assets/img/post/room2/room-2400 and room-1600, in the holidays (-winter) and the fall
  the Bookstand   assets/img/post/bookstand/bs-wall and bs-wall-phone (the wall behind the bookcase, up close)
(The phone's slice of the room, room-phone, stops short of the poster, so it doesn't change.)

HOW IT WORKS
  1. FIND THE OLD POSTER: the old poster's own picture (tools/ref/poster-previous.webp) is lined up with the room's
     picture (its corners first, then its lettering and cover), which gives the exact angle and size it hangs at.
  2. THE ROOM'S LIGHT ON IT: where the old poster shows, the room's picture divided by the old poster says how much
     light falls on each part of it, and how warm that light is.
  3. THE NEW POSTER, hung the same way and lit by that same light, replaces the old one, except where ivy hangs in
     front of it: there, the picture stays as it was. Every copy of the picture keeps its own pixels everywhere else.
After running it, copy the new wall poster to tools/ref/poster-previous.webp, ready for the next swap.
"""
import io, os, numpy as np, cv2
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
POST = os.path.join(HERE, "..", "assets", "img", "post")
OLD = os.path.join(HERE, "ref", "poster-previous.webp")
NEW = os.path.join(POST, os.environ.get("NAME", "poster-to-be-human") + "-wall.webp")
# each picture: where the old poster hangs in it (its four corners by eye: top left, top right, bottom right, bottom left),
# whether ivy can hang in front of it, how much brighter than the old one to light it (1 = the same), the frame's opening
# if the poster runs on under the frame (left, top, right, bottom; the Bookstand's has a thin gold line round it), and
# its copies: (file, scale, shift left in pixels). Every copy is saved in the kinds it has (avif, webp).
PICTURES = {
    "room, holidays": ("room2/room-2400-winter", [[1697, 1293], [1817, 1245], [1817, 1724], [1698, 1708]], True, 1.08, None,
                       [("room2/room-2400-winter", 1, 0), ("room2/room-1600-winter", 1600 / 2398, 0)]),
    "room, fall":     ("room2/room-2400", [[1687, 1283], [1799, 1240], [1799, 1708], [1687, 1700]], True, 1.08, None,
                       [("room2/room-2400", 1, 0), ("room2/room-1600", 1600 / 2398, 0)]),
    "the Bookstand":  ("bookstand/bs-wall", [[1449, 1354], [1862, 1354], [1862, 1917], [1449, 1917]], False, 1.2, (1450, 1354, 1863, 1917),
                       [("bookstand/bs-wall", 1, 0), ("bookstand/bs-wall-phone", 1, 226)]),
}

def read(path): return cv2.cvtColor(np.array(Image.open(path).convert("RGB")), cv2.COLOR_RGB2BGR)
def save(path, img, weight):
    """saved at the best quality that weighs no more than the old file did (weight, in bytes, and 2% to spare)"""
    im = Image.fromarray(cv2.cvtColor(img, cv2.COLOR_BGR2RGB)); webp = path.endswith("webp"); lo, hi, best = 40, 95, None
    while lo <= hi:
        q = (lo + hi) // 2; b = io.BytesIO(); im.save(b, "WEBP" if webp else "AVIF", quality=q, **({"method": 4} if webp else {"speed": 5}))
        if b.tell() <= weight * 1.02: best, lo = (q, b.getvalue()), q + 1
        else: hi = q - 1
    open(path, "wb").write(best[1]); return best[0]

def find(room, old, quad):
    """where the old poster hangs: a first guess from its corners, then refined by lining up its lettering and cover
    with the picture until they match (OpenCV's ECC image alignment)"""
    h, w = old.shape[:2]; quad = np.float32(quad)
    x0, y0 = (quad.min(0) - 60).astype(int); x1, y1 = (quad.max(0) + 60).astype(int)                  # (only the part round the poster)
    part = cv2.cvtColor(room[y0:y1, x0:x1], cv2.COLOR_BGR2GRAY).astype(np.float32)
    s = min(1, 2 * np.linalg.norm(quad[0] - quad[1]) / w); S = np.diag([s, s, 1]).astype(np.float32)
    small = cv2.cvtColor(cv2.resize(old, (int(w * s), int(h * s)), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY).astype(np.float32)
    src = np.float32([[0, 0], [w * s, 0], [w * s, h * s], [0, h * s]])
    warp = cv2.getPerspectiveTransform(src, quad - np.float32([x0, y0])).astype(np.float32)
    for blur in (9, 5, 3):
        cc, warp = cv2.findTransformECC(small, part, warp, cv2.MOTION_HOMOGRAPHY, (cv2.TERM_CRITERIA_EPS | cv2.TERM_CRITERIA_COUNT, 400, 1e-7), None, blur)
    print(f"  old poster found (match {cc:.2f} out of 1)")
    return np.float32([[1, 0, x0], [0, 1, y0], [0, 0, 1]]) @ warp @ S

def relight(room, H, old, new, ivy_in_front, bright, opening):
    """the new poster, hung and lit like the old one: gives back its pixels and how much of each to use (0 to 1)"""
    h, w = room.shape[:2]; big = 2                                                                    # (drawn at twice the size, then halved: smooth edges and letters)
    B = np.diag([big, big, 1]).astype(np.float32) @ H; area = (w * big, h * big)
    hang = lambda p, B=B: cv2.resize(cv2.warpPerspective(p, B, area, flags=cv2.INTER_AREA), (w, h), interpolation=cv2.INTER_AREA)
    k = min(1, 2.4 * big * np.linalg.norm(H[:2, 0]) * 1); fit = lambda p: cv2.GaussianBlur(p, (0, 0), max(.01, .35 / max(k, .05)))   # (softened first, so fine letters shrink cleanly)
    new = cv2.resize(new, (old.shape[1], old.shape[0]), interpolation=cv2.INTER_AREA)
    o, n = hang(fit(old)).astype(np.float32), hang(fit(new)).astype(np.float32)
    inside = hang(np.full(old.shape[:2], 255, np.uint8)).astype(np.float32) / 255
    r = room.astype(np.float32)
    # 2. the light, colour by colour: room / old poster, smoothed (measured where the old poster is light enough to measure it)
    ok = ((inside > .95) & (o.max(2) > 45)).astype(np.float32)
    sg = 22 * max(1, np.linalg.norm(H[:2, 1]) * 1.2); blur = lambda a: cv2.GaussianBlur(a, (0, 0), sg)
    num, den = blur(r * ok[..., None]), blur(o * ok[..., None]); gain = np.clip((num + 1) / (den + 1), .2, 1.8)
    grey = gain.mean(2, keepdims=True); gain = grey + (gain - grey) * .5                              # (half the colour cast: the red cover skews the measure)
    lit = n * gain * bright
    # the darkest parts of the room's poster are never quite the poster's own black: keep the same lift
    dark = (inside > .95) & (o.max(2) < 30); lift = np.median(r[dark] - (o * gain)[dark], 0) if dark.sum() > 200 else 0
    lit = np.clip(lit + lift, 0, 255)
    clear = inside
    if opening: x0, y0, x1, y1 = opening; keep = np.zeros((h, w), np.float32); keep[y0:y1, x0:x1] = 1; clear = np.minimum(clear, cv2.GaussianBlur(keep, (0, 0), .6))
    if ivy_in_front:
        def coloured(img):
            hsv = cv2.cvtColor(img.astype(np.uint8), cv2.COLOR_BGR2HSV); return ((hsv[..., 1] > 110) & (hsv[..., 2] > 70)).astype(np.uint8)
        ivy = coloured(room) & ~cv2.dilate(coloured(o), np.ones((11, 11), np.uint8)).astype(bool)
        ivy = cv2.morphologyEx(ivy.astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
        clear = clear * (1 - cv2.GaussianBlur(cv2.dilate(ivy, np.ones((3, 3), np.uint8)).astype(np.float32), (0, 0), .8))
    return lit, clear

if __name__ == "__main__":
    old, new = read(OLD), read(NEW)
    for name, (base, quad, ivy, bright, opening, copies) in PICTURES.items():
        print(name); room = read(os.path.join(POST, base + ".webp")); H = find(room, old, quad)
        lit, clear = relight(room, H, old, new, ivy, bright, opening)
        for f, s, dx in copies:
            for kind in ("webp", "avif"):
                path = os.path.join(POST, f"{f}.{kind}")
                if not os.path.exists(path): continue
                pic = read(path).astype(np.float32); h, w = pic.shape[:2]; was = os.path.getsize(path)
                if s != 1: L, C = (cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA) for a in (lit, clear))
                else:                                                                                  # (shifted: the phone's copy is the same picture from further right, with more floor)
                    L, C = np.zeros((h, w, 3), np.float32), np.zeros((h, w), np.float32); hh = min(h, lit.shape[0]); ww = min(w, lit.shape[1] - dx)
                    L[:hh, :ww] = lit[:hh, dx:dx + ww]; C[:hh, :ww] = clear[:hh, dx:dx + ww]
                out = pic * (1 - C[..., None]) + L * C[..., None]
                q = save(path, np.clip(out + .5, 0, 255).astype(np.uint8), was); print(f"  {f}.{kind}: {was // 1024} -> {os.path.getsize(path) // 1024} KB (quality {q})")

"""
CHANGE ONLY THE COVER'S LABEL ON THE POST'S WALL POSTER      python3 tools/post-poster-label.py
(Dec 17: the Holiday Special cover's top-right label now reads NOT RISING MAGAZINE, was THIS IS NOT RISING)

Uses tools/post-poster.py's own steps (find the old poster in each picture, measure the room's light on it), but
instead of hanging a whole new poster it adds only the DIFFERENCE between the new poster and the old one, and only
inside the label's box. So every other pixel of every picture is exactly what it was (the files are re-saved, at
the best quality that weighs no more than before, as post-poster.py does).
"""
import importlib.util, os, sys, numpy as np, cv2

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("pp", os.path.join(HERE, "post-poster.py")); pp = importlib.util.module_from_spec(spec); spec.loader.exec_module(pp)

old = pp.read(pp.OLD).astype(np.float32)                                   # the wall poster as it hangs now
new_file = pp.read(os.path.join(pp.POST, "poster-to-be-human-wall.webp")).astype(np.float32)   # the new wall poster
# the label's box on the wall poster (found by comparing the two), softened at its edge; outside it the poster is
# taken as exactly the old one, so file-compression noise never reaches the room
d = np.abs(new_file - old).max(2)
real = cv2.morphologyEx((d > 30).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
n, lab, st, _ = cv2.connectedComponentsWithStats(cv2.dilate(real, np.ones((15, 15), np.uint8)), 8)
big = max(range(1, n), key=lambda i: st[i, cv2.CC_STAT_AREA]); x, y, w0, h0 = st[big, :4]
box = np.zeros(d.shape, np.float32); box[y:y + h0, x:x + w0] = 1; box = cv2.GaussianBlur(box, (0, 0), 2)[..., None]
print(f"label box on the wall poster: x {x}..{x + w0}, y {y}..{y + h0}")
new = (old * (1 - box) + new_file * box)

for name, (base, quad, ivy, bright, opening, copies) in pp.PICTURES.items():
    print(name); room = pp.read(os.path.join(pp.POST, base + ".webp")); H = pp.find(room, old.astype(np.uint8), quad)
    lit_new, clear = pp.relight(room, H, old.astype(np.uint8), new.astype(np.uint8), ivy, bright, opening)
    lit_old, _ = pp.relight(room, H, old.astype(np.uint8), old.astype(np.uint8), ivy, bright, opening)
    delta = (lit_new - lit_old) * clear[..., None]                          # zero wherever the poster didn't change
    ys, xs = np.nonzero(np.abs(delta).max(2) > 1)
    print(f"  the change in this picture: x {xs.min()}..{xs.max()}, y {ys.min()}..{ys.max()}")
    for f, s, dx in copies:
        for kind in ("webp", "avif"):
            path = os.path.join(pp.POST, f"{f}.{kind}")
            if not os.path.exists(path): continue
            pic = pp.read(path).astype(np.float32); h, w = pic.shape[:2]; was = os.path.getsize(path)
            if s != 1: D = cv2.resize(delta, (w, h), interpolation=cv2.INTER_AREA)
            else:
                D = np.zeros((h, w, 3), np.float32); hh = min(h, delta.shape[0]); ww = min(w, delta.shape[1] - dx)
                D[:hh, :ww] = delta[:hh, dx:dx + ww]
            q = pp.save(path, np.clip(pic + D + .5, 0, 255).astype(np.uint8), was)
            print(f"  {f}.{kind}: {was // 1024} -> {os.path.getsize(path) // 1024} KB (quality {q})")

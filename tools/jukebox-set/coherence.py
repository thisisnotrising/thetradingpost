"""Coherence meter: the same measurements on THE POST's hall and the jukebox wall, as a visitor's screen shows them."""
import cv2, numpy as np, sys
from PIL import Image
def load(p): return cv2.cvtColor(np.asarray(Image.open(p).convert("RGB")), cv2.COLOR_RGB2BGR)
def stats(im, name, mask=None):
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0] * 100 / 255; a = lab[..., 1] - 128; b = lab[..., 2] - 128
    m = np.ones(L.shape, bool) if mask is None else mask
    top = (L >= np.percentile(L[m], 90)) & m
    g = cv2.cvtColor(im, cv2.COLOR_BGR2GRAY).astype(np.float32)
    hp = g - cv2.GaussianBlur(g, (0, 0), 1.2)                      # fine grain / texture
    mid = g - cv2.GaussianBlur(g, (0, 0), 6)                       # local contrast (clarity)
    brick = (L > 70) & (np.hypot(a, b) < 14) & m
    flat = brick & (cv2.GaussianBlur(np.abs(mid), (0, 0), 3) < 6)  # smooth brick faces only (no mortar edges)
    sat = np.hypot(a, b)[m]
    return {"warmth": round(float(b[top].mean()), 1), "L mean": round(float(L[m].mean()), 1),
            "L p2/p50/p98": [round(float(v), 1) for v in np.percentile(L[m], [2, 50, 98])],
            "chroma mean": round(float(sat.mean()), 1), "chroma p90": round(float(np.percentile(sat, 90)), 1),
            "brick L": round(float(L[brick].mean()), 1), "brick a/b": [round(float(a[brick].mean()), 1), round(float(b[brick].mean()), 1)],
            "grain on brick faces": round(float(hp[flat].std()), 2), "clarity": round(float(np.abs(mid[m]).mean()), 2)}
hall = load(sys.argv[2] if len(sys.argv) > 2 else "/home/claude/thetradingpost/assets/img/post/room2/room-2400-winter.webp")
juke = load(sys.argv[1] if len(sys.argv) > 1 else "out/jb-wall.webp")
H = hall.shape[0]
print("HALL (whole)          ", stats(hall, "hall"))
print("HALL left wall        ", stats(hall[1300:2250, 0:860], ""))
print("JUKEBOX WALL (whole)  ", stats(juke, "juke"))
jh = juke.shape[0]; cut = int(jh * 540 / 2429)
print("JUKEBOX WALL (below roof)", stats(juke[cut:], ""))

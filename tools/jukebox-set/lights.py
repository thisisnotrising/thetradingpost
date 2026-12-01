"""THE LIGHTS on the new wall: every little fairy light (to twinkle) and the candle flames (to flicker), found in the
picture itself: small bright warm points (a difference of blurs picks out points, not the big marquee globes)."""
import cv2, numpy as np, json
w = cv2.imread("wall-assembled.png").astype(np.float32); H, W = w.shape[:2]
Y = cv2.cvtColor(w.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
B, G, R = w[..., 0], w[..., 1], w[..., 2]
dog = cv2.GaussianBlur(Y, (0, 0), 1.6) - cv2.GaussianBlur(Y, (0, 0), 6)
mx = cv2.dilate(dog, np.ones((13, 13), np.uint8))
cand = (dog == mx) & (dog > 28) & (Y > 215) & (R - B > 18)
ys, xs = np.nonzero(cand)
# size: the bright core's radius (big marquee globes have wide cores; fairy lights tiny ones)
pts = []
for x, y in zip(xs, ys):
    core = (Y[max(0, y-14):y+15, max(0, x-14):x+15] > 235)
    n, lbl = cv2.connectedComponents(core.astype(np.uint8))
    cy, cx = min(y, 14), min(x, 14)
    k = lbl[cy, cx]; area = int((lbl == k).sum()) if k else 0
    pts.append((int(x), int(y), area, float(dog[y, x])))
pts = np.array(pts)
print("candidates", len(pts), "area pct", np.percentile(pts[:, 2], [25, 50, 75, 90, 95, 99]))
json.dump(pts.tolist(), open("light-cands.json", "w"))
vis = (w * .55).astype(np.uint8)
for x, y, a, d in pts:
    col = (0, 255, 0) if a <= 60 else (0, 0, 255)
    cv2.circle(vis, (int(x), int(y)), 7, col, 2)
cv2.imwrite("/home/claude/crops/lights-all.jpg", cv2.resize(vis, None, fx=.42, fy=.42, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 85])

import cv2, numpy as np, json
w = cv2.imread("wall-assembled.png"); H, W = w.shape[:2]
pts = np.array(json.load(open("light-cands.json")))
FLOOR = 510 + 1646
STAGE = (1080, 985, 740, 1200)
def inside(x, y, r): return r[0] <= x < r[2] and r[1] <= y < r[3]
NO_WALL = [(94, 630, 1110, 2000),            # the NOW SOARING marquee and the Newsstand: big globes, steady
           (0, FLOOR - 6, W, H)]             # the floor (its speckles glint, they aren't lights)
NO_STAGE = [(1288, 1375, 1612, 2150),        # the cabinet's face: strips, window, grille, jewel
            (1165, 1560, 1270, 1915), (1624, 1560, 1732, 1915),   # the glowing tubes (they have their bubbles)
            (1270, 1240, 1630, 1375)]        # the record window under the arch
stage, wall = [], []
for x, y, a, d in pts:
    x, y = int(x), int(y)
    if a > 60: continue                                     # (a wide bright core: a globe or a glow, not a fairy light)
    sx0, sy0, sw, sh = STAGE
    if inside(x, y, (sx0, sy0, sx0 + sw, sy0 + sh)):
        if any(inside(x, y, r) for r in NO_STAGE): continue
        stage.append([round((x - sx0) / sw * 100, 2), round((y - sy0) / sh * 100, 2)])
    else:
        if any(inside(x, y, r) for r in NO_WALL): continue
        wall.append([round(x / W * 100, 3), round(y / H * 100, 3)])
print("stage bulbs", len(stage), "wall bulbs", len(wall))
json.dump({"stage": stage, "wall": wall}, open("bulbs.json", "w"))
vis = (w * .5).astype(np.uint8)
for x, y in stage: cv2.circle(vis, (int(STAGE[0] + x / 100 * STAGE[2]), int(STAGE[1] + y / 100 * STAGE[3])), 8, (0, 255, 255), 2)
for x, y in wall: cv2.circle(vis, (int(x / 100 * W), int(y / 100 * H)), 8, (0, 255, 0), 2)
cv2.imwrite("/home/claude/crops/lights-kept.jpg", cv2.resize(vis, None, fx=.42, fy=.42, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 85])
cv2.imwrite("/home/claude/crops/lights-stage.jpg", vis[985:2185, 1080:1820], [cv2.IMWRITE_JPEG_QUALITY, 85])

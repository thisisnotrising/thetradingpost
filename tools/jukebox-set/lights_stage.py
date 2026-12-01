"""The jukebox's own fairy lights (its garland and the little bulbs along its edges), found more finely than the wall's,
kept only where they sit on the jukebox or its garland (not on the brick around it), in % of the stage box."""
import cv2, numpy as np, json
w = cv2.imread("wall-assembled.png").astype(np.float32)
SX, SY, SW, SH = 1080, 985, 740, 1200
s = w[SY:SY+SH, SX:SX+SW]
Y = cv2.cvtColor(s.astype(np.uint8), cv2.COLOR_BGR2GRAY).astype(np.float32)
B, R = s[..., 0], s[..., 2]
dog = cv2.GaussianBlur(Y, (0, 0), 1.3) - cv2.GaussianBlur(Y, (0, 0), 4.5)
mx = cv2.dilate(dog, np.ones((11, 11), np.uint8))
cand = (dog == mx) & (dog > 16) & (Y > 185) & (R - B > 12)
lab = cv2.cvtColor(s.astype(np.uint8), cv2.COLOR_BGR2LAB).astype(np.float32); L = lab[..., 0]*100/255; ch = np.hypot(lab[..., 1]-128, lab[..., 2]-128)
brick = cv2.morphologyEx(((L > 66) & (ch < 26)).astype(np.uint8), cv2.MORPH_OPEN, np.ones((5, 5), np.uint8))
nb = cv2.blur(brick.astype(np.float32), (21, 21))
NO = [(1288, 1375, 1612, 2150), (1165, 1560, 1270, 1915), (1624, 1560, 1732, 1915), (1270, 1240, 1630, 1375), (1340, 1050, 1560, 1300)]
pts = []
for y, x in zip(*np.nonzero(cand)):
    X, Yw = x + SX, y + SY
    if any(r[0] <= X < r[2] and r[1] <= Yw < r[3] for r in NO): continue        # the face, the tubes, the window, the bow
    if nb[y, x] > .45 or (X < 1150 and Yw > 1750) or (x > 600 and y < 120) or y > 1150: continue   # brick, monstera, feet
    core = (Y[max(0, y-10):y+11, max(0, x-10):x+11] > 230); n, lbl = cv2.connectedComponents(core.astype(np.uint8))
    k = lbl[min(y, 10), min(x, 10)]
    if k and int((lbl == k).sum()) > 45: continue                                # (a glow, not a bulb)
    pts.append([round(x / SW * 100, 2), round(y / SH * 100, 2)])
d = json.load(open("bulbs.json")); d["stage"] = pts; json.dump(d, open("bulbs.json", "w")); print("stage bulbs", len(pts))

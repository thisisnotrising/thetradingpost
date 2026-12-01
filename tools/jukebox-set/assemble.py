"""THE WHOLE WALL, two storeys: the live wall's glass roof (snow on the branches, as in the room) on top, her render
(sharpened, real covers, real mural) below it, the garlands overlapping, the room's warmth, and more floor in front."""
import sys, cv2, numpy as np
sys.path.insert(0, "/home/claude/thetradingpost/tools/speak-faces")
import speak_grade as G
R = cv2.imread("news.png"); live = cv2.imread("live-master.png")   # (news.png: stand.py, the mural and the real Newsstand)
W = R.shape[1]
# (a faint ghost of lettering the image tool left in the garland: covered with garland from a little to its left)
y0, y1, x0, x1, dx = 22, 62, 1855, 2030, -250
patch = R[y0:y1, x0 + dx:x1 + dx].astype(np.float32)
m = np.zeros((y1 - y0, x1 - x0), np.float32); m[6:-6, 10:-10] = 1; m = cv2.GaussianBlur(m, (0, 0), 4)[..., None]
R[y0:y1, x0:x1] = (R[y0:y1, x0:x1] * (1 - m) + patch * m).astype(np.uint8)
# 1. the room's warmth (the live wall below its roof measures 5.2; THE POST's room 4.4)
lab = cv2.cvtColor(R, cv2.COLOR_BGR2LAB).astype(np.float32)
k = G.solve(lab, 5.0); print("warmth before", round(G.warmth(lab), 1), "shift", round(k, 3))
lab = G.apply(lab, k); print("warmth after", round(G.warmth(lab), 1))
R = cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR).astype(np.float32)
# 2. the roof: the live wall's rows above its garland's middle; her render starts 30 rows higher and fades in over them
CUT, OV = 540, 30
TOP = CUT - OV
roof = live[:CUT].astype(np.float32)
# 3. more floor in front: the floor's last rows mirrored downward, widening a little as it comes toward you
E = 150
Hr = R.shape[0]
ext = np.zeros((E, W, 3), np.float32)
xc = W / 2
BAND = 1700                                                  # (from here down her floor has nothing standing on it)
n = Hr - BAND
# (under the café table the chairs' legs reach the bottom: there the band is borrowed from the clear floor to its left)
Rb = R.copy(); X0 = 3280
Rb[BAND:Hr, X0:] = R[BAND:Hr, X0 - 600:W - 600]
f = np.clip((np.arange(W) - X0 + 40) / 40, 0, 1)[None, :, None]
Rb[BAND:Hr] = R[BAND:Hr] * (1 - f) + Rb[BAND:Hr] * f
for j in range(E):
    q = j % (2 * n); src = Hr - 1 - q if q < n else BAND + (q - n)   # the clean band, back and forth
    m = 1 + .30 * (j + 1) / E                                # nearer floor: bigger speckles
    xs = (np.arange(W) - xc) / m + xc
    ext[j] = cv2.remap(Rb[src:src+1], xs.astype(np.float32)[None, :], np.zeros((1, W), np.float32), cv2.INTER_LINEAR)[0] * (1 - .12 * j / E)
# (the borrowed floor's light matched to the floor right above it, column by column)
ref = cv2.GaussianBlur(R[Hr - 24:Hr].mean(0, keepdims=True), (0, 0), sigmaX=40, sigmaY=.01)
got = cv2.GaussianBlur(ext[:24].mean(0, keepdims=True), (0, 0), sigmaX=40, sigmaY=.01)
ext *= np.clip(ref / np.maximum(got, 1), .6, 1.6)
H = TOP + Hr + E
out = np.zeros((H, W, 3), np.float32)
out[:CUT] = roof
a = np.clip(np.arange(OV) / (OV - 1), 0, 1)[:, None, None] ** 1.5
out[TOP:CUT] = roof[TOP:CUT] * (1 - a) + R[:OV] * a
out[CUT:TOP + Hr] = R[OV:]
out[TOP + Hr:] = cv2.GaussianBlur(ext, (0, 0), sigmaX=.01, sigmaY=.7)
out = np.clip(out, 0, 255).astype(np.uint8)
cv2.imwrite("wall-assembled.png", out); print("wall", W, "x", H, " render starts at", TOP)
open("geom.txt", "w").write(f"TOP={TOP}\nH={H}\nE={E}\n")
cv2.imwrite("/home/claude/crops/wall-master.jpg", cv2.resize(out, None, fx=.42, fy=.42, interpolation=cv2.INTER_AREA), [cv2.IMWRITE_JPEG_QUALITY, 86])

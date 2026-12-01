import cv2, numpy as np, json
from blocks import BLOCKS
A = np.load("wall-ink.npy").astype(np.float32)
live = cv2.imread("live-master.png")
def ink(im):
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[...,0]*100/255; ch = np.hypot(lab[...,1]-128, lab[...,2]-128)
    return np.clip((50 - L)/35, 0, 1) * (ch < 14)
IL = ink(live)
res = json.load(open("wall2live.json")); s_wl = res["cowboy"][0]
B = cv2.GaussianBlur(IL, (0,0), 2).astype(np.float32) + 1e-3
for k, (x0,y0,x1,y1) in BLOCKS.items():
    if k == "cowboy": continue
    t = A[y0:y1, x0:x1]; t = cv2.resize(t, None, fx=s_wl, fy=s_wl, interpolation=cv2.INTER_AREA); t = cv2.GaussianBlur(t, (0,0), 2).astype(np.float32) + 1e-3
    r = cv2.matchTemplate(B[500:2500, 1200:3840], t, cv2.TM_CCORR_NORMED)
    _, mx, _, loc = cv2.minMaxLoc(r)
    lx, ly = loc[0] + 1200, loc[1] + 500
    res[k] = [s_wl, lx - s_wl*x0, ly - s_wl*y0]
    print(f"{k:8s} score {mx:.3f} at live ({lx},{ly})  size {t.shape[1]}x{t.shape[0]}")
json.dump(res, open("wall2live.json", "w"), indent=1)

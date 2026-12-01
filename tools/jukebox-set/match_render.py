import cv2, numpy as np, json
from blocks import BLOCKS
A = np.load("wall-ink.npy").astype(np.float32)
ren = cv2.imread("base-master.png")
def ink(im):
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[...,0]*100/255; ch = np.hypot(lab[...,1]-128, lab[...,2]-128)
    return np.clip((50 - L)/35, 0, 1) * (ch < 14)
IR = ink(ren); np.save("render-ink.npy", IR.astype(np.float16))
B = cv2.GaussianBlur(IR, (0,0), 3).astype(np.float32) + 1e-3
wl = json.load(open("wall2live.json")); M = np.load("M_live2ren.npy"); S = float(np.hypot(M[0,0], M[0,1]))
out = {}
for k, (x0,y0,x1,y1) in BLOCKS.items():
    s0, tx, ty = wl[k]
    # predicted: wall -> live -> render
    s_pred = s0 * S; px = S*(s0*x0 + tx) + M[0,2]; py = S*(s0*y0 + ty) + M[1,2]
    src = A[y0:y1, x0:x1].copy()
    if k == "cowboy":
        for kk, (a0,b0,a1,b1) in BLOCKS.items():
            if kk == "cowboy": continue
            ix0, iy0, ix1, iy1 = max(a0,x0)-x0, max(b0,y0)-y0, min(a1,x1)-x0, min(b1,y1)-y0
            if ix1 > ix0 and iy1 > iy0: src[iy0:iy1, ix0:ix1] = 0
    best = None
    R = 260 if k != "cowboy" else 160
    for f in np.arange(.85, 1.50, .025):
        s = s_pred * f
        t = cv2.resize(src, None, fx=s, fy=s, interpolation=cv2.INTER_AREA); t = cv2.GaussianBlur(t, (0,0), 3).astype(np.float32) + 1e-3
        X0, Y0 = int(max(0, px - R)), int(max(0, py - R))
        X1, Y1 = int(min(B.shape[1], px + R + t.shape[1])), int(min(B.shape[0], py + R + t.shape[0]))
        if X1 - X0 <= t.shape[1] or Y1 - Y0 <= t.shape[0]: continue
        r = cv2.matchTemplate(B[Y0:Y1, X0:X1], t, cv2.TM_CCORR_NORMED)
        _, mx, _, loc = cv2.minMaxLoc(r)
        if best is None or mx > best[0]: best = (mx, s, loc[0]+X0, loc[1]+Y0, f)
    mx, s, rx, ry, f = best
    out[k] = {"s": s, "tx": rx - s*x0, "ty": ry - s*y0, "score": round(mx,3), "f": round(f,3), "box": [rx, ry, rx + s*(x1-x0), ry + s*(y1-y0)]}
    print(f"{k:8s} score {mx:.3f} size x{f:.3f} of predicted   render box {[round(v) for v in out[k]['box']]}   moved {rx-px:+.0f},{ry-py:+.0f}")
json.dump(out, open("wall2ren.json", "w"), indent=1)

"""THE 1 HEART NOTE, step 1: the anatomical heart as a 3D shape, rendered to maps the engraver reads.

How it works (the bones):
- The heart is built from simple 3D pieces (egg shapes for the chambers, tubes for the vessels), each written
  as a "signed distance function" (SDF): a formula that says how far any point in space is from that piece's
  surface. Blending the pieces with a "smooth minimum" melts them together like clay, so the joins look organic.
- A virtual camera looks straight at the heart. For every pixel we walk a ray forward until it touches the
  surface (that's "sphere tracing"). Where it lands tells us: how deep that spot is, which way the surface faces
  (its "normal"), and which piece it belongs to (the "label").
- Light from the upper left gives each spot a brightness. The engraver (engrave.py) turns brightness into
  line thickness: dark spots get thick lines, bright spots thin ones, exactly like a banknote portrait.
Coordinates: x to the viewer's right, y up, z toward the viewer. The heart is seen from the front, so the
patient's left (the apex, the aortic arch's far side) is on the viewer's right, as in anatomy books.
"""
import numpy as np

def length(v):
    return np.sqrt(np.sum(v * v, axis=0))

def rot_z(p, deg):
    a = np.radians(deg); c, s = np.cos(a), np.sin(a)
    return np.stack([c * p[0] - s * p[1], s * p[0] + c * p[1], p[2]])

def ellipsoid(p, c, r, rot=0.0, taper=0.0):
    q = p - np.array(c).reshape(3, 1)
    if rot: q = rot_z(q, -rot)
    if taper:   # narrower toward local -y (an egg becoming a cone): scale x and z up there
        u = np.clip((0.15 - q[1] / r[1]) / 1.15, 0, 1); f = 1 + taper * u * u * (3 - 2 * u)   # smoothstep: no seam
        q = np.stack([q[0] * f, q[1], q[2] * f])
    rr = np.array(r).reshape(3, 1)
    k0 = length(q / rr); k1 = length(q / (rr * rr))
    return k0 * (k0 - 1.0) / np.maximum(k1, 1e-6)

def capsule(p, a, b, ra, rb, cut_y=None):
    a = np.array(a, float).reshape(3, 1); b = np.array(b, float).reshape(3, 1)
    pa = p - a; ba = b - a
    h = np.clip(np.sum(pa * ba, axis=0) / np.sum(ba * ba), 0, 1)
    d = length(pa - ba * h) - (ra + (rb - ra) * h)
    if cut_y is not None:   # a vessel cut off flat at the top, the way anatomy plates show them
        d = np.maximum(d, p[1] - cut_y)
    return d

def smin(a, b, k):
    h = np.clip(0.5 + 0.5 * (b - a) / k, 0, 1)
    return b * (1 - h) + a * h - k * h * (1 - h)

# ---- the pieces. Each entry: name, label number, the SDF ----
AORTA = [((0.0, 0.15, 0.0), .21), ((-0.07, 0.75, 0.0), .21), ((-0.02, 1.13, -0.05), .2), ((0.22, 1.34, -0.12), .19),
         ((0.52, 1.30, -0.25), .18), ((0.70, 0.98, -0.42), .17), ((0.70, 0.40, -0.55), .16)]
VESSELS = {   # label: list of segments (a, b, ra, rb, cut_y)
    3: [(AORTA[i][0], AORTA[i + 1][0], AORTA[i][1], AORTA[i + 1][1], None) for i in range(len(AORTA) - 1)],       # aorta
    4: [((-0.02, 1.2, -0.06), (-0.16, 1.86, -0.06), .1, .088, 1.84)],                                              # brachiocephalic
    5: [((0.24, 1.36, -0.12), (0.28, 1.9, -0.12), .078, .07, 1.88)],                                               # left common carotid
    6: [((0.46, 1.32, -0.2), (0.64, 1.84, -0.22), .085, .075, 1.82)],                                              # left subclavian
    7: [((0.08, 0.16, 0.4), (0.2, 0.98, 0.34), .23, .2, None)],                                                     # pulmonary trunk
    8: [((0.22, 0.98, 0.3), (0.86, 1.08, 0.02), .15, .13, None)],                                                   # left pulmonary artery
    9: [((0.1, 0.84, 0.02), (-0.62, 0.98, -0.36), .14, .12, None)],                                                # right pulmonary artery
    10: [((-0.64, 0.5, -0.06), (-0.6, 1.52, -0.1), .17, .16, 1.5)],                                                # superior vena cava
    11: [((0.66, 0.36, -0.28), (1.08, 0.44, -0.32), .075, .07, None), ((0.64, 0.22, -0.3), (1.06, 0.14, -0.34), .072, .068, None)],  # pulmonary veins
}

def pieces(p):
    """every piece's distance, by label (1 ventricles, 2 atria and appendages, 3.. vessels)"""
    v = smin(ellipsoid(p, (0.18, -0.26, 0.0), (0.82, 1.06, 0.64), rot=31, taper=0.95),
             ellipsoid(p, (0.05, 0.18, 0.12), (0.62, 0.5, 0.5), rot=20), 0.18)
    v = smin(v, capsule(p, (0.02, 0.0, 0.38), (0.1, 0.32, 0.36), .26, .22), 0.16)    # the conus, leading into the pulmonary trunk
    at = ellipsoid(p, (-0.68, 0.36, 0.0), (0.42, 0.47, 0.42))
    at = smin(at, ellipsoid(p, (-0.44, 0.64, 0.3), (0.24, 0.14, 0.15), rot=-22), 0.08)   # right auricle
    at = smin(at, ellipsoid(p, (0.6, 0.44, 0.2), (0.26, 0.13, 0.15), rot=28), 0.06)      # left auricle
    out = {1: v, 2: at}
    for lab, segs in VESSELS.items():
        d = None
        for (a, b, ra, rb, cut) in segs:
            s = capsule(p, a, b, ra, rb, cut)
            d = s if d is None else smin(d, s, 0.05)
        out[lab] = d
    return out

def scene(p):
    ps = pieces(p)
    body = smin(ps[1], ps[2], 0.1)
    d = body
    for lab in (7, 8, 9):
        d = smin(d, ps[lab], 0.07 if lab == 7 else 0.035)
    for lab in (3, 10, 11):
        d = smin(d, ps[lab], 0.05)
    for lab in (4, 5, 6):
        d = smin(d, ps[lab], 0.03)
    return d

def label_at(p):
    ps = pieces(p)
    keys = sorted(ps)
    stack = np.stack([ps[k] for k in keys])
    return np.array(keys)[np.argmin(stack, axis=0)]

def render(W, H, x0, x1, y0, y1):
    xs = np.linspace(x0, x1, W); ys = np.linspace(y1, y0, H)
    X, Y = np.meshgrid(xs, ys)
    n = W * H
    ro = np.stack([X.ravel(), Y.ravel(), np.full(n, 2.5)])
    t = np.zeros(n); hit = np.zeros(n, bool); alive = np.ones(n, bool)
    for _ in range(140):
        idx = np.where(alive)[0]
        if idx.size == 0: break
        p = ro[:, idx].copy(); p[2] -= t[idx]
        d = scene(p)
        t[idx] += d * 0.7
        h = d < 1e-3
        hit[idx[h]] = True
        alive[idx[h | (t[idx] > 5.0)]] = False
    P = ro.copy(); P[2] -= t
    # normals by central differences
    e = 2e-3
    nrm = np.zeros((3, n))
    hi = np.where(hit)[0]
    ph = P[:, hi]
    for k in range(3):
        dv = np.zeros((3, 1)); dv[k] = e
        nrm[k, hi] = scene(ph + dv) - scene(ph - dv)
    nrm[:, hi] /= np.maximum(length(nrm[:, hi]), 1e-9)
    # ambient occlusion: how buried each spot is
    ao = np.ones(n)
    if hi.size:
        occ = np.zeros(hi.size)
        for i in range(1, 6):
            hh = 0.04 * i
            occ += (hh - scene(ph + nrm[:, hi] * hh)) / (2 ** i)
        ao[hi] = np.clip(1 - 3.0 * occ, 0, 1)
    lab = np.zeros(n, int)
    lab[hi] = label_at(ph)
    L = np.array([-0.55, 0.62, 0.56]); L /= np.linalg.norm(L)
    diff = np.clip(np.sum(nrm * L.reshape(3, 1), axis=0), 0, 1)
    shade = np.where(hit, (0.18 + 0.82 * diff) * (0.45 + 0.55 * ao), 1.0)
    rim = np.where(hit, 1 - np.clip(nrm[2], 0, 1), 0)
    out = dict(hit=hit.reshape(H, W), z=np.where(hit, P[2], -9).reshape(H, W), shade=shade.reshape(H, W),
               rim=rim.reshape(H, W), label=lab.reshape(H, W), nx=nrm[0].reshape(H, W), ny=nrm[1].reshape(H, W),
               nz=nrm[2].reshape(H, W), X=X, Y=Y)
    return out

if __name__ == "__main__":
    import time
    from PIL import Image
    t0 = time.time()
    W, H = 380, 460
    r = render(W, H, -1.25, 1.35, -1.38, 1.98)
    print("rendered in", round(time.time() - t0, 1), "s; hit", r["hit"].mean().round(3))
    img = (np.clip(r["shade"], 0, 1) * 255).astype(np.uint8)
    Image.fromarray(img).save("/home/claude/heart/src/heart_shade_preview.png")
    lab = r["label"]
    pal = np.array([[255,255,255],[200,80,80],[220,150,150],[80,80,200],[60,140,200],[60,180,160],[90,200,90],[170,90,200],[200,160,60],[150,110,60],[90,90,90],[120,200,200]], np.uint8)
    Image.fromarray(pal[lab]).save("/home/claude/heart/src/heart_label_preview.png")
    np.savez_compressed("/home/claude/heart/src/heart_maps_preview.npz", **{k: v for k, v in r.items()})

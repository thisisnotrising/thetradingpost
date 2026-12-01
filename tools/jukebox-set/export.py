"""The two copies the page downloads (as before): the whole wall for wide screens (2880 wide) and the jukebox's part
for phones held upright (1500 wide, at full size), each as AVIF and WebP; plus jukebox3.json (where everything is)."""
import cv2, numpy as np, json, os
from PIL import Image
w = cv2.imread("wall-master.png"); H, W = w.shape[:2]
os.makedirs("out", exist_ok=True)
rgb = Image.fromarray(cv2.cvtColor(w, cv2.COLOR_BGR2RGB))
wide = rgb.resize((2880, round(H * 2880 / W)), Image.LANCZOS)
PX, PW = 700, 1500
phone = rgb.crop((PX, 0, PX + PW, H))
for name, im in (("jb-wall", wide), ("jb-wall-phone", phone)):
    im.save(f"out/{name}.webp", "WEBP", quality=68, method=6)
    im.save(f"out/{name}.avif", "AVIF", quality=50, speed=4)
    print(name, im.size, {e: os.path.getsize(f"out/{name}.{e}") // 1024 for e in ("avif", "webp")}, "KB")

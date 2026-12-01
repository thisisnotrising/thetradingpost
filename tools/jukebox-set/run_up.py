# 4x Real-ESRGAN of her set designer's render (the same upscaler as every room in THE SPEAK)
import sys, time, numpy as np
from PIL import Image
sys.path.insert(0, "/home/claude/thetradingpost/tools/speak-faces")
import esrgan_np as E
net = E.make_model(0.5)
rgb = np.asarray(Image.open("render.png").convert("RGB"))
t = time.time(); up = E.upscale(rgb, net); print("done in", round(time.time() - t), "s", up.shape, flush=True)
Image.fromarray(up).save("render-4x.png")

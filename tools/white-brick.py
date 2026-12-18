"""
CLEAN WHITE BRICK (Kathi, Dec 17: "I at least want the white brick to be clean white")
Used by tools/make-stage.py and tools/make-phone-stage.py, one of their steps. Not run on its own.

The white brick in her winter pictures came out pink-beige and a little grimy. This makes it the same clean white as
THE POST's white brick inside (assets/img/post/room2: there it measures about a* -1, b* +3, so a white with no
pink and only a breath of warmth), in three moves, only on the white walls:

  1. Grime: the small dark specks on the brick are filled in (a "closing" along both the rows and the columns,
     so the mortar lines, which are long, stay; only spots shorter than SPECK pixels both ways are filled).
  2. Colour: the pink is taken out (its a* and b* brought to WHITE_A, WHITE_B).
  3. Light: the brick is brought up a little (times LIFT), easing off near the top (SHOULDER) so the
     snow and the brightest bricks never burn out to flat white, and the mortar keeps its depth.

Only pixels that are brick are changed, and each one by how brick-like it is:
  - inside the white walls (WALLS: rectangles, in the picture's own pixels, minus KEEP: the window, the sign),
  - pale (lightness over about 40: the black frames, the sign and the lamp post stay as they are),
  - and not strongly coloured (the red ivy stays as it is; the bulbs' and the lamp's warm glow on the brick is
    cooled only partly, so it still reads as light on a white wall, not as a pink stain).
  The bulbs themselves, the lamp and the lit window are kept out (KEEP, in the two tools).
"""
import numpy as np, cv2

WHITE_A, WHITE_B = -0.5, 2.5      # the white's tint (Lab a*, b*): THE POST's white brick, a hair cleaner
LIFT = 1.2                        # how much brighter the brick gets
SHOULDER = 88                     # above this lightness (0-100) the lift eases off, so nothing burns out
SPECK = 6                         # specks of grime shorter than this (pixels, both ways) are filled in


def smooth(x, a, b):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def whiten(im, walls, keep=()):
    """im: the picture (OpenCV BGR, uint8). walls, keep: lists of (x0, y0, x1, y1). Returns the new picture."""
    h, w = im.shape[:2]
    area = np.zeros((h, w), np.float32)
    for x0, y0, x1, y1 in walls: area[y0:y1, x0:x1] = 1
    for x0, y0, x1, y1 in keep: area[y0:y1, x0:x1] = 0
    area = cv2.GaussianBlur(area, (0, 0), 2)                        # soft edges, so no seam shows

    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L, A, B = lab[..., 0] * 100 / 255, lab[..., 1] - 128, lab[..., 2] - 128

    # 1. the grime: dark specks filled in (the brightest of the two closings would fill the mortar too, so the
    #    darkest is taken: a long mortar line survives one of them)
    L8 = np.clip(L * 2.55, 0, 255).astype(np.uint8)
    across = cv2.morphologyEx(L8, cv2.MORPH_CLOSE, np.ones((1, SPECK), np.uint8))
    down = cv2.morphologyEx(L8, cv2.MORPH_CLOSE, np.ones((SPECK, 1), np.uint8))
    filled = np.minimum(across, down).astype(np.float32) / 2.55
    Lc = np.maximum(L, filled)

    # how much each pixel is "white brick", judged with the specks already filled (so a speck counts as the brick
    # around it) and by its neighbourhood's colour (so a speck's own odd colour doesn't count)
    chroma = cv2.GaussianBlur(np.hypot(A, B), (0, 0), 1.5)
    brick = area * smooth(Lc, 32, 50) * (1 - smooth(chroma, 26, 50))

    # 3. the light: brighter, easing off above the shoulder
    up = Lc * LIFT
    up = np.where(up > SHOULDER, SHOULDER + (up - SHOULDER) * .45, up)
    up = np.minimum(up, 97)

    # 2. the colour, and all three laid in by how brick-like each pixel is
    L2 = L + (up - L) * brick
    A2 = A + (WHITE_A - A) * brick
    B2 = B + (WHITE_B - B) * brick
    out = np.dstack([L2 * 255 / 100, A2 + 128, B2 + 128])
    return cv2.cvtColor(np.clip(out, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)

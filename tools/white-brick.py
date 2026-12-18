"""
CLEAN WHITE BRICK (Kathi, Dec 17: "I at least want the white brick to be clean white")
Used by tools/make-stage.py and tools/make-phone-stage.py, one of their steps. Not run on its own.

The white brick in her winter pictures came out pink-beige and a little grimy. (The awning's white stripes get the
same treatment: "make sure the awnings are as crisp white as brick", Kathi, Dec 17.) This makes it the same clean white as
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




def refill(im, rect, search, block=(44, 40), ring=6):
    """Paints a patch of wall back in with brick from elsewhere on the same wall (Dec 17: the winter pictures' old
    NOT RISING board and its bracket come out, so the live cut-metal sign, whose letters are cut through, shows plain
    brick behind them). rect = (x0, y0, x1, y1), the patch; search = (x0, y0, x1, y1), where to look for brick.
    The patch is pieced together from small blocks (block = width, height), top row first, left to right, the way a
    quilt is pieced: each block is the bit of brick, from inside "search", whose edges best match what is already
    there around it (the wall around the patch, and the blocks already laid), so the courses and joints carry on
    across every join. Bits with ivy (deep red) or anything dark (the window, the sign) in them are passed over.
    Each block is laid with a soft edge (ring pixels wide) over its neighbours."""
    x0, y0, x1, y1 = rect
    sx0, sy0, sx1, sy1 = search
    out = im.astype(np.float32)
    known = np.ones(im.shape[:2], bool); known[y0:y1, x0:x1] = False
    area = im[sy0:sy1, sx0:sx1]
    b, g, r = [area[..., i].astype(np.int32) for i in range(3)]
    bad = ((g < .6 * r) & (r > 80)) | (cv2.cvtColor(area, cv2.COLOR_BGR2GRAY) < 40)              # ivy (deep red, not the pink brick), or something dark
    bad[max(0, y0 - sy0):max(0, y1 - sy0), max(0, x0 - sx0):max(0, x1 - sx0)] = True              # (and never the patch itself)
    bw, bh = block
    used = []
    for by in range(y0, y1, bh):
        for bx in range(x0, x1, bw):
            cx1, cy1 = min(bx + bw, x1), min(by + bh, y1)
            X0, Y0, X1, Y1 = bx - ring, by - ring, cx1 + ring, cy1 + ring
            tpl = out[Y0:Y1, X0:X1]
            mask = (known[Y0:Y1, X0:X1]).astype(np.uint8) * 255
            h, w = tpl.shape[:2]
            cost = cv2.matchTemplate(area.astype(np.float32), tpl, cv2.TM_SQDIFF, mask=mask)
            frac = cv2.boxFilter(bad.astype(np.float32), -1, (w, h), normalize=True, anchor=(0, 0))[:cost.shape[0], :cost.shape[1]]
            cost = np.where(frac > .015, np.inf, cost)
            py, px = np.unravel_index(np.argmin(cost), cost.shape)
            src = area[py:py + h, px:px + w].astype(np.float32)
            m = np.zeros((h, w), np.float32); m[ring // 2:h - ring // 2, ring // 2:w - ring // 2] = 1
            m = cv2.GaussianBlur(m, (0, 0), ring / 3)
            m = np.where(known[Y0:Y1, X0:X1], m, 1)[..., None]      # (where nothing is laid yet, the block is laid whole)
            out[Y0:Y1, X0:X1] = out[Y0:Y1, X0:X1] * (1 - m) + src * m
            known[by:cy1, bx:cx1] = True
            used.append((sx0 + px + ring, sy0 + py + ring))
    return np.clip(out, 0, 255).astype(np.uint8), used


def cool(im, top, dA=-6.0, dB=-7.0, fade=24):
    """The street's warmth, brought toward THE POST's twilight inside (Kathi's rule: the lighting inside and outside
    must match; Dec 17 coherence check: the shopfront and the wet pavement ran about twice as warm as THE POST).
    From "top" down (the shopfront and the pavement; the upstairs wall is set to clean white on its own), the
    mid-tones lose some of their orange: a* (red) by dA and b* (yellow) by dB, the way a white-balance slider moves.
    The light itself keeps its colour: the bulbs, the lanterns, the lit glass, the bright reflections in the wet
    street and the snow (everything brighter than lightness 76 is eased off, untouched from 92 up); and the blacks stay
    black (the fascia, door 10: eased off below lightness 32, untouched under 10), so they don't turn teal. The red door,
    the bows and the ivy move by the same small step, so they stay as red as they look now, against a cooler street."""
    lab = cv2.cvtColor(im, cv2.COLOR_BGR2LAB).astype(np.float32)
    L = lab[..., 0] * 100 / 255
    w = (1 - smooth(L, 76, 92)) * smooth(L, 10, 32)        # (and the blacks stay black: the fascia and door 10 don't go teal)
    rows = smooth(np.arange(im.shape[0], dtype=np.float32), top - fade, top + fade)[:, None]
    w = w * rows
    lab[..., 1] += dA * w
    lab[..., 2] += dB * w
    return cv2.cvtColor(np.clip(lab, 0, 255).astype(np.uint8), cv2.COLOR_LAB2BGR)

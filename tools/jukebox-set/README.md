# The Jukebox popup's wall (Nov 30, 2026)

The walk-up view of THE POST's left wall, two storeys high: the NOW SOARING Newsstand, the amber jukebox, the Wishing
Wall and the café table, under the snowy glass roof. Made from the set designer's photoreal render (`render.png`,
1847 x 851), so the popup matches the room's photoreal look. What changed from her render, and why:

- **Sharper:** enlarged 4x with Real-ESRGAN (`run_up.py`, the same upscaler as THE SPEAK, `speak-faces/esrgan_np.py`),
  then scaled to the wall's 3840 width.
- **The real Wishing Wall:** her render painted made-up wishes and a different cowboy. `mural.py` takes them off the
  brick (filling each spot with the brick from the same row, so the mortar lines stay straight) and paints the real
  mural on (`assets/img/post/room/wall.webp`): the cowboy and all 21 wish blocks, each where her render had placed
  its own version (found by matching shapes: `match_live.py`, `match_render.py`, positions in `wall2ren.json`).
  Paint never goes over the jukebox, the garland and bow, the vines, the chairs, the table or the plant.
- **The real Newsstand, identical to the hall's** (`stand.py`, Nov 30): her render's dark wooden case comes out, and
  the stand goes on the white brick from the very picture the hall's stand was made from
  (`tools/ref/newsstand-front.webp`): the 20 covers, their ISSUE tags, the 01-20 / 21-40 / MEMOIRS tabs and the glass
  shelf lines, at the stand's real proportions, from just under the awning down behind the bench. The brick behind it
  is the site's own white-brick photo (`assets/img/post/baked/brick-white.webp`), each course locked onto the wall's
  own mortar lines so it runs straight on into the brick round it. A frame of globe bulbs rings it (drawn like the
  NOW SOARING sign's bulbs; steady, as in the hall). Her NOW SOARING sign, awning, bench, sheepskin, lanterns and
  monstera stay exactly as drawn.
- **Two storeys and the room's light:** `assemble.py` holds the warmth to the room's (11.1 -> 4.6; the room is 4.4),
  puts the live wall's glass roof (snow, branches, string lights) above her garland, and carries the floor forward.
- **Photoreal, like the hall** (`photoreal.py`, Nov 30): the floor becomes the hall's charcoal terrazzo (the room's
  own chips, `assets/img/post/obsidian-floor.webp`, laid in perspective; the jukebox's glow and the candles'
  reflections kept); the brick's thin reddish hairline joints become grey, shadowed mortar lit from above, its faces
  get the fine roughness of the site's white-brick photo (`baked/brick-white.webp`) and a few chipped flecks; the
  mural's paint lets the joints show through, as stencil spray does (the stand's brick is left alone: it's already
  the brick photo); the rest of the brick (the Wishing Wall, above the sign, beside the jukebox) is lifted to the
  Newsstand brick's shade, tint and contrast (faces about 93.5 brightness), with the black paint kept black; and the
  whole picture gets the hall's grain and crispness.
- **The coherence check** (`coherence.py`): the same measurements on the hall and this wall, as browsers get them
  (AVIF). At Nov 30: warmth 4.7 against the hall's 4.9; brick brightness 86.6 / 87.6; black and white points
  0.4-98.8 / 0.4-98.4; grain on the brick 1.09 / 1.10; crispness 31.1 / 30.9.
- **The lights:** `lights.py`, `lights2.py`, `lights_stage.py` find every fairy light (to twinkle) on the wall and on
  the jukebox's garland and edges (on `wall-assembled.png`, before the photoreal pass, so glints aren't taken for bulbs); the candle flames in the lanterns and on the café table flicker.
- **Where everything is:** `jb3json.py` writes `jukebox3.json` (the coin plate, title strips, red buttons, jewel,
  record, bubble tubes, the walk-up's landing box): the same names the page reads, pasted into `JB2` at the top of
  `assets/post-popups.js`.
- **The files:** `export.py`: `jb-wall` (2880 wide, for wide screens) and `jb-wall-phone` (a 1500-wide strip round
  the jukebox, for phones held upright), each as AVIF and WebP, in `assets/img/post/jukebox/`.

Run in this order: run_up.py, match_live.py, match_render.py, mural.py, stand.py, assemble.py, photoreal.py, lights.py,
lights2.py, lights_stage.py, jb3json.py, export.py; then coherence.py out/jb-wall.avif to check it against the hall.

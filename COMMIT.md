# THE POST: the Jukebox set, photoreal (Nov 30)

Commit message: "THE POST: the jukebox's wall, photoreal (real covers, real Wishing Wall)"
Upload (Add file -> Upload files, all at once, commit directly to main): the folders assets, post and tools, plus
README.md and COMMIT.md.

- assets/img/post/jukebox/jb-wall.avif/.webp and jb-wall-phone.avif/.webp (same names): the Jukebox popup's wall is
  now the set designer's photoreal render, sharpened 4x, with the Newsstand identical to the hall's (the real stand,
  covers, ISSUE tags, tabs and glass, on white brick in a frame of globe bulbs, replacing her render's dark case; the Wishing Wall's brick the
  same shade as the Newsstand's) and the real Wishing Wall (the cowboy and every wish, word for word) painted on the brick, under the
  live wall's snowy glass roof. Photoreal like the hall: its charcoal terrazzo floor, grey shadowed mortar and rough
  painted brick, covers under glass, and the hall's grain and crispness. Coherence check against the hall: warmth 4.7 /
  4.9, brick 86.6 / 87.6, grain 1.09 / 1.10, crispness 31.1 / 30.9 (tools/jukebox-set/coherence.py).
- assets/post-popups.js (?v=6; the wall pictures ?v=9): JB2, where everything sits on the new wall (coin plate, title strips, red buttons,
  jewel, record, bubble tubes, every fairy light and candle). Drop a coin, Pick a playlist, the record, the card and
  Press play work exactly as before. On wide screens the card now rests on the floor as one low row (it never covers a
  wish); when it rises, the view settles onto the whole floor.
- assets/post-popups.css (?v=6): the floor-row card.
- post/cafe.html: only the ?v=5 -> ?v=6 on the popup files, so browsers fetch the new ones.
- tools/jukebox-set/: the recipe (its README) and her render. README.md: one line about the jukebox folder.

# THE POST: the Bookstand, curated by Becky Hayward (Nov 30)

Commit message: "THE POST: the Bookstand, curated by Becky Hayward of Credibility & Chaos"

- The Bookstand's six books (BOOKSTAND in assets/post-popups.js): Station Dark: Volume One (Matthew Holvey), The
  Artificial Quill (Ellis Elms), Karaoke Night (John Watson), Fraternal Youth (Darby Jones), Come Here, Little Lamb
  (Mat Bryant) and Poetic Drift (Joel Lymneos). The four To Be Human books came off (their covers stay in the folder,
  unused, in case they come back). Every book faces out once on the turning bookcase (FACES).
- The credit: a two-line label, "Curated by Becky Hayward / Credibility & Chaos" (CURATOR in post-popups.js), always just
  above the bookcase's crown on every screen (it moves with the wall when you look up), and under "On the Bookstand" on
  the shelf, linking to her Substack. On short screens (a phone on its side, a short window) the crown is near the top,
  so there the Bookstand's "Scroll up" cue stays hidden rather than crowd the credit.
- New covers, 780 wide, AVIF and WebP, in assets/img/post/bookstand/: cover-station-dark, cover-artificial-quill,
  cover-karaoke-night (the store's "Copyrighted Material" stamp painted out), cover-fraternal-youth. The small ones
  were sharpened 4x first (tools/speak-faces/esrgan_np.py).
- post/cafe.html: the credit's two lines, and ?v=7 on the popup files so browsers fetch the new ones.

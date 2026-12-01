# THE SPEAK: the Dollar Bill Bar (Dec 1)

Commit message: "THE SPEAK: the Dollar Bill Bar (leave a Heart Dollar and a secret note)"
Upload (Add file -> Upload files, all at once, commit directly to main): the folders assets, speakeasy and tools, plus
README.md and COMMIT.md.

- speakeasy/index.html: the bar room's banknote ceiling is a door now (three spots: the left arch, the right arch, the
  strip over the marquee, all "Dollar Bill Bar"); the bar's panel is Back to Hall | Dollar Bill Bar | Old Fashioned (on a
  narrow phone, DOLLAR BILL BAR goes across the top); #db-minis, where the newest 8 bills sit up among the ceiling's
  painted ones; the popup's bones (#pop-dollar: the sign, the ceiling, the writing card, the close-up, the ledger);
  Caveat joins the web fonts; the two new files are loaded (?v=2026-12-01). Nothing else in THE SPEAK changed.
- assets/dollar-bill-bar.js (new): everything it does. The sign reads DOLLAR BILL BAR / Leave a Heart Dollar and a secret
  note for other visitors. Take a Heart Dollar: a note (80 letters, "Write anything. Everyone will see it.") and a name for
  THE HUMAN line (24 letters; blank = INCOGNITO HUMAN, stamped). Staple it: the Sheet hands back the serial number, the
  bar's date stamp lands, and it goes up on the ceiling for everyone. The ceiling is straight rows, edge to edge, about the
  newest 20 rounded to full rows; the ledger lists every one, newest first, in the ceiling's order. Keep this bill saves
  the picture. Your own say "Yours, still here" when you come back. No links or @handles.
- assets/dollar-bill-bar.css (new): its look (every class starts with db-).
- assets/img/speak/heart-note-1600.webp and heart-note-400.webp (new): the blank 1 HEART note (engraved anatomical heart),
  each downloaded only when needed (the small one for the bills up in the room).
- tools/dollar-bill-bar/ (new): note.py and heart3d.py (the note's recipe), dollar-bill-bar.gs (the script behind Kathi's
  "Dollar Bill Bar" Google Sheet: 40 new bills an hour at most, no repeats of the last 30, tick Hide to take one down),
  and a README explaining all of it.
- README.md: what the Dollar Bill Bar is and where it lives.

QA (GitHub's files as of a47a3a9, served like GitHub Pages, the Sheet answered by a stand-in that follows the script's
rules): desktop, laptop, ultra-wide, iPad both ways, iPhone, iPhone SE, iPhone on its side, Android, reduced motion.
Empty ceiling on launch, first bill (serial from the Sheet, landing, toast, download), a second visitor sees it (not
"yours"), Hide takes it down, a repeat and a link are refused, Google unreachable and a full hour each say so, the
ceiling's rows always full, nothing off screen, no errors; the hall, the marquee, Kathi's chat and the Old Fashioned work
as before.

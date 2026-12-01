# THE DOLLAR BILL BAR (THE SPEAK's bar, Dec 2026)

Visitors take a 1 HEART note, write a secret note on it, sign THE HUMAN line (or stay Incognito Human), and staple it to
the bar's banknote ceiling for every visitor to see. The ledger lists every one ever stapled.

## Where things are

- `speakeasy/index.html`: the popup's bones (`#pop-dollar`), the ceiling's three spots and the panel's DOLLAR BILL BAR
  button in the bar room (all `data-pop="dollar"`), and `#db-minis` (the newest bills up among the painted ones).
- `assets/dollar-bill-bar.js`: everything it does (drawing the bills, the ceiling, the writing card, the ledger, talking
  to the Sheet). Its first comment explains the bones.
- `assets/dollar-bill-bar.css`: its look (every class starts with `db-`).
- `assets/img/speak/heart-note-1600.webp` and `heart-note-400.webp`: the blank note.
- `tools/dollar-bill-bar/dollar-bill-bar.gs`: the script behind Kathi's "Dollar Bill Bar" Google Sheet.

## The Sheet

The "Hearts" tab: `Serial | Date | Note | Name | Hide`. **To take a bill down, tick its Hide box** (untick to put it
back). The script allows 40 new bills an hour (all visitors together) and refuses a note identical to one of the last 30.

To change the script: paste the new version into Apps Script, Save, then Deploy > Manage deployments > pencil >
Version: New version > Deploy. The address stays the same.

## The note (note.py)

`heart3d.py` builds an anatomical heart from simple 3D shapes and renders how light falls on it; `note.py` turns that
into engraved lines (thick where it's dark, thin where it's light, like a banknote portrait) and prints the whole note:
paper with red and blue fibres, a faint underprint, a frame of crossing waves, the 1 medallions, the crimson 9¾ seal,
the oval with the heart, THE SPEAK, ONE HEART, NOT LEGAL TENDER / IT IS TENDER, Kathi's line and THE HUMAN's line.
It needs `fonts/Cinzel[wght].ttf` and `fonts/PinyonScript-Regular.ttf` (Google Fonts) and writes to `out/`.
The serial numbers, stamp, note and name are not in the picture: the page draws them on top of it.

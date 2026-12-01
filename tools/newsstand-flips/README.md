# 20 Days of NOT RISING — the issue flipbooks

This folder turns the 20 issue ebooks (the PDFs the writers get) into the Newsstand flipbooks, and explains
how each issue opens on its own day (Issue N on December N).

## Making the pictures

```
pip install pikepdf pillow          # and poppler (pdftoppm)
python3 newsstand_flips.py EBOOK_FOLDER OUT_FOLDER
```

For each ebook `NOT-RISING-Issue-NN-….pdf` it writes, at 1400 px wide (like the To Be Human flipbooks):

| PDF page | Newsstand file | Why |
|---|---|---|
| 1 (the cover) | `assets/img/flip/issueNN-cover.webp` | The sharpened cover from the PDF |
| 2 to N-1 | `assets/img/flip/issueNN-p01.webp`, `issueNN-p02.webp`, … | The file number is the PDF page number minus 1 |
| N (the back cover) | `assets/img/flip/issue-back.webp` | It's the same in every issue, so there's one shared file (the script checks they match) |

Everything goes in the one folder `assets/img/flip/`, so each GitHub upload (at most 100 files) goes to one place.

It also reads every link in the PDF (the **Subscribe on Substack** button) and writes its spot on the page to
`OUT_FOLDER/flips.json`, in design pixels: a page is 816 × 1056, which is the PDF's points × 4/3.

## Where it lives in `assets/data.js`

- **`ISSUES`**: one entry per issue, under the writer's key (`"jennifer-houle"`, `"jennifer-hong"`, …):
  `kind: "pages"`, `coverImg`, `pageDir`, `pageCount` (N − 2), `back: "issueBack"`, one black inside back cover
  (`insideBack: "#000"`, so the Subscribe page faces a page and the back cover sits alone, as in the PDF), and
  `links` (the Subscribe button, opening the writer's Substack in a new tab).
- **`FEATURES`**: each issue has `issue: "<key>"` and `opens: "2026-12-NN"`.

## How an issue waits for its day (`assets/newsstand.js`, `waiting()` and `live()`)

- Before `opens` (midnight, in the reader's own time zone), the cover shows its **Coming December N** marquee,
  exactly as before.
- If the issue has a `teaser`, the cover opens the teaser instead until its day (only Issue 01 has one,
  `"jennifer-houle-teaser"`, its 11-page preview until Dec 1). Issue 19's old preview (`"dan-korus-teaser"`) is
  still in `ISSUES` but not shown: Kathi wanted Issue 19 to show the marquee like the others.
- From `opens` on, the cover opens the full flipbook. Nothing has to be uploaded on the day.
- To proof every issue before its day, add `?full` to the Newsstand address.
- The share pages `issue/NN/` forward to `newsstand/#<key>`, which opens that issue directly (from its day on).
- A link made for Issue 01's teaser (`#jennifer-houle`) still opens the teaser until Dec 1.

# 777 Daydream St.

The NOT RISING Trading Post, Newsstand and Speakeasy, built as a small website of its own. WordPress isn't involved.

Live address: **https://nebularising.media/thetradingpost/**

---

## What's in the folder

```
index.html              the street: the Trading Post storefront (the front door)
newsstand/index.html    the Newsstand (through the magazine window)
speakeasy/index.html    THE SPEAK (behind door 9¾), as a STAGE SET like THE POST: four of Kathi's renders, one per room
                        (the passage, the hall, the stage, the bar) plus THE CELLAR through the red door and THE REST through the
                        RESTROOM door (its walls open Kevin Kermes's 3x5 Napkin), with everything live laid on top in percentages of each
                        picture. Its look, bones and behaviour are all in this one file. What's on the stage, what Dan says
                        on it, and what Kathi says at the bar: assets/data.js, PART 4.
assets/map.js           THE MAP OF NEBULA (Dec 2026): the Winter Ball's scavenger hunt, the constellation Aquarius, eleven stars
                        that light up gold as guests explore, in the order of the street: Nebula 9 (wings and crowns, a
                        pose, Merch, the guestbook, the theater), THE SPEAK (the Dollar Bill Bar, THE CELLAR,
                        THE REST), Nebula Cafe (the Jukebox, the Word Jar, the Bookstand).
                        One file for every room, Nebula 9 included (it loads /thetradingpost/assets/map.js): the stars are kept in
                        the browser, so a star lit in one room is lit in all of them. Its button joins the Music and Sound buttons
                        in each room's corner (from Dec 20; backstage browsers before). The list of stars, their words and their
                        doors (Nebula 9 ?go=, THE POST cafe#juke/#cafe, THE SPEAK #bar/#cellar/#rest) are at the top of the file; each room's own
                        file says where it lights its stars (search for NRMap).
assets/dollar-bill-bar.js / .css   THE DOLLAR BILL BAR, at THE SPEAK's bar (Dec 2026): visitors write a secret note on a 1 HEART
                        note, sign THE HUMAN line (or stay Incognito Human) and staple it to the bar's ceiling for every visitor; THE LEDGER
                        keeps every one. The bills live in Kathi's "Dollar Bill Bar" Google Sheet (tick Hide to take one down).
                        In the hall, a crystal sign (.db-pin in speakeasy/index.html) points up to it.
                        The popup's bones are #pop-dollar in speakeasy/index.html; the blank note is assets/img/speak/heart-note-*.webp;
                        the note's recipe and the Sheet's script are in tools/dollar-bill-bar/ (its README explains all of it).
assets/img/speak/       THE SPEAK's four rooms, each in three or four widths (the browser downloads only the size the screen needs).
                        Sharpened 4x with Real-ESRGAN (realesr-general-x4v3) before sizing. The marquee boards are painted blank:
                        their letters are live. Kathi's and Dan's faces are their real likeness; the stage is the set designer's
                        close-up of the hall's own stage; restroom-dark.webp is
                        the hall's RESTROOM sign with REST dark, flickered on top of the hall (the blink). Made by
                        tools/speak-faces/hall_bar.py (the recipe, explained at its top; faces.py holds the faces), then the
                        opening-day finish: faces_nov8.py (the faces, from one podcast frame), shadow_banned.py (the red door's
                        SHADOW / BANNED plaque), hair_texture.py (Dan's hair), speak_grade.py (every room's warmth held to 5-10).
                        Since Dec 1 Kathi's face and beanie at the bar are her Nebula Cafe face and beanie (bar_face_nebula.py).
                        THE CELLAR (cellar-*.webp), the library since Nov 22: tools/speak-faces/cellar_room.py (the set
                        designer's render sharpened 4x with esrgan_np.py, the coherence filter every room has, warmth about 8,
                        the TV's words set again in Oswald by cellar_tv.py, and the coffee table's
                        stack of TO BE HUMAN, Season 2 built by cellar_tbh.py). (cellar_screen.py made the Nov 8 stone cellar's TV.)
                        THE REST (rest-*.webp) and its popup's napkin (napkin-kevin.webp, Kevin's napkin exactly as he made it):
                        tools/speak-faces/rest_newsprint.py (the recipe, Nov 21 evening: the set designer's newsprint render
                        sharpened 4x with esrgan_np.py, the same upscaler in plain numpy; Kevin's napkin set over the arch in
                        place of the render's redrawn portrait, framed by Prohibition clippings (no bare wall); her 3x5 answers
                        set as Prohibition newspaper articles, her-words.txt; the wallpaper one aged cream). rest_paper.py
                        draws the clippings and articles (fonts/: Old Standard, open licence).
                        The dictionary-papered first version was made by rest_room.py (with rest_rug.py, rest_wallpaper.py,
                        dictionary.py and notes.py); kept so it can be made again.
post/cafe.html          THE POST, the room inside, as a STAGE SET: the same 3D box and camera as the original
                        room, but every wall, the floor, the roof and everything standing in the room is one
                        finished photo. Four clickable spots on the walls open four popups. (Its look, bones
                        and behaviour are all in this one file.) Its address is .../post/cafe
post/recipe.html        the live room THE POST is photographed from (post.js, post.css, post-roof.js build it).
                        Visitors never see it. To change the room: change the recipe, then re-photograph:
                          node tools/bake-stage.js   the room, piece by piece -> assets/img/post/stage/ + assets/post-stage.js
                          node tools/bake-post.js    the Nebula Cafe popup picture -> assets/img/post/room/cafe.webp
post/index.html         points to post/cafe.html (THE POST's old address, .../post/, so old links still land in the room)
post/preview.html       points to post/cafe.html (it was the preview while THE POST was being rebuilt)
assets/post-stage.js    the stage set's list: every photo and where it stands, in metres (written by bake-stage.js)
tools/                  the recipes for the pictures: speak-faces/ (THE SPEAK's real faces), cut-lounge.py (the lounge, cut from Kathi's photo),
                        render-monstera.py (the pink plant, a 3D render), bake-stage.js, bake-post.js, and others

assets/data.js          ← THE ONE FILE YOU EDIT
assets/storefront.js    the storefront's engine
assets/newsstand.js     the newsstand's engine (pages, flip book, rack)
assets/storefront.css   how the storefront looks
assets/newsstand.css    how the newsstand and the magazines look
assets/vendor/          the page-flip library (hosted here, so no outside service is needed)

assets/img/storefront/  the storefront, baked: the building, ivy, doors and shop windows as finished pictures
                        (one set for phones, one for bigger screens) plus the black-and-white "Teleporting" picture.
                        Made by: node tools/bake-storefront.js  (run it again after changing the building or the ivy)
                        WINTER is different: the whole street is one finished picture, Kathi's snowy holiday picture.
                        Bigger screens: winter-desk-stage.webp (made by tools/make-stage.py from tools/ref/winter-stage-ref.webp).
                        Phones: their own tall picture, winter-phone-stage.webp (made by tools/make-phone-stage.py from
                        tools/ref/winter-phone-stage-ref.webp). STAGES in storefront.js says where each sign, door and window
                        sits on each picture (STAGES.winter, and STAGES.winter.phone for phones).
assets/season.js        ← THE WEATHER DIAL: one word picks the season for the street and THE POST ("fall" or "winter")
assets/snowfall.js      the falling snow (the street, and outside THE POST's glass roof); its settings are at the top
assets/img/post/room2/  THE POST's room picture: room-2400/1600/phone (autumn) and room-*-winter (winter: the roof from
                        Kathi's winter mockup, made by tools/make-post-winter.py), plus roof-glass-*.webp, the shape of the
                        glass, so the snow only shows through the panes. The poster on its wall: tools/post-poster.py
assets/img/post/jukebox/  THE POST's Jukebox popup: its wall (jb-wall, and jb-wall-phone for upright phones), from the set
                        designer's photoreal render with the real covers and the real Wishing Wall laid in. Made by
                        tools/jukebox-set/ (its README says how). Where the coin, strips and lights sit: JB2 in post-popups.js
assets/img/             every photo, as WebP files
assets/img/thumbs/      small copies of the covers, for the rack and the shop window
assets/img/tbh-s2/      To Be Human Season 2, page by page
assets/img/tbh-holiday/ To Be Human Holiday Special, Episode 1 in full, page by page (kept off the shelf for now)
assets/img/tbh-holiday-teaser/  To Be Human Holiday Special teaser, page by page (the one on the Memoirs shelf)
```

**How the pieces fit.** Each page is a skeleton (the `.html` file). It loads its look (`.css`), its content (`data.js`), and its engine (`.js`). The engine reads the content and builds what you see. To change *what* is on the site, you only touch `data.js` and add pictures. The engines and stylesheets stay the same.

**Why it loads fast.**
- Photos are separate WebP files. The browser downloads one only when it's needed: the rack loads small cover thumbnails, a magazine's photos load when someone opens it, and a memoir's pages load as they're turned.
- The code is split into files, so the browser keeps them after the first visit. A returning reader downloads almost nothing.
- The storefront is baked: the building, ivy, doors and shop windows are pictures painted ahead of time, so a visitor's phone just shows them instead of painting every brick and leaf itself (that took a mid-range phone about 5 seconds; the colour building now arrives in under 2). While they load, a black-and-white picture of the street shows with a "Teleporting . . ." sign.
- Measured (Nov 2026): the storefront downloads about 1 MB on a phone and about 2 MB on a big screen; the newsstand about 330 KB. The old single-file page was 10.9 MB.

---

## Putting it on GitHub (first time)

GitHub's upload page takes at most 100 files at a time, so the site comes in two zips:

- **Part 1** holds everything except one memoir's pages (93 files).
- **Part 2** holds the `tbh-s2` folder (48 files).

1. **Make the repo.** On github.com, signed in as `thisisnotrising`, click **New repository**. Name it `thetradingpost`, set it to **Public**, and click **Create repository**.
2. **Upload part 1.** On the new repo page, click **uploading an existing file**. Unzip part 1, open the folder, select *everything inside it*, and drag it all onto the upload box. Scroll down and click **Commit changes**.
3. **Upload part 2.** In the repo, click into `assets`, then `img`. Click **Add file → Upload files**. Unzip part 2 and drag the `tbh-s2` folder onto the box. Click **Commit changes**.
4. **Turn the website on.** Go to **Settings → Pages**. Under "Build and deployment", set Source to **Deploy from a branch**, Branch to **main**, folder to **/ (root)**. Click **Save**.
5. **Wait a minute or two**, then open https://thisisnotrising.github.io/thetradingpost/

To link it from thisisnotrising.org, add that address to your WordPress menu as a custom link.

---

## Everyday changes

**To edit anything:** open `assets/data.js` on github.com, click the pencil icon, make the change, and click **Commit changes**. The site updates within a minute or two. (If you don't see it, refresh the page.)

### Add a new issue

1. **Cover.** Save the Canva cover as an image. Upload it to `assets/img/` (for example `issue19-cover.webp`). Upload a small copy, about 360 pixels wide with the *same file name*, to `assets/img/thumbs/`. If you skip the small copy, the full cover loads instead. It still works, just a bit slower.
2. **Name it** in `data.js` under `IMAGES`: `cover19: "issue19-cover.webp",`
3. **Add the feature** at the end of `FEATURES`:
   `{ name: "Writer Name", date: "2026-11-08", url: "https://thisisnotrising.org/...", cover: "cover19" }`

The issue appears on the rack and in the storefront window together, and the "Coming soon" note leaves that slot by itself.

4. **THE POST's stand.** The Newsstand stand inside THE POST is part of the room's picture, so it doesn't update by itself. After steps 1–3, run `python3 tools/post-newsstand-cover.py 20` (the issue number). It paints the cover into its pocket in the fall and winter pictures, lit like the covers around it. Each pocket's corners are listed in `SLOTS` at the top of that file; a new pocket needs measuring once. If THE POST's room picture is ever replaced, run it again.
   (Nov 22: the clean stand, `tools/post-newsstand-front.py`, painted over a few of the frame's bulbs; `tools/post-newsstand-bulbs.py` puts them back from the picture before it. If the front script is ever run again, run the bulbs script right after it.)

**WebP or JPG?** Either works: just write the real file name in `IMAGES`. WebP files are smaller. https://squoosh.app converts and resizes for free in your browser.

### Swap a photo in THE POST's Gallery

1. **Make the print.** Add the photo to `PHOTOS` in `tools/tone-gallery.py` and run it on a folder holding just that one original (any photo not in the folder is skipped). It turns the photo black and white in the Wishing Wall's two tones (like every print in the exhibit), saves the print and a small copy for the wall, and prints the photo's `ar` (its shape).
2. **Upload** the print to `assets/img/post/gallery/life-exhibit/` and the small copy, with the *same file name*, to `assets/img/post/gallery/life-exhibit/wall/`.
3. **Change its line** in `data.js` under `GALLERY`: the file name, `ar`, `crop` (which part shows in the square on the wall) and `alt` (what's in the photo, for screen readers). The Gallery popup updates by itself.
4. **Re-photograph the wall.** The room's black brick wall is a baked picture, so the old photo stays on it until the stage is re-baked (`node tools/bake-stage.js`, see above). Only the right-wall pictures that hold that photo change; upload just those to `assets/img/post/stage/wide/` and `.../narrow/`.

### Other switches in `data.js`

| What | Where | Example |
|---|---|---|
| Issue 01 preview length and end date | `preview:` inside `"jennifer-houle"` | `preview: { pages: 11, until: "2026-12-01" },` (delete the line to show the full issue) |
| Month in the "Coming December 17" popup | `RELEASE_MONTH` | `"December"` |
| Rack tabs | `TABS` | `[[1, 20], [21, 40], [41, 60]]` |
| Where each door goes | `LINKS` (Part 2) | `""` means "opens soon" |
| Words on the building | `SIGNS` (Part 2) | `marquee: "GRAND OPENING"` |
| The letter board up close | `LINKS` → `marquee` and `SIGNS` → `marqueeButton` (Part 2) | clicking the board shows it up close with a button: `marqueeButton: "Read Press Release"` opens the press release link. `""` link = no popup |
| The NOT RISING sign up close | `LINKS` → `magazine` (Part 2) | `"https://thisisnotrising.org/"`. Clicking the sign shows the cover that's on thisisnotrising.org, with a READ THE MAGAZINE button |
| Which cover the sign shows | the site's Tagline on WordPress (the line under NOT RISING) | "VOL. 1 ..." shows Vol. 1's cover, "ISSUE 20 ..." shows Issue 20's. Keep `MAGAZINE_COVER` → `line` (Part 2) the same: it's what shows until WordPress answers |
| The GET A PRINT COPY button on the issues | `PRINT_BUTTON` and `PRINT_VOLUMES` (Part 1) | `{ issues: [1, 20], name: "NOT RISING Vol. 1", url: "..." }` |

**Signs never leave the street by themselves.** The letter board, the NOT RISING sign, the A-frame sign and the poster in the window only open their popup. The button in the popup is the one way out, and it opens in a new tab, so the street stays open behind it.
| Which season shows | `assets/season.js` (not data.js) | `window.NR_SEASON = "winter";` change the word, commit; the street and THE POST both follow it |
| Seasons with baked pictures | `BAKED` (Part 2) | `["fall", "winter"]`; a season not listed is painted live (slow on phones). Winter uses its stage picture |
| Posters in the window | `POSTERS` (Part 2) | book, author, cover, link. THE POST's wall poster is a picture: after a change run `tools/render-poster.js` then `tools/post-poster.py` |

**Check the full Issue 01 before Dec 1:** add `?full` to the newsstand address: `.../thetradingpost/newsstand/?full`

---

## Where it's hosted

The site lives at **nebularising.media/thetradingpost**. The account's own site repo, `thisisnotrising.github.io`, has the custom domain `nebularising.media` (four A records at GoDaddy point it to GitHub), and every other Pages repo on the account, this one included, is served under that domain by its repo name. Nothing in the site had to change for the move: every link is written relative to the page it's on.

---

The page-flip library is StPageFlip by Nodlik (MIT licence). Its licence is in `assets/vendor/`.

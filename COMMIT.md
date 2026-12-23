# FUTURE 20, the Vol 1 poster, Get a Print Copy, To Be Human on the Bookstand, the sign's cover (Dec 23)

- Kathi: the letter board reads NOW SOARING / FUTURE 20 (was NRM FUTURE 20). SOARING in data.js.
- Kathi: the Vol. 1 poster reads NOT RISING Magazine / Vol 1 / the cover / Available Worldwide / Exclusively at The
  Trading Post, in her capitals. POSTERS in data.js.
- Kathi: every open issue on the Newsstand has a GET A PRINT COPY button to Vol. 1's card in Nebula 9's Merch
  (https://nebularising.media/?go=vol1). Its words and which issues are in which volume: PRINT_BUTTON and PRINT_VOLUMES
  in data.js. Vol. 1's own preview has the same words (still straight to its paperback). The memoirs keep PAPERBACK.
- Kathi: To Be Human Season 1, Season 2 and the Holiday Special are on the Bookstand, with the Memoirs shelf's own cover
  pictures; Buy it opens each one's card in Merch (?go=s1, ?go=s2, ?go=hs). BOOKSTAND and FACES in post-popups.js.
- Kathi: the NOT RISING sign always shows the cover that's on thisisnotrising.org. storefront.js reads the site's Tagline
  ("VOL. 1 | ISSUES 1-20 | 2026") and shows the cover it names; MAGAZINE_COVER in data.js.
- New versions, so browsers fetch the new files: index.html, newsstand/index.html, post/cafe.html.

# The Jukebox's second playlist: John A. Nieves's "Winter" goes on top (Dec 19)

THE POST, commit messages: "THE POST: Jukebox playlist 2, Winter, on top (1/3: code)", "(2/3: page, ?v=14)", "(3/3: notes)"
- Kathi: John A. Nieves's Trading Post Jukebox 2: Winter (published Dec 18) is a new playlist on the Jukebox, at the top
  of the title strips (A1); his first, Reading and Sipping, moves to second (A2). Picking a strip opens that playlist's
  own post in a new tab; a third, blank strip still says "More playlists soon".
- Code: the single JUKEBOX block in assets/post-popups.js becomes PLAYLISTS, a list read top to bottom (title, artist,
  url, and optionally opens/soon to hold one back until a set time). To add the next playlist, add a line at the top.
  The unused per-song strips (songs: []) came out. post/cafe.html loads post-popups.js as ?v=14.

# The launch poster's button opens Vol. 1's own card (Dec 19)

Storefront, commit messages: "Storefront: launch poster opens Vol. 1's card in Nebula 9 (1/2: data)", "(2/2: page and notes)"
- Kathi: GET YOUR COPY on the Vol. 1 Global Launch poster now opens Vol. 1's own card in Nebula 9's Merch (its Preview and
  paperback buttons), https://nebularising.media/?go=vol1, instead of the whole Merch shelf. LINKS.vol1 in data.js; the
  poster's link is "vol1". (Before Dec 20, Nebula 9 still shows its "Merch opens Dec 20" card.)
- index.html loads data.js as ?v=20261219-vol1.

# The Newsstand window becomes the Vol. 1 Global Launch poster (Dec 19)

Storefront, commit messages: "Storefront: Vol. 1 Global Launch poster in the Newsstand window (1/4: pictures)",
"(2/4: code)", "(3/4: page and notes, ?v=20261219-launch)", "(4/4: tools)"
- Kathi: the storefront's Newsstand window is replaced by a poster for the Global Launch of Vol. 1, linking to Merch.
- The poster is the same kind as the To Be Human poster next door, the same size and level with it: NOT RISING MAGAZINE /
  GLOBAL LAUNCH, the Vol. 1 cover, ON SALE DEC 20, 2026, Exclusively at The Trading Post (Kathi's words). Its words are
  a line in POSTERS (data.js), marked newsWindow: true; its bottom line is the new "title" field, shown exactly as written. Take that line away and the little Newsstand comes back by itself.
- Tapping it opens it up close, like every sign on the street, with a GET YOUR COPY button to LINKS.merch:
  https://nebularising.media/?go=tree, which opens Merch's card in Nebula 9 (before Dec 20, Nebula 9 shows its
  "Merch opens Dec 20" card instead). The window itself is no longer a link to the Newsstand; the Newsstand is still
  through door 10 (THE POST's directory) and the NOW SOARING sign.
- Pictures: THE NEWSSTAND's gilt lettering is painted out of both winter street pictures (new step 3b in
  tools/make-stage.py and tools/make-phone-stage.py, NEWS_LETTERING = False; both tools reproduce the old pictures
  exactly without it, so only the lettering changed). The black-and-white Teleporting pictures get the same empty window
  (tools/teleport-news-window.py). Picture versions are 20261219-launch.
- Code: storefront.js, both windows now hang a poster the same way (hangPoster); index.html loads storefront.css,
  data.js and storefront.js as ?v=20261219-launch.
- Browsers can hold the old pictures for a few minutes; a hard refresh (Ctrl/Cmd+Shift+R) shows the new ones.

# To Be Human covers: the same labels on all three books (Dec 17)

Memoirs shelf and THE POST, commit messages: "Memoirs shelf: To Be Human covers with matching labels (A MICRO MEMOIR /
NOT RISING MAGAZINE)", "Poster: Holiday Special cover label reads NOT RISING MAGAZINE (popup, THE POST wall,
Bookstand)", "Notes: To Be Human cover labels"
- Kathi: every To Be Human cover now reads A MICRO MEMOIR bottom left and NOT RISING MAGAZINE top right (Season 1 said
  SEASON 1; Season 2 and the Holiday Special said THIS IS NOT RISING). The print covers changed first; the site's
  pictures are cut from them, at the same sizes and framing as before.
- Memoirs shelf: memoir03-cover (Season 1), memoir01-cover (Season 2, also THE SPEAK's copy), memoir02-teaser-cover and
  memoir02-cover (Holiday Special). The storefront's window poster is drawn live from memoir02-teaser-cover, so it
  follows on its own.
- The poster pictures (post/poster-to-be-human and -wall) and THE POST's pictures that show it (room2/room-2400 and
  room-1600, holidays and fall; bookstand/bs-wall and bs-wall-phone): only the cover's label changed, by
  tools/post-poster-label.py, which uses post-poster.py's own steps but adds just the difference inside the label's
  box. tools/ref/poster-previous.webp is now the new wall poster, ready for the next swap.
- Nebula 9 (its own repo) got the same covers the same day: the Merch tree and the Nebula Theater film.
- Browsers can hold the old pictures for a few minutes; a hard refresh (Ctrl/Cmd+Shift+R) shows the new ones.

# Holiday Special teaser: prints go on sale Dec 20 (Dec 15)

Newsstand, commit messages: "Newsstand: Holiday Special teaser's last page announces the prints (1/3: picture)",
"(2/3: link)", "(3/3: notes)"
- Kathi: the teaser's last page (assets/img/tbh-holiday-teaser/p13.webp) now reads PRINTS GO ON SALE EXCLUSIVELY AT THE
  TRADING POST ON DEC 20., with GET YOUR COPY AT NEBULARISING.MEDIA as its bottom line (was TEA TIME STARTS WED 11:11 AM
  SLC / READ ON SUBSTACK.). Same page design: the header, the cream paper and the brown ink stay; the headline is set in
  Inter Tight Bold and the bottom line in Roboto Medium, matched letter for letter to the old page.
- The bottom line is a link to nebularising.media (links in ISSUES["to-be-human-holiday-special"], data.js); it used to
  open Episode 1 on Substack. Its invisible button was widened to fit the longer line.
- Browsers can hold the old page for a few minutes; a hard refresh (Ctrl/Cmd+Shift+R) shows the new one.

# The street gets door 9: Nebula 9 (Dec 9)

Storefront, commit messages: "Storefront: door 9 (1/6: pictures)", "(2/6: link card)", "(3/6: code)", "(4/6: page)",
"(5/6: tools)", "(6/6: the two reference pictures)"
- Kathi's new winter street, with white door 9 under the NR canopy beside the Speakeasy's red door: a wide picture
  (winter-desk-stage.webp, from tools/ref/winter-stage-ref.webp by tools/make-stage.py) and a tall one for phones
  (winter-phone-stage.webp, from tools/ref/winter-phone-stage-ref.webp by tools/make-phone-stage.py). Both tools paint
  out the frozen flakes and the painted marquee words, poster and Newsstand covers (the real ones are set on live),
  and light SPEAK while EASY stays faded. The phone tool also lays the wide picture's gold 9 on door 9's glass (Kathi:
  "just 9 on both") and stands the wide picture's RAMH A-frame on the phone's pavement (the phone picture had none).
- Door 9 opens like the other doors (it swings on its right, the light behind it) and leads to nebularising.media,
  Nebula 9 itself (LINKS.nebula9 in data.js). A floating crystal NEBULA 9 sign with a down arrow hangs on the canopy's
  edge (words: SIGNS.nebula9); tapping it opens door 9. On phones it's smaller, kept inside the screen's edge.
- New numbers for every spot on both pictures (STAGES.winter and STAGES.winter.phone in storefront.js), each picture
  with a version (v) so browsers fetch the new one. Door 9 is G.door9 and the sign's spot G.nebula; a street without
  them (the fall street) hides both.
- The marquee's two lines sit a touch smaller on both pictures (the new boards are shorter), and on phones the
  NOW SOARING sign hangs a little lower, in the gap above THE POST, so it never covers the writer's name.
- New black-and-white Teleporting pictures and a new link card (share-card.jpg) showing door 9 and its sign.
- tools/speakeasy-sign-easy.py no longer touches the winter pictures (their EASY is faded by the two make tools).

# The Jukebox's wall: its Newsstand opens the Newsstand (Dec 1)

THE POST, commit messages: "THE POST: the Newsstand on the Jukebox's wall opens the Newsstand (1/2: code)" and
"(2/2: page, ?v=11)"
- Kathi: clicking the Newsstand in the Jukebox popup opens the Newsstand. A button (#jb-news, post/cafe.html) covers
  the NOW SOARING sign and the stand under it, down to the bench (its place in the wall picture's pixels, NEWS in
  post-popups.js, turned into percent so it stays on the stand at any size). It's a "spot", like the five in the room,
  so it lights the same faint way under the mouse, and its data-pop="newsstand" goes through the page's one door in.
- The jukebox closes as the Newsstand opens over it (so a phone isn't holding both), and closing the Newsstand brings
  you back to the room, just where you stood.
- Held upright, a phone shows only the jukebox's part of the wall (the Newsstand is off to the left), so this is for
  wide screens and phones on their side.
- post/cafe.html loads the popup files as ?v=11.

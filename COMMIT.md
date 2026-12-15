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

# The Bookstand doesn't go black on iPhones (Dec 1)

THE POST, commit messages: "THE POST: the Bookstand light enough for iPhones; John's playlist on now (1/2: code)"
and "(2/2: page, ?v=9)"
- What happened: in Brave on an iPhone, opening the Bookstand turned the room black and nothing answered. The popup was
  open but never drawn. A phone keeps a separate layer for every moving piece on screen, and the Bookstand had 552 of
  them (the Jukebox has about 230): each of the ~350 fairy-light bulbs on the turning bookcase twinkled on its own timer,
  and all 150 of the wall's bulbs twinkled even where the phone shows no wall.
- The bookcase's bulbs (post-popups.js, twinkle): each side's bulbs are dealt round into 4 strings. The bulbs on a
  string stand still and the whole string fades up and down on its own timer (4 timers drifting apart still read as
  bulbs twinkling at random). A side is now 4 moving layers, not 90. The same bulbs, in the same places, as bright.
- The sides turned away from you (render, .away) rest their strings until they come round again, so only the two
  sides you can see are moving.
- The wall's bulbs (layoutBooks): held upright, only the ones on the phone's part of the wall twinkle, as the
  Jukebox's wall has done since Nov 28.
- Measured in a phone-sized browser: 552 layers down to 136; 517 moving things down to 103. On a computer, 510 down
  to 164. It looks the same: the before and after pictures match.
- post/cafe.html loads the popup files as ?v=9.
- Checked against Brave's own blocking engine (adblock-rust, with Brave's default lists): it blocks none of THE POST's
  requests and hides none of its elements. With Shields on, Brave just leaves the page less room, and 552 layers
  didn't fit.

THE JUKEBOX (same commit): John's playlist switched on early, at Kathi's word (Dec 1, 9:30 AM MT, instead of the
11:11 AM reveal): A1 plays now, and Press play opens his post (post-popups.js, JUKEBOX.opens).

# The Jukebox: drop a coin, pick a playlist, read (Dec 1)

THE POST, commit messages: "THE POST: the Jukebox opens John's post when you pick his playlist (1/2: code)" and
"(2/2: page, ?v=10)"
- Kathi: no third popup. The "Now playing" card is gone: drop a coin, pick the playlist on the title strips, and John's
  post opens in a new tab straight away (post-popups.js, play).
- It opens in the tap itself, first thing: a phone only lets a page open a new tab while it's answering a tap, not a
  moment later (the card used to rise 2.3 seconds after the pick, too late for that).
- Back on THE POST's tab, the jukebox is playing it (the record spins, the jewel glows), and the coin slot is ready
  again ("Drop a coin") for another play.
- Taken out with the card: its markup (post/cafe.html), its styles (post-popups.css: .jb-card and its words, the
  short-screen row) and the code that placed it (layoutJuke); JUKEBOX's kicker and line, which only the card showed.
- post/cafe.html loads the popup files as ?v=10.

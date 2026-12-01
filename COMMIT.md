# THE SPEAK: the Dollar Bill Bar fills in, and Kathi talks when you tap her (Nov 30, late)

- assets/dollar-bill-bar.js: the ceiling shows every bill until it holds about 20; only then the newest 20, rounded up
  to full rows. (It used to round down too, so 3 bills on a phone, 2 across, showed 2.) A "write" button elsewhere on
  the page (Kathi's LEAVE A NOTE) opens the Dollar Bill Bar straight to a blank Heart Dollar.
- assets/dollar-bill-bar.css: the "You left this" tag sits on its bill and the "Stapled" note floats at the bottom of
  the screen (both were pushed out of place by the page's crystal glass, which the page reads after this file); the
  sign's DOLLAR BILL BAR stays on one line on narrow phones; on tiny screens the buttons stack.
- assets/data.js (NRSPEAK.BAR.buttons): two buttons after Kathi's last line, LEAVE A NOTE | BUY ME AN OLD FASHIONED.
- speakeasy/index.html: Kathi's bubble no longer starts by itself or loops. As you arrive, a quiet "…" by her face;
  tapping her (or the "…") plays her lines once, her last line stays with the two buttons under it, and tapping her
  again starts over. Her buttons never run off the screen (side by side on wide screens; on phones stacked, smaller,
  as wide as the longer one). On a
  phone on its side the hall's SCROLL DOWN sits bottom right, off the marquee. data.js and the bar's files fetched
  fresh (?v=2026-12-01b / -c).

QA (served like GitHub Pages): the full Dollar Bill Bar pass on nine sizes plus reduced motion; nothing past the
screen's edges on ten widths from 280px to desktop; three bills all up on a phone; the tag on its bill; the toast at
the bottom; Kathi quiet until tapped, once through, again on a tap; LEAVE A NOTE opens a blank Heart Dollar; BUY ME AN
OLD FASHIONED opens the card; no errors.

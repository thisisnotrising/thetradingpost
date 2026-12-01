# One-tap doors in THE SPEAK; no "Scroll up" in the Jukebox and the Bookstand (Dec 1)

THE SPEAK (speakeasy/index.html), commit message: "THE SPEAK: every door opens on one tap, even mid-glide"
- On an iPhone, a swipe keeps the page gliding for a moment, and a tap during the glide only stops it: Safari never turns
  it into a click, so the passage's door (and "Open the door") needed a second tap. Every door in THE SPEAK (anything
  with data-room: the passage's door and button, the hall's spots and panel, the Dollar Bill Bar sign, the way back)
  now also answers the touch itself: a short, still tap (under 12 px and 0.7 s) that lifts on the same door goes
  through at once, and the click that would follow is cancelled, so it never goes twice. A swipe that starts on a door
  doesn't open it. Mouse and keyboard work as before. The doors also skip the iPhone's wait for a double-tap zoom
  (touch-action: manipulation).

THE POST, commit message: "THE POST: no Scroll up cue in the Jukebox and the Bookstand"
- Kathi's rule: a navigation hint must lead somewhere. The "Scroll up" cue at the top of the two popups is gone
  (post/cafe.html, its two <p class="look-cue">; post-popups.js and .css). Looking up to the roof still works (wheel,
  drag, arrow keys); nothing points to it.
- post/cafe.html loads the popup files as ?v=8, so browsers fetch the new ones; a page saved from before keeps working
  (its leftover cue is hidden).

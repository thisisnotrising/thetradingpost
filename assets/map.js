/* ============================================================
   THE MAP OF NEBULA · 777 Daydream St.                    (assets/map.js)
   The Winter Ball's scavenger hunt (Kathi, Dec 15): a star chart of Nebula. Eleven stars, one for each thing to see,
   and each lights up gold when a guest does it. Just for fun: no tickets, no prize, nothing to lose.

   HOW IT WORKS, IN PLAIN WORDS
   1. ONE FILE FOR EVERY ROOM. The street, THE POST, THE SPEAK and Nebula 9 all load this file (Nebula 9, a separate
      site on the same address, loads /thetradingpost/assets/map.js). Every room on the same address shares one
      browser notebook ("localStorage"), so a star lit in THE SPEAK is already lit when the guest walks into Nebula 9.
   2. THE STARS are listed once, in STARS below: what to do, where it is, and the door that takes you there.
   3. A ROOM LIGHTS A STAR with one line: NRMap.stamp("jukebox"), or, if this file hasn't loaded yet (a slow phone),
      (window.NRMapQ = window.NRMapQ || []).push("jukebox"), and the star lights as soon as it does. (Each room's own
      file says where.)
      A small note slides in at the top ("Star 7 of 11 lit"); tapping it opens the map.
   4. THE MAP BUTTON sits with the Music and Sound buttons in the corner (sound.js's bar), dressed like them, in every
      room AND in every card (Kathi, Dec 16: "universally across ALL cards"): the bar moves into whichever card is open,
      and the three buttons move together. Tapping it opens the map over the card, and the map's x goes back to that
      card. While the map is open the button is gold, and tapping it again closes the map. If a room has no sound bar,
      the map makes its own corner button.
   5. GOING THERE. Every star on the map is a door: in the room it belongs to, it opens that place right there
      (the room tells the map how, with NRMap.local); from anywhere else it walks you through the door to that room,
      which opens the place when you arrive (Nebula 9: ?go=booth; THE POST: #juke; THE SPEAK: #bar).
   6. WHEN. The map and its button appear from the Ball's first night, Dec 20 (OPENS). Before that, only a browser
      that has been backstage (any room's ?backstage, as for the sound) sees them, to test.
   7. THE STARS ARE AQUARIUS (Kathi, Dec 15), the Water Bearer, as it really is in the sky (east on the left, as on a
      sky chart), drawn with the figure's usual lines: the arm out to Albali, the head (Sadalmelik), the Water Jar
      (Sadachbia, Zeta, Eta), the stream of water pouring from it (Lambda, Psi-1, b1 Aquarii), the body (Ancha, Iota)
      and the leg (Sigma, Tau, Skat, 88 Aquarii). Kathi chose which star is which stop: the foot, the knee, the water,
      above the water and the jar's tip are Nebula 9; the hip and the two stars below it are THE SPEAK; the face, the
      arm and the hand are Nebula Cafe. The figure's four other stars (Skat, Lambda, Zeta, Sadachbia) are drawn too,
      not stops: each lights once the stops it leads to are lit, so the whole figure glows at the end. Sadachbia, on
      the jar, joins the line from the face down to the hip (Kathi's choice: the jar held at the shoulder), not the
      face itself; that joint (JOINTS) is a point on the line, not a star.
      Every star sits where it really is (J2000 positions), except the Water Jar, spread a little around its middle so
      its stars don't sit on top of each other on a phone. (The map's list follows the stops' order, 1 to 11, grouped
      by room.)

   8. THE SPOTLIGHT (Kathi, Dec 17: "make the corresponding button glow and everything else gets dark"): spot() darkens the
      whole screen except the place it's told to light, which glows gold; told a new place, the light glides over to it.
      Hux uses it in her hello (Nebula 9) and in HUX'S TOURS: the first time a guest opens the map (and every time Hux hands it
      over), she points out the stars, the count, Go and the corner button, one tap each; other cards have tours of their own.

   THE PARTS A ROOM CAN USE: NRMap.stamp(id), NRMap.open(), NRMap.local(place, fn), NRMap.onChange(fn), NRMap.spot(card, place, also),
   NRMap.tour(card, steps, after),
   NRMap.lit() (how many), NRMap.total, NRMap.handed() (has the usher handed it over yet). When this file has
   loaded, the window hears "nr-map-ready".
   ============================================================ */
(function () {
  "use strict";
  if (window.NRMap) return;                                          // loaded twice: keep the first

  /* ---------- THE STARS (in the order of the stops) ----------
     id: the name rooms use to light it · what / where: the words on the map · short: the note's words when it lights
     group: the room it's in (the map's list is grouped by room, in the order of the street: Nebula 9, THE SPEAK,
     Nebula Cafe)
     place + card: the door · star: which star of Aquarius it is
     x, y: where the star sits on the chart (300 x 230) · lx, ly: where its number sits, from the star */
  /* (Kathi, Dec 17) stop 3 reads "Meet the Future 20" (was "Meet the 20"); \u00A0 keeps FUTURE 20 together on one line */
  const STARS = [
    { id: "wings",     group: "Nebula 9",    short: "Wings and crowns", what: "Try on wings and crowns",             where: "The Dressing Room and the Glam Chair", place: "nebula", card: "dressing", star: "88 Aquarii (the foot)",      x: 41,  y: 185, lx: 11,  ly: 3 },
    { id: "pose",      group: "Nebula 9",    short: "Strike a pose",    what: "Strike a pose",                       where: "The Photobooth",                       place: "nebula", card: "booth",    star: "Tau (the knee)",             x: 76,  y: 132, lx: 11,  ly: 3 },
    { id: "giving",    group: "Nebula 9",    short: "Meet the Future\u00A020", what: "Meet the Future\u00A020",     where: "Merch: print copies",                  place: "nebula", card: "tree",     star: "b1 Aquarii (the water)",     x: 18,  y: 177, lx: 0,   ly: -9 },
    { id: "guestbook", group: "Nebula 9",    short: "The guestbook",    what: "Sign the guestbook",                  where: "Hang your cover in the guestbook",     place: "nebula", card: "wall",     star: "Psi-1 (above the water)",    x: 30,  y: 100, lx: -11, ly: 3 },
    { id: "theater",   group: "Nebula 9",    short: "The theater",      what: "Visit the theater",                   where: "Nebula Theater",                       place: "nebula", card: "theater",  star: "Eta (the jar's tip)",        x: 96,  y: 36,  lx: -11, ly: 3 },
    { id: "dollar",    group: "THE SPEAK",   short: "Dollar Bill Bar",  what: "Leave a note at the Dollar Bill Bar", where: "The bar",                              place: "speak",  card: "bar",      star: "Ancha (the hip)",            x: 132, y: 91,  lx: 11,  ly: 3 },
    { id: "cellar",    group: "THE SPEAK",   short: "THE CELLAR",       what: "Visit THE CELLAR",                    where: "Through the red door",                 place: "speak",  card: "cellar",   star: "Sigma (below the hip, left)", x: 108, y: 111, lx: -9,  ly: -5 },
    { id: "rest",      group: "THE SPEAK",   short: "THE REST",         what: "Visit THE REST",                      where: "Behind the restroom door",             place: "speak",  card: "rest",     star: "Iota (below the hip, right)", x: 150, y: 134, lx: 11,  ly: 3 },
    { id: "jukebox",   group: "Nebula Cafe", short: "Jukebox",          what: "Visit the Jukebox",                   where: "",                                     place: "post",   card: "juke",     star: "Sadalmelik (the face)",      x: 151, y: 39,  lx: 12,  ly: -3 },
    { id: "wordjar",   group: "Nebula Cafe", short: "Word Jar",         what: "Leave a kind word in the Word Jar",   where: "On the cafe's bar",                    place: "post",   card: "cafe",     star: "Sadalsuud (the arm)",        x: 210, y: 75,  lx: 0,   ly: 16 },
    { id: "bookstand", group: "Nebula Cafe", short: "Bookstand",        what: "Visit the Bookstand",                 where: "",                                     place: "post",   card: "books",    star: "Albali (the hand)",          x: 286, y: 103, lx: 0,   ly: 16 },
  ];
  // the figure's other stars: drawn, not stops (each lights once every stop it leads to is lit)
  const DECOR = [
    { id: "skat",   star: "Skat (the leg)",      x: 67,  y: 147 },
    { id: "lambda", star: "Lambda (the water)",  x: 70,  y: 90 },
    { id: "zeta",   star: "Zeta (the jar)",      x: 111, y: 35 },
    { id: "gamma",  star: "Sadachbia (the jar)", x: 129, y: 49 },
  ];
  // a joint: a point on a line (the face to the hip) where another line joins it; not a star, not drawn
  const JOINTS = [{ id: "shoulder", x: 145, y: 55, between: ["jukebox", "dollar"] }];
  // the figure's lines (by star number, from 1): the arm, the Water Jar's Y, and the stream of water
  const LINES = [["bookstand", "wordjar"], ["wordjar", "jukebox"], ["jukebox", "dollar"], ["dollar", "rest"], ["dollar", "cellar"],
    ["cellar", "pose"], ["pose", "skat"], ["skat", "wings"],
    ["gamma", "shoulder"], ["gamma", "zeta"], ["zeta", "theater"], ["theater", "lambda"], ["lambda", "guestbook"], ["guestbook", "giving"]];   // (the arm, the body and the leg; the jar, the water)
  // where each room's name sits on the chart: by the leg and the water, by the hip, under the arm
  const ROOMS = [["NEBULA 9", 84, 214, "middle"], ["THE SPEAK", 180, 160, "middle"], ["NEBULA CAFE", 244, 128, "middle"]];
  // the doors: how to reach a place from another room
  const DOOR = {
    nebula: card => "/?go=" + card,
    post:   card => "/thetradingpost/post/cafe#" + card,
    speak:  card => "/thetradingpost/speakeasy/#" + card,             // (#bar, #cellar, #rest)
  };
  const OPENS = new Date(2026, 11, 20);                              // the Ball's first night (midnight where the guest is)
  const KEY = "nr-map";

  /* ---------- the notebook ---------- */
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "{}"); return { stars: v && typeof v.stars === "object" && v.stars ? v.stars : {}, handed: !!(v && v.handed), cheered: !!(v && v.cheered), toured: !!(v && v.toured), name: v && typeof v.name === "string" ? v.name.slice(0, 40) : "" }; } catch (e) { return { stars: {}, handed: false, cheered: false }; } };
  let M = read();
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(M)); } catch (e) {} };
  const backstage = (() => {
    try {
      const q = new URLSearchParams(location.search).get("backstage");
      if (q === "off") return false;
      return q !== null || localStorage.getItem("nr-sound-backstage") === "1" || sessionStorage.getItem("nebula9-backstage") === "1";
    } catch (e) { return false; }
  })();
  const live = () => backstage || Date.now() >= OPENS.getTime();
  const lit = () => STARS.filter(s => M.stars[s.id]).length;
  const isStop = id => STARS.some(s => s.id === id);
  const links = id => {                                              // what a star (or joint) is joined to
    const n = LINES.filter(l => l.includes(id)).map(l => l[0] === id ? l[1] : l[0]), j = JOINTS.find(x => x.id === id);
    return j ? n.concat(j.between) : n;
  };
  const on = id => {
    if (isStop(id)) return !!M.stars[id];                            // a stop: lit when the guest has been there
    const seen = new Set([id]), stops = new Set(), todo = [id];      // one of the figure's other stars (or a joint): lit when
    while (todo.length) for (const n of links(todo.pop())) {         // every stop it leads to is (going on through other
      if (seen.has(n)) continue; seen.add(n);                        // small stars and joints until it reaches stops)
      if (isStop(n)) stops.add(n); else todo.push(n);
    }
    return stops.size > 0 && [...stops].every(n => M.stars[n]);
  };
  const listeners = [];
  const changed = () => { paint(); listeners.forEach(f => { try { f(); } catch (e) {} }); };
  addEventListener("storage", e => { if (e.key === KEY) { M = read(); changed(); } });   // (a star lit in another tab)
  const locals = {};                                                 // place -> how this room opens its own places
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- the look ---------- */
  const css = document.createElement("style");
  css.textContent = `
  .nr-map-btn svg { display: block; width: 100%; height: 100%; pointer-events: none; }
  .nr-map-solo { position: fixed; z-index: 7; top: max(10px, env(safe-area-inset-top, 0px)); right: max(12px, env(safe-area-inset-right, 0px)); }
  .nr-map-solo button { width: 40px; height: 40px; padding: 9px; border: 0; border-radius: 50%; cursor: pointer; color: #fff;
    background: linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.08) 42%, rgba(255,255,255,.04) 58%, rgba(255,255,255,.2));
    -webkit-backdrop-filter: blur(6px) saturate(1.5); backdrop-filter: blur(6px) saturate(1.5);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.55), inset 0 1px 0 rgba(255,255,255,.9), 0 4px 14px rgba(0,0,0,.28); }
  .nr-map-btn[hidden] { display: none !important; }
  dialog.nr-map .nr-map-btn { color: #f3dc9b !important; box-shadow: inset 0 0 0 1px rgba(243,220,155,.95), 0 0 14px rgba(243,217,140,.5) !important; }   /* (the map is open: its button is lit, and tapping it closes the map) */
  /* THE CARD (Dec 17, Kathi's iPhone: "the map disappeared"): the dialog fills the whole screen and shows nothing itself; the map
     is a card inside it (.nr-map-card), and only the card scrolls. Everything that belongs to the screen rather than the card (the
     corner buttons, Hux and her light, the confetti) sits beside the card. Inside a box that scrolls, Safari cuts those off at the
     box's edges, so on an iPhone the corner buttons vanished while the map was open. */
  dialog.nr-map { position: fixed; inset: 0; width: 100%; height: 100%; max-width: none; max-height: none; margin: 0; padding: 0; border: 0; overflow: hidden; background: none;
    color: #eef0ff; text-align: center; -webkit-font-smoothing: antialiased; font: 400 14px/1.45 "Helvetica Neue", Helvetica, Arimo, Arial, sans-serif; }
  .nr-map-card { box-sizing: border-box; position: absolute; inset: 0; width: min(94vw, 100vw - 34px, 460px); height: fit-content; max-height: min(94svh, 900px); overflow: auto; overscroll-behavior: contain; margin: auto; padding: 58px 20px 22px;
    border-radius: 4px;
    background: radial-gradient(120% 70% at 20% 10%, rgba(120,90,200,.35), transparent 60%), radial-gradient(90% 60% at 90% 60%, rgba(220,120,180,.22), transparent 60%),
      linear-gradient(170deg, #0a0f2c, #121a46 55%, #1b143f);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.22), inset 0 0 0 6px rgba(10,15,44,.6), inset 0 0 0 7px rgba(232,196,110,.45), 0 30px 80px rgba(0,0,0,.7); }
  dialog.nr-map::backdrop { background: rgba(4,6,20,.66); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); }
  dialog.nr-map[open] { animation: nr-map-in .45s cubic-bezier(.2,.8,.3,1); }
  @keyframes nr-map-in { from { opacity: 0; } }   /* (Dec 15: a fade only; a moving card would carry the Music and Sound buttons with it while it moved) */
  /* (Dec 15) on a phone the map starts below the Music and Sound buttons, which always keep the top right corner */
  @media (max-width: 780px) { .nr-map-card { margin-top: calc(max(10px, env(safe-area-inset-top, 0px)) + 52px); max-height: calc(100svh - max(10px, env(safe-area-inset-top, 0px)) - 66px); } }
  /* (Dec 16: three buttons in the corner now, so this holds up to 780 px wide, not 600) a phone on its side is too short
     for that: there the map sits between the edges, narrow enough to clear the buttons */
  @media (orientation: landscape) and (max-height: 559px) { .nr-map-card { margin: auto; width: min(460px, calc(100vw - 328px)); max-height: calc(100svh - 20px); } }
  /* THE MAP ON A WIDE SCREEN (Kathi, Dec 16: "the cards need to adapt to the screen width"): the chart on the left, the
     eleven stops on the right, so the whole hunt shows at once. (On phones and tablets held upright: one column, as before.) */
  @media (min-width: 900px) and (min-aspect-ratio: 1/1) and (min-height: 560px) {
    .nr-map-card { width: min(92vw, 1040px); padding: 40px 34px 30px; display: grid; grid-template-columns: minmax(0, 1.08fr) minmax(0, 1fr); column-gap: 34px; align-items: start; }
    .nr-map .side { grid-column: 1; align-self: center; } .nr-map .stops { grid-column: 2; padding-top: 12px; }
    .nr-map ol { gap: 5px; } .nr-map .go { padding-top: 7px; padding-bottom: 7px; } dialog.nr-map .home { grid-column: 1 / -1; bottom: -22px; margin: 6px -26px -22px; }
  }
  .nr-map .x { position: absolute; top: 8px; right: 8px; width: 40px; height: 40px; padding: 0; border: 0; border-radius: 0; background: none; box-shadow: none; color: #fff; font: 300 28px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; cursor: pointer; }
  .nr-map h2:focus { outline: none; }
  /* (every room has its own styles for p, small, b and buttons: the map sets its own, so it looks the same in all of them) */
  .nr-map p, .nr-map h2, .nr-map b, .nr-map small, .nr-map i { text-transform: none; letter-spacing: normal; white-space: normal; text-shadow: none; }
  .nr-map .k { margin: 0; font: 600 10px/1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .32em; text-transform: uppercase; color: #e8c46e; }
  .nr-map h2 { margin: 8px 0 2px; font: 600 clamp(30px, 9vw, 40px)/1 "Cormorant Garamond", Cormorant, Georgia, serif; letter-spacing: .03em; color: #fff; }
  /* (Kathi, Dec 15: "Scavenger Hunt"; the task, "Find all 11 stars", larger and easier to read: plain capitals, not script) */
  .nr-map .sub { display: grid; justify-items: center; gap: 5px; margin: 10px 0 0; }
  .nr-map .sub b { font: 600 clamp(19px, 5.6vw, 23px)/1.1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .08em; text-transform: uppercase; color: #fff; }
  .nr-map .sub span { font: 500 14px/1.35 Oswald, "Arial Narrow", sans-serif; letter-spacing: .04em; color: rgba(238,240,255,.82); }
  .nr-map svg.chart { display: block; width: 100%; height: auto; margin: 12px 0 4px; overflow: visible; }
  .nr-map .line { stroke: rgba(200,210,255,.28); stroke-width: 1; stroke-dasharray: 2 4; fill: none; }
  .nr-map .line.on { stroke: #e8c46e; stroke-width: 1.4; stroke-dasharray: none; filter: drop-shadow(0 0 3px rgba(232,196,110,.8)); }
  .nr-map .line.fresh { stroke-dasharray: 200; stroke-dashoffset: 200; animation: nr-map-draw 1.2s .5s ease-out forwards; }
  @keyframes nr-map-draw { to { stroke-dashoffset: 0; } }
  .nr-map .st { cursor: pointer; }
  .nr-map .st path { fill: rgba(205,215,255,.55); transform-box: fill-box; transform-origin: center; }
  .nr-map .st .halo { fill: url(#nr-map-halo); opacity: 0; }
  .nr-map .st.on path { fill: url(#nr-map-gold); animation: nr-map-twinkle 3.6s ease-in-out infinite; }
  .nr-map .st.on .halo { opacity: 1; }
  .nr-map .st.fresh path { animation: nr-map-pop .8s cubic-bezier(.2,1.6,.4,1) .2s both, nr-map-twinkle 3.6s ease-in-out 1s infinite; }
  @keyframes nr-map-twinkle { 0%, 100% { transform: scale(1); opacity: 1; } 50% { transform: scale(.86); opacity: .85; } }
  @keyframes nr-map-pop { from { transform: scale(2.4) rotate(-40deg); opacity: 0; } }
  .nr-map .st text { font: 600 8px/1 Oswald, "Arial Narrow", sans-serif; fill: rgba(220,226,255,.7); letter-spacing: .05em; }
  .nr-map .bearer { stroke: rgba(205,215,255,.2); stroke-width: .9; }
  .nr-map text.name { font: 500 6px/1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .3em; fill: rgba(220,226,255,.42); }
  .nr-map text.room { font: 600 6.5px/1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .32em; fill: rgba(232,196,110,.62); }
  .nr-map .st.deco { pointer-events: none; }
  .nr-map li.grp { display: flex; align-items: center; gap: 10px; margin: 8px 0 2px; font: 600 10px/1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .32em; text-transform: uppercase; color: #e8c46e; }
  .nr-map li.grp:first-child { margin-top: 0; }
  .nr-map li.grp::before, .nr-map li.grp::after { content: ""; flex: 1; height: 1px; background: linear-gradient(90deg, transparent, rgba(232,196,110,.6)); }
  .nr-map li.grp::after { background: linear-gradient(90deg, rgba(232,196,110,.6), transparent); }
  .nr-map .st.on text { fill: #f3dc9b; }
  .nr-map .count { margin: 6px 0 14px; font: 500 11px/1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .24em; text-transform: uppercase; color: rgba(238,240,255,.86); }
  .nr-map .count b { font: 600 28px/1 "Cormorant Garamond", Cormorant, Georgia, serif; letter-spacing: 0; color: #e8c46e; vertical-align: -4px; margin-right: 2px; }
  .nr-map .all { margin: -4px 0 14px; font: italic 600 19px/1.3 "Cormorant Garamond", Cormorant, Georgia, serif; color: #f3dc9b; text-shadow: 0 0 12px rgba(232,196,110,.6); }
  /* PLAY AGAIN (Kathi, Dec 15): once all the stars are lit, a button under "You lit up all of Nebula" puts them all out,
     so the hunt can start over */
  .nr-map .again { display: inline-flex; align-items: center; gap: 8px; margin: -2px auto 16px; padding: 11px 18px; border: 0; border-radius: 3px; cursor: pointer;
    font: 600 12px/1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .22em; text-transform: uppercase; color: #fff;
    background: linear-gradient(135deg, rgba(255,255,255,.18), rgba(255,255,255,.05) 45%, rgba(255,255,255,.02) 60%, rgba(255,255,255,.12));
    box-shadow: inset 0 0 0 1px rgba(232,196,110,.75), 0 0 16px rgba(232,196,110,.35); }
  .nr-map .again[hidden] { display: none; }
  .nr-map .again:hover, .nr-map .again:focus-visible { outline: none; box-shadow: inset 0 0 0 1px #f3dc9b, 0 0 22px rgba(243,220,155,.6); }
  .nr-map ol { list-style: none; margin: 0; padding: 0; display: grid; gap: 6px; text-align: left; }
  .nr-map .go { display: grid; grid-template-columns: 30px 1fr auto; align-items: center; gap: 10px; width: 100%; box-sizing: border-box; padding: 9px 12px 9px 8px;
    border: 0; border-radius: 3px; color: #fff; text-decoration: none; cursor: pointer; text-align: left; font: inherit;
    background: linear-gradient(135deg, rgba(255,255,255,.16), rgba(255,255,255,.04) 45%, rgba(255,255,255,.02) 60%, rgba(255,255,255,.1));
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.22); -webkit-tap-highlight-color: transparent; }
  .nr-map .go:hover, .nr-map .go:focus-visible { background-color: rgba(255,255,255,.08); outline: none; box-shadow: inset 0 0 0 1px rgba(232,196,110,.7); }
  .nr-map .go .n { display: grid; place-items: center; width: 28px; height: 28px; border-radius: 50%; font: 600 12px/1 Oswald, "Arial Narrow", sans-serif;
    color: rgba(220,226,255,.8); box-shadow: inset 0 0 0 1px rgba(205,215,255,.45); }
  .nr-map .go.on .n { color: #2a1d05; background: radial-gradient(circle at 35% 30%, #fff2c4, #e8c46e 55%, #b48a32); box-shadow: 0 0 10px rgba(232,196,110,.65); }
  .nr-map .go > span { min-width: 0; }
  .nr-map .go b { display: block; font: 500 13.5px/1.15 Oswald, "Arial Narrow", sans-serif; letter-spacing: .07em; text-transform: uppercase; }
  .nr-map .go small { display: block; margin-top: 3px; text-transform: none; letter-spacing: 0; font: italic 500 14.5px/1.2 "Cormorant Garamond", Cormorant, Georgia, serif; color: rgba(238,240,255,.78); }
  .nr-map .go i { font: 700 10px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .14em; text-transform: uppercase; font-style: normal; color: rgba(238,240,255,.8); white-space: nowrap; }
  .nr-map .go.on i { color: #e8c46e; }
  .nr-map .home { position: sticky; bottom: -14px; z-index: 1; display: flex; justify-content: center; align-items: center; gap: 10px; margin: 12px -12px -14px; padding: 22px 6px 12px; background: linear-gradient(rgba(24,21,66,0), #19164a 34%); }
  .nr-map .home::after { content: ""; position: absolute; left: 0; right: 0; top: 100%; height: 8px; background: linear-gradient(#19164a 1px, rgb(116,100,86) 1px 2px, rgb(53,49,61) 2px 7px, rgb(96,94,102) 7px); }   /* (the card's frame, carried on under the links, so no star shows below them) */
  .nr-map .home a { padding: 5px 2px; color: #f3dc9b; font: 500 13px/1 "Helvetica Neue", Helvetica, Arimo, Arial, sans-serif; text-decoration: underline; text-underline-offset: 3px; white-space: nowrap; }
  .nr-map .home i { font-style: normal; color: rgba(243,220,155,.5); } .nr-map .home a:hover, .nr-map .home a:focus-visible { color: #fff; outline: none; }
  @media (max-width: 359px) { .nr-map .home { gap: 6px; } .nr-map .home a { font-size: 11.5px; } }
  .nr-map .fine { margin: 14px 0 0; font-size: 11.5px; line-height: 1.45; color: rgba(238,240,255,.6); }
  .nr-map-note { position: fixed; z-index: 9; left: 50%; top: calc(max(10px, env(safe-area-inset-top, 0px)) + 52px); translate: -50% 0; max-width: 92vw; box-sizing: border-box;
    padding: 10px 16px; border: 0; border-radius: 3px; cursor: pointer; text-align: center; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    background: linear-gradient(170deg, rgba(18,26,70,.94), rgba(27,20,63,.94)); box-shadow: inset 0 0 0 1px rgba(232,196,110,.6), 0 8px 24px rgba(0,0,0,.45);
    font: 700 10px/1.35 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .16em; text-transform: uppercase;
    animation: nr-map-note 4.2s ease-in-out both; }
  .nr-map-note b { color: #e8c46e; } .nr-map-note small { display: block; margin-top: 3px; font-size: 9px; letter-spacing: .2em; opacity: .75; }
  @keyframes nr-map-note { 0% { opacity: 0; transform: translateY(-8px); } 8%, 86% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-6px); } }
  /* ALL ELEVEN (Kathi, Dec 16: "a whimsical cosmic celebration"): the first time the map opens with every star lit, fairy
     confetti falls over it, the whole figure glows, and a card pops up with a picture to keep: the Star Catcher Award
     (Dec 17; it was "I lit up the Winter Ball on Nebula 9"), with their name. Until then the corner's map button glows gold. */
  .nr-map.cheer .st.on path { animation: nr-map-glow 1.6s ease-in-out infinite alternate; }
  .nr-map.cheer .st.on .halo { animation: nr-map-halo 1.6s ease-in-out infinite alternate; transform-box: fill-box; transform-origin: center; }
  .nr-map.cheer .line.on { stroke: #f6dc95; filter: drop-shadow(0 0 4px rgba(243,217,140,.95)); }
  @keyframes nr-map-glow { from { transform: scale(1); filter: drop-shadow(0 0 2px rgba(255,236,170,.6)); } to { transform: scale(1.18); filter: drop-shadow(0 0 7px rgba(255,236,170,1)); } }
  @keyframes nr-map-halo { from { transform: scale(1); opacity: .8; } to { transform: scale(1.5); opacity: 1; } }
  .nr-map-fairy { position: fixed; inset: 0; z-index: 6; width: 100vw; height: 100vh; pointer-events: none; }
  .nr-map-win { position: fixed; inset: 0; z-index: 5; display: grid; place-items: center; overflow: auto; box-sizing: border-box; padding: 62px 14px 18px;
    background: rgba(4,6,20,.62); -webkit-backdrop-filter: blur(2px); backdrop-filter: blur(2px); animation: nr-map-in .4s ease-out; }
  .nr-map-win[hidden] { display: none; }
  .nr-map-win .card { position: relative; box-sizing: border-box; width: min(92vw, 400px); padding: 22px 18px 18px; border-radius: 4px; text-align: center;
    background: linear-gradient(170deg, #0a0f2c, #121a46 55%, #1b143f);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.22), inset 0 0 0 6px rgba(10,15,44,.6), inset 0 0 0 7px rgba(232,196,110,.55), 0 0 40px rgba(243,217,140,.35), 0 30px 80px rgba(0,0,0,.7);
    animation: nr-map-win-in .7s cubic-bezier(.2,1.4,.4,1) both; }
  @keyframes nr-map-win-in { from { transform: scale(.7); opacity: 0; } }
  .nr-map-win .k { margin: 0 0 12px; }
  .nr-map-win img { display: block; width: 100%; aspect-ratio: 4 / 5; margin: 0 auto 14px; border-radius: 2px; background: #0a0f2c; box-shadow: 0 10px 30px rgba(0,0,0,.55); }
  .nr-map-win .again { display: inline-flex; margin: 0 auto 4px; }
  /* the award's name: the card asks for it, and the picture fills it in as they type (THE STAR CATCHER AWARD, below) */
  .nr-map-win .nm { display: block; margin: 0 auto 14px; text-align: center; }
  .nr-map-win .nm span { display: block; margin-bottom: 7px; color: rgba(238,240,255,.88); font: 500 12px/1.3 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .06em; }
  .nr-map-win .nm input { box-sizing: border-box; width: min(100%, 300px); margin: 0; padding: 9px 12px; border: 1px solid rgba(232,196,110,.6); border-radius: 3px;
    background: rgba(10,15,44,.7); color: #fff; font: italic 500 20px/1.2 "Cormorant Garamond", Georgia, serif; text-align: center; }
  .nr-map-win .nm input::placeholder { color: rgba(238,240,255,.4); }
  .nr-map-win .nm input:focus { outline: none; border-color: #e8c46e; box-shadow: 0 0 0 3px rgba(232,196,110,.25); }
  .nr-map-win .nr-map-tomap { position: static; box-shadow: none; display: block; margin: 8px auto 0; padding: 8px 10px; border: 0; background: none; cursor: pointer; color: rgba(238,240,255,.8);
    font: 500 13px/1 "Helvetica Neue", Helvetica, Arial, sans-serif; text-decoration: underline; text-underline-offset: 3px; }
  @media (orientation: landscape) and (max-height: 560px) {             /* a phone on its side: the picture beside its buttons */
    .nr-map-win .card { width: min(94vw, 560px); display: grid; grid-template-columns: minmax(0, 46%) 1fr; gap: 0 18px; align-items: center; }
    .nr-map-win img { grid-row: 1 / 4; grid-column: 1; margin: 0; width: min(100%, calc((100svh - 120px) * .8)); } }
  /* THE SPOTLIGHT: the dark sheet (its holes are cut by spot(), below) and the gold glow round the place that's lit */
  .nr-spot { position: fixed; inset: 0; z-index: 8; background: rgba(5,3,14,.82); pointer-events: none; opacity: 0; transition: opacity .45s; }
  .nr-spot-ring { position: fixed; z-index: 9; pointer-events: none; border-radius: 9px; opacity: 0; transition: opacity .45s;
    box-shadow: 0 0 0 2px #f6e2a6, 0 0 22px 6px rgba(243,217,140,.8), 0 0 70px 20px rgba(243,217,140,.4); }
  .nr-spot-ring::after { content: ""; position: absolute; inset: 0; border-radius: inherit; opacity: 0; box-shadow: 0 0 0 3px #fff3cf, 0 0 34px 11px rgba(243,217,140,.8), 0 0 96px 30px rgba(243,217,140,.4);
    animation: nr-spot-glow 1.1s ease-in-out infinite alternate; }   /* (only its strength changes, which a phone does without redrawing anything) */
  .nr-spot.on, .nr-spot-ring.on { opacity: 1; }
  @keyframes nr-spot-glow { to { opacity: 1; } }
  .nr-spot-ring i { position: absolute; translate: -50% -50%; font: 400 var(--s)/1 sans-serif; color: #ffe9ad; text-shadow: 0 0 6px #fff, 0 0 14px rgba(243,217,140,.95); opacity: 0; animation: nr-glimmer 1.7s ease-in-out var(--d) infinite; }   /* (the glimmer) */
  @keyframes nr-glimmer { 0%, 100% { opacity: 0; transform: scale(.3) rotate(-30deg); } 45% { opacity: 1; transform: scale(1.15) rotate(0); } 70% { opacity: .75; transform: scale(.95); } }
  /* HUX'S TOURS: Hux and her smoky glass bubble, with Next in it */
  .nr-tour { position: fixed; z-index: 10; left: 50%; translate: -50% 0; width: min(92vw, 400px); box-sizing: border-box; display: flex; align-items: flex-end; gap: 4px; text-align: left; transition: top .5s cubic-bezier(.3,.8,.3,1), left .5s cubic-bezier(.3,.8,.3,1), opacity .3s; }
  .nr-tour img { flex: none; width: 96px; height: auto; margin: 0 0 -6px -6px; filter: drop-shadow(0 6px 12px rgba(0,0,0,.6)); pointer-events: none; }
  .nr-tour .say { flex: 1; min-width: 0; padding: 14px 14px 12px 16px; border-radius: 16px 16px 16px 3px; color: #fff;
    background: linear-gradient(135deg, rgba(255,255,255,.3), rgba(255,255,255,.07) 42%, rgba(255,255,255,.04) 58%, rgba(255,255,255,.16)), rgba(22,18,30,.94);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.5), inset 0 1px 0 rgba(255,255,255,.8), 0 10px 30px rgba(0,0,0,.5); }
  .nr-tour p { margin: 0 !important; font: 700 17px/1.3 "Helvetica Neue", Helvetica, Arimo, Arial, sans-serif; color: #fff; }
  .nr-tour .row { display: flex; align-items: center; justify-content: space-between; gap: 10px; margin-top: 12px; }
  .nr-tour .row span { font: 500 11px/1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .16em; text-transform: uppercase; color: rgba(255,255,255,.72); }
  .nr-tour .row span:empty { display: none; }
  .nr-tour .more { display: flex; align-items: center; gap: 7px; margin: 5px 0 -4px -4px; } .nr-tour .more[hidden] { display: none; }
  .nr-tour .more i { font-style: normal; font-size: 12px; color: rgba(255,255,255,.45); }
  .nr-tour .more button { margin: 0; padding: 5px 4px; border: 0; background: none; box-shadow: none; cursor: pointer; color: rgba(255,255,255,.88); font: 500 12.5px/1 "Helvetica Neue", Helvetica, Arimo, Arial, sans-serif; letter-spacing: 0; text-transform: none; text-decoration: underline; text-underline-offset: 3px; white-space: nowrap; }
  .nr-tour.all p { display: grid; gap: 9px; font-size: 15.5px; } .nr-tour.all p span { display: block; }
  .nr-tour .row .next { margin-left: auto; padding: 11px 16px; white-space: nowrap; border: 0; border-radius: 3px; cursor: pointer; color: #2a1d05; background: linear-gradient(170deg, #fff0c0, #e8c46e 60%, #cfa24a); font: 600 12px/1 Oswald, "Arial Narrow", sans-serif; letter-spacing: .18em; text-transform: uppercase; }
  .nr-tour .row button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  .nr-map-btn.cheer { box-shadow: inset 0 0 0 1px rgba(243,220,155,.95), 0 0 16px 3px rgba(243,217,140,.75) !important; animation: nr-map-btn-cheer 1.4s ease-in-out infinite alternate; }
  @keyframes nr-map-btn-cheer { to { box-shadow: inset 0 0 0 1px #fff3cf, 0 0 24px 6px rgba(243,217,140,.95); } }
  @media (prefers-reduced-motion: reduce) { .nr-map *, dialog.nr-map[open], .nr-map-note, .nr-map-win, .nr-map-btn.cheer, .nr-spot-ring::after, .nr-spot-ring i { animation: none !important; } .nr-spot-ring i { opacity: 1; } .nr-tour { transition: none; } .nr-map .line.fresh { stroke-dashoffset: 0; } }`;
  document.head.appendChild(css);

  /* ---------- the chart ---------- */
  const SPARK = "M0 -7 C1 -1.6 1.6 -1 7 0 C1.6 1 1 1.6 0 7 C-1 1.6 -1.6 1 -7 0 C-1.6 -1 -1 -1.6 0 -7Z";   // a four-point star
  let fresh = null;                                                  // the star lit just now (it pops in on the map)
  const seeded = n => { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); };
  const sky = (() => {                                               // the faint stars behind the chart: the same every time
    let d = ""; for (let i = 0; i < 90; i++) { const x = seeded(i) * 300, y = seeded(i + 500) * 230, r = .25 + seeded(i + 900) * .7;
      d += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(2)}" opacity="${(.25 + seeded(i + 1300) * .5).toFixed(2)}"/>`; }
    return `<g fill="#dfe6ff">${d}</g>`;
  })();
  /* the Water Bearer, faintly, behind the stars (like the line art on an old star chart): the jar tipped toward Eta,
     the water pouring from it down past Lambda and Psi-1, and the waves where it pools by b1 Aquarii */
  const BEARER = `<g class="bearer" fill="none" stroke-linecap="round" stroke-linejoin="round">
      <path d="M98 27 C106 20 122 19 131 27 C140 35 140 51 133 58 C125 65 107 65 99 57 C92 50 91 35 98 27 Z"/>
      <path d="M98 27 C92 25 88 31 90 37 C92 43 98 43 100 39"/>
      <path d="M92 44 C80 58 72 74 70 90 C68 104 46 104 34 116 C24 128 22 150 19 174"/>
      <path d="M98 48 C86 62 80 78 78 92 C76 108 56 112 44 124 C34 136 32 156 30 178" opacity=".6"/>
      <path d="M2 200 q7 -6 14 0 t14 0 t14 0 t14 0"/><path d="M8 209 q7 -6 14 0 t14 0 t14 0 t14 0" opacity=".7"/></g>`;
  function chart() {
    let lines = "", stars = "";
    const at = id => STARS.find(s => s.id === id) || DECOR.find(d => d.id === id) || JOINTS.find(j => j.id === id);
    LINES.forEach(([a, b]) => {                                       // a line lights once both its stars are lit
      const p = at(a), q = at(b), lit2 = on(a) && on(b);
      lines += `<line class="line${lit2 ? " on" : ""}${lit2 && (fresh && [a, b].some(id => id === fresh || !isStop(id))) ? " fresh" : ""}" x1="${p.x}" y1="${p.y}" x2="${q.x}" y2="${q.y}"/>`;
    });
    DECOR.forEach(d => {                                              // the figure's other stars, smaller
      stars += `<g class="st deco${on(d.id) ? " on" : ""}"><g transform="translate(${d.x} ${d.y}) scale(${on(d.id) ? .9 : .55})"><path d="${SPARK}"/></g></g>`;
    });
    STARS.forEach((s, i) => {
      const on = !!M.stars[s.id], big = on ? 1.35 : .8, lx = s.x + s.lx;
      stars += `<g class="st${on ? " on" : ""}${fresh === s.id ? " fresh" : ""}" data-i="${i}"><circle class="halo" cx="${s.x}" cy="${s.y}" r="16"/>`
        + `<g transform="translate(${s.x} ${s.y}) scale(${big})"><path d="${SPARK}"/></g><text x="${lx}" y="${s.y + s.ly}" text-anchor="middle">${i + 1}</text></g>`;
    });
    return `<svg class="chart" viewBox="-6 0 312 230" aria-hidden="true"><defs>
      <radialGradient id="nr-map-gold" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#fffbe8"/><stop offset=".45" stop-color="#f3d98c"/><stop offset="1" stop-color="#c9973a"/></radialGradient>
      <radialGradient id="nr-map-halo"><stop offset="0" stop-color="rgba(243,217,140,.55)"/><stop offset="1" stop-color="rgba(243,217,140,0)"/></radialGradient>
      <filter id="nr-map-blur" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="14"/></filter></defs>
      <g filter="url(#nr-map-blur)" opacity=".55"><ellipse cx="50" cy="140" rx="55" ry="50" fill="#3a5bb8"/><ellipse cx="125" cy="80" rx="55" ry="40" fill="#6b4fc4"/><ellipse cx="235" cy="90" rx="60" ry="30" fill="#c0609a"/></g>
      ${sky}${BEARER}${lines}${stars}
      ${ROOMS.map(([t, x, y, a]) => `<text class="room" x="${x}" y="${y}" text-anchor="${a}">${t}</text>`).join("")}
      <text class="name" x="300" y="229" text-anchor="end">AQUARIUS &middot; THE WATER BEARER</text></svg>`;
  }

  /* ---------- the card ---------- */
  let dlg = null;
  function build() {
    if (dlg) return dlg;
    if (!document.querySelector('link[href*="Cormorant+Garamond"][href*="Oswald"]')) {   // (its two typefaces, fetched the first time it opens)
      const f = document.createElement("link"); f.rel = "stylesheet";
      f.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;0,600;1,500;1,600&family=Oswald:wght@500;600&display=swap";
      document.head.appendChild(f);
    }
    dlg = document.createElement("dialog"); dlg.className = "nr-map"; dlg.setAttribute("aria-label", "Scavenger Hunt: the map of Nebula 9");
    dlg.innerHTML = `<div class="nr-map-card"><button class="x" type="button" aria-label="Close">&times;</button>
      <div class="side"><p class="k">NOT RISING &middot; Winter Ball 2026</p><h2 tabindex="-1" autofocus>Scavenger Hunt</h2>
      <p class="sub"><b>Find all ${STARS.length} stars</b><span>Each one lights up as you go.</span></p>
      <div class="sky"></div><p class="count" aria-live="polite"></p><p class="all" hidden>You lit up all of Nebula.</p><button class="again" type="button" hidden>Play again <span aria-hidden="true">&#x21BB;&#xFE0E;</span></button> <button class="again pic" type="button" hidden>Your award <span aria-hidden="true">&#x2726;&#xFE0E;</span></button></div>
      <div class="stops"><ol></ol>
      <p class="fine">Just for fun, at your own pace. Your stars are kept on this phone or computer.</p></div>
      <p class="home"><a href="/" data-sound="door">Back to Nebula 9</a><i aria-hidden="true">|</i><a href="/thetradingpost/" data-sound="door">Back to 777 Daydream St.</a></p></div>`;
    /* BACK TO (Kathi, Dec 17): the two front doors, always in view at the foot of the map. If that's where they already are,
       the map and any open card simply close. */
    dlg.querySelector(".home").addEventListener("click", e => {
      const a = e.target.closest("a"); if (!a || a.pathname !== location.pathname.replace(/index\.html$/, "")) return;
      e.preventDefault(); document.querySelectorAll("dialog[open]").forEach(d => d.close()); scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
    });
    document.body.appendChild(dlg);
    dlg.querySelector(".x").addEventListener("click", () => dlg.close());
    dlg.querySelector(".again:not(.pic)").addEventListener("click", () => {   // PLAY AGAIN: every star out, the hunt from the start
      M = read(); M.stars = {}; M.cheered = false; save(); fresh = null;   // (and lighting all eleven again celebrates again)
      try { sessionStorage.removeItem("nr-map-go"); } catch (e) {}
      changed(); dlg.firstChild.scrollTop = 0; dlg.querySelector("h2").focus();
    });
    dlg.addEventListener("click", e => {
      if (e.target === dlg) dlg.close();                             // (a tap beside the card)
      const st = e.target.closest(".st"); if (st) { const row = dlg.querySelectorAll("ol .go")[+st.dataset.i]; if (row) { row.focus(); row.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }); } }
      // GO lights the star (Kathi, Dec 15: "after they've hit Go or entered the room"). Here: the place opens, and
      // lights its own star as it does; a moment later the map makes sure. A door to another room: the star waits
      // in this tab (sessionStorage) and lights in that room soon after you arrive, if walking in hasn't already.
      const b = e.target.closest("button.go"); if (b) { const s = STARS[+b.dataset.i]; dlg.close(); locals[s.place](s.card); setTimeout(() => stamp(s.id), 1500); }
      const a = e.target.closest("a.go"); if (a) { try { sessionStorage.setItem("nr-map-go", STARS[+a.dataset.i].id); } catch (err) {} }
    });
    dlg.querySelector(".again.pic").addEventListener("click", () => winPop());   // (the picture, any time after)
    dlg.addEventListener("close", () => { paintButton(); fresh = null; dlg.classList.remove("cheer"); dlg.querySelectorAll(".nr-map-fairy, .nr-map-win").forEach(el => el.remove()); });
    return dlg;
  }
  function paint() {
    paintButton();
    if (!dlg) return;
    dlg.querySelector(".sky").innerHTML = chart();
    const n = lit();
    dlg.querySelector(".count").innerHTML = `<b>${n}</b> of ${STARS.length} stars lit`;
    dlg.querySelector(".all").hidden = n < STARS.length;
    dlg.querySelectorAll(".again").forEach(b => { b.hidden = n < STARS.length; });
    dlg.querySelector("ol").innerHTML = STARS.map((s, i) => {
      const on = !!M.stars[s.id], here = !!locals[s.place];
      const head = !i || STARS[i - 1].group !== s.group ? `<li class="grp" aria-hidden="true">${s.group}</li>` : "";   // (the room's name, before its first star)
      const inner = `<span class="n" aria-hidden="true">${i + 1}</span><span><b>${s.what}</b>${s.where ? `<small>${s.where}</small>` : ""}</span><i>${on ? "&#x2726;&#xFE0E; Lit" : "Go &#x2192;&#xFE0E;"}</i>`;
      const label = `Star ${i + 1}, ${on ? "lit" : "not lit yet"}: ${s.what}, ${s.group}${s.where ? ", " + s.where : ""}. Go there`;
      return head + `<li>${here ? `<button class="go${on ? " on" : ""}" type="button" data-i="${i}" aria-label="${label}">${inner}</button>`
        : `<a class="go${on ? " on" : ""}" href="${DOOR[s.place](s.card)}" data-i="${i}" data-sound="door" aria-label="${label}">${inner}</a>`}</li>`;
    }).join("");
  }

  /* ---------- the corner button (with the Music and Sound buttons) ---------- */
  const ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 19.5 6 7.5l6.5 7 5.5-11" stroke="currentColor" stroke-width="1.1" fill="none" stroke-dasharray="1.6 1.6"/>'
    + '<path d="M6 4.6c.3 1.6.6 1.9 2.2 2.2-1.6.3-1.9.6-2.2 2.2-.3-1.6-.6-1.9-2.2-2.2 1.6-.3 1.9-.6 2.2-2.2Z" fill="currentColor"/>'
    + '<circle cx="4.5" cy="19.5" r="1.5" fill="currentColor"/><circle cx="12.5" cy="14.5" r="1.4" fill="currentColor"/>'
    + '<path d="M18 .9c.35 1.9.75 2.3 2.6 2.6-1.85.35-2.25.75-2.6 2.6-.35-1.85-.75-2.25-2.6-2.6 1.85-.3 2.25-.7 2.6-2.6Z" fill="currentColor"/></svg>';
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "nr-map-btn"; btn.innerHTML = ICON; btn.hidden = true;
  btn.addEventListener("click", () => { if (dlg && dlg.open) dlg.close(); else open(); });   // (open: tapping it again puts the map away)
  function paintButton() {
    btn.hidden = !live();
    const n = lit(); btn.classList.toggle("cheer", n === STARS.length && !M.cheered);   // (all eleven, not yet celebrated)
    btn.title = `Map of Nebula: ${n} of ${STARS.length} stars`;
    btn.setAttribute("aria-label", `Map of Nebula: ${n} of ${STARS.length} stars lit. ${dlg && dlg.open ? "Close" : "Open"} the map`);
  }
  // join the sound bar when it's there (it moves into open cards, and the button moves with it); else a corner of its own
  let solo = null;
  const nested = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();   // (a room inside another room's popup: the room around it has the button)
  function seat() {
    if (nested || document.documentElement.dataset.nrMap === "none") return true;
    const bar = document.querySelector(".nr-sound-bar");
    if (bar) {
      if (btn.parentNode !== bar) { const twin = bar.querySelector("button"); if (twin) btn.className = twin.className.replace(/\bnr-wait\b/, "").trim() + " nr-map-btn";   // (dressed like its neighbours, but without the Music button's "waiting for a tap" glow: Dec 16)
        bar.insertBefore(btn, bar.firstChild); }
      if (solo) { solo.remove(); solo = null; }
      return true;
    }
    return false;
  }
  function seatLater() {
    if (seat()) return;
    const mo = new MutationObserver(() => { if (seat()) mo.disconnect(); });
    mo.observe(document.body, { childList: true, subtree: true });
    setTimeout(() => { if (!btn.parentNode && !nested && document.documentElement.dataset.nrMap !== "none") {   // no sound bar here: a corner of its own
      solo = document.createElement("div"); solo.className = "nr-map-solo"; solo.appendChild(btn); document.body.appendChild(solo); } }, 2500);
  }

  /* ---------- lighting a star ---------- */
  function note(s, n) {
    const el = document.createElement("button"); el.type = "button"; el.className = "nr-map-note"; el.setAttribute("role", "status");
    el.innerHTML = lit() === STARS.length && !M.cheered ? `&#x2726;&#xFE0E; All ${STARS.length} stars lit &middot; <b>${s.short}</b><small>Tap to celebrate</small>`
      : `&#x2726;&#xFE0E; Star ${n} of ${STARS.length} lit &middot; <b>${s.short}</b><small>Tap to see your map</small>`;
    el.addEventListener("click", () => { el.remove(); open(); });
    const home = [...document.querySelectorAll("dialog[open]")].pop() || document.body;   // (inside an open card, so it shows over it)
    home.appendChild(el); setTimeout(() => el.remove(), 4400);
  }
  function stamp(id) {
    const i = STARS.findIndex(s => s.id === id);
    if (i < 0 || !live()) return false;
    M = read(); if (M.stars[id]) return false;                       // (already lit, maybe in another tab)
    M.stars[id] = Date.now(); save(); fresh = id;
    note(STARS[i], i + 1); changed();
    if (lit() === STARS.length && !M.cheered) setTimeout(() => { if (!document.querySelector("dialog[open]")) open(); }, 2200);   // (the last one, with nothing else open: straight to the party)
    return true;
  }
  function open(usher) {
    if (!live()) return;
    M = read();                                                      // (the notebook as it is now: another room may have lit one)
    if (usher) { M.handed = true; save(); }
    const d = build(); changed();                                    // (and the room's own counts catch up)
    if (!d.open) d.showModal();
    paintButton();                                                   // (its label says Close now)
    d.firstChild.scrollTop = 0;                                      // (the card: see THE CARD)
    if (lit() === STARS.length && !M.cheered) { M.cheered = true; save(); paintButton(); cheer(); }
    else if (usher || !M.toured) setTimeout(() => { if (d.open) tourMap(); }, 600);   // (THE MAP'S TOUR, once the map has faded in)
  }

  /* ---------- THE SPOTLIGHT ----------
     spot(card, place, also, glimmer): card = the open card it happens in; place = the thing to light, or a list of things side by side,
     lit as one; also = things that stay readable without glowing (Hux's bubble); glimmer = true sets eleven little stars twinkling
     round the place, one after another. spot(card, null) brings the house lights back up.
     How: one dark sheet covers the screen, with a window cut in it for each lit thing. The sheet's shape is written as a path:
     first the whole screen, then each window inside it; "evenodd" means "a shape inside a shape is a hole". */
  let sheet = null, ring = null, light = null, glide = 0, watch = 0;
  const showing = p => [].concat(p || []).filter(e => e && e.getClientRects().length);   // (what's on the screen, of a place or a list of them)
  const boxOf = p => {                                               // (the one box that holds it, or all of them)
    const r = showing(p).map(e => e.getBoundingClientRect()), left = Math.min(...r.map(b => b.left)), top = Math.min(...r.map(b => b.top)), right = Math.max(...r.map(b => b.right)), bottom = Math.max(...r.map(b => b.bottom));
    return { left, top, right, bottom, width: right - left, height: bottom - top };
  };
  const windowOf = (p, pad) => { const r = boxOf(p); return [r.left - pad, r.top - pad, r.width + pad * 2, r.height + pad * 2]; };
  /* THE GLIMMER: a walk round the window's edge in 44 steps, each a little way out (further round a small button); of the steps that
     are on the screen, eleven get a star, evenly spread. They ride on the gold ring, so they go where it goes. */
  const glints = ([x, y, w, h]) => {
    const at = [], small = Math.min(w, h) < 80;
    for (let k = 0; k < 44; k++) {
      const out = small ? 24 + (k * 37) % 36 : 9 + (k * 37) % 26, W = w + 2 * out, H = h + 2 * out, d = 2 * (W + H) * k / 44;     // (its own frame, that much wider; d = how far along it)
      const [px, py] = (d < W ? [d, 0] : d < W + H ? [W, d - W] : d < 2 * W + H ? [2 * W + H - d, H] : [0, 2 * (W + H) - d]).map(n => n - out);
      if (x + px > 12 && x + px < innerWidth - 12 && y + py > 12 && y + py < innerHeight - 12) at.push([px, py]);
    }
    return at.length < 11 ? "" : Array.from({ length: 11 }, (_, i) => { const [px, py] = at[Math.floor((i + .5) * at.length / 11)];
      return `<i style="left:${Math.round(px)}px;top:${Math.round(py)}px;--s:${13 + (i * 7) % 12}px;--d:${(i * .16).toFixed(2)}s">&#x2726;&#xFE0E;</i>`; }).join("");
  };
  const cut = ([x, y, w, h], q = 9) => `M${x + q} ${y}h${w - 2 * q}a${q} ${q} 0 0 1 ${q} ${q}v${h - 2 * q}a${q} ${q} 0 0 1 ${-q} ${q}h${2 * q - w}a${q} ${q} 0 0 1 ${-q} ${-q}v${2 * q - h}a${q} ${q} 0 0 1 ${q} ${-q}z`;
  const beside = () => light.also.filter(e => e.isConnected).map(e => windowOf(e, 7));   // (the windows of the things left readable)
  function shine(win) {                                              // (draws it: win = the lit window, left, top, width, height)
    light.win = win; const all = light.all = [win, ...beside()].map(b => b.map(n => Math.round(n * 10) / 10));
    const path = `path(evenodd, "M0 0H${innerWidth}V${innerHeight}H0z${all.map(b => cut(b)).join("")}")`;
    sheet.style.webkitClipPath = path; sheet.style.clipPath = path;
    Object.assign(ring.style, { left: win[0] + "px", top: win[1] + "px", width: win[2] + "px", height: win[3] + "px" });
  }
  function spot(card, place, also = [], glimmer = false) {
    cancelAnimationFrame(glide); clearInterval(watch);
    if (!card || !showing(place).length) {
      if (!light) return; light = null;
      const old = [sheet, ring]; sheet = ring = null; old.forEach(e => e.classList.remove("on")); setTimeout(() => old.forEach(e => e.remove()), 500); return;
    }
    showing(place)[0].scrollIntoView({ block: "nearest" });                      // (on a very short screen it may be below the edge)
    const to = windowOf(place, 6), from = light && light.card === card ? light.win : null;
    if (!sheet || !from) {
      if (sheet) [sheet, ring].forEach(e => e.remove());
      sheet = document.createElement("div"); sheet.className = "nr-spot"; ring = document.createElement("div"); ring.className = "nr-spot-ring";
      [sheet, ring].forEach(e => e.setAttribute("aria-hidden", "true")); card.append(sheet, ring);
    }
    ring.innerHTML = glimmer ? glints(to) : "";
    light = { card, place, also, win: to, gliding: !!from && !reduce };
    watch = setInterval(() => {                                      // (three times a second while it's lit: if the card or Hux's bubble shifted, say a picture arrived late, the light follows)
      if (!light || !showing(place).length) return spot(null); if (light.gliding) return;     // (mid-glide the light is already moving, and may not have landed anywhere yet)
      const now = windowOf(place, 6), was = light.all.flat(); if ([now, ...beside()].flat().some((n, i) => !(Math.abs(n - was[i]) <= 1))) { shine(now); if (glimmer) ring.innerHTML = glints(now); if (touring) touring.seat(); }
    }, 350);
    if (!from || reduce) { shine(to); requestAnimationFrame(() => [sheet, ring].forEach(e => e && e.classList.add("on"))); return; }
    const t0 = performance.now(), step = now => {                    // (from the last place to this one, in just over half a second)
      const k = Math.min(1, (now - t0) / 560), e = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; if (!light) return;
      shine(from.map((a, i) => a + (to[i] - a) * e)); if (k < 1) glide = requestAnimationFrame(step); else { light.gliding = false; shine(windowOf(place, 6)); }
    };
    glide = requestAnimationFrame(step);
  }
  const follow = () => { if (light && showing(light.place).length) { cancelAnimationFrame(glide); light.gliding = false; shine(windowOf(light.place, 6)); } };   // (a turned phone, a scrolled card: the light stays on its place)
  addEventListener("resize", follow); addEventListener("scroll", follow, { capture: true, passive: true });

  /* ---------- HUX'S TOURS (Kathi, Dec 17: "an orientation of the map as well", then "a Cosmic Tour by our Cosmic Guide Hux") ----------
     tour(card, steps, after): Hux and her bubble walk a guest through a card, one lit place at a time. One engine for every
     tour: the map's is TOUR, below; Nebula 9's are in its own page (HUX, THE COSMIC GUIDE).
       card   the open card it happens in (or document.body, for the hall itself)
       steps  a list of { say: "her words", at: () => the place to light (or a list of places, lit as one), also: () => another
              place to leave readable, glimmer: true for twinkling stars round it } (a step whose place isn't there is skipped)
       after  what to do when it's finished (optional)
     READ ALL | SKIP (Kathi, Dec 17), on any tour of two stops or more: Read all brings the lights up and shows everything she
     says about this card in one note; Skip leaves.
     Next, or a tap anywhere dark, goes on. The lit place itself still works: tap a lit button and it does its job, and the tour
     steps aside if that opens something else. Closing the card ends it. Only one tour at a time. */
  let touring = null;
  function endTour() {
    if (!touring) return; const t = touring; touring = null;
    t.card.removeEventListener("click", t.tap, true); t.card.removeEventListener("close", endTour); removeEventListener("keydown", t.esc);
    t.el.remove(); spot(null);
  }
  function tour(card, steps, after) {
    steps = steps.filter(s => showing(s.at()).length);   // (only the stops that are there, so "1 of 3" counts right)
    if (touring || !card || !steps.length || (card.tagName === "DIALOG" && !card.open)) return false;
    const el = document.createElement("div"); el.className = "nr-tour"; el.style.opacity = "0"; let i = -1, place = null;
    el.innerHTML = `<img src="/assets/img/nebula9/hux-usher-300.webp" alt="Hux" width="300" height="278"><div class="say"><p aria-live="polite"></p><div class="row"><div><span></span><div class="more"${steps.length > 1 ? "" : " hidden"}><button type="button" data-all>Read all</button><i aria-hidden="true">|</i><button type="button" data-skip>Skip</button></div></div><button class="next" type="button"></button></div></div>`;
    const words = el.querySelector("p"), count = el.querySelector("span"), onward = el.querySelector(".next"), done = () => { endTour(); if (after) after(); };
    const readAll = () => {                                           // (everything she says here, one line each, in the middle of the screen)
      i = steps.length - 1; place = null; spot(null); el.classList.add("all"); el.querySelector(".more").hidden = true; count.textContent = ""; onward.innerHTML = "Got it &#x2726;&#xFE0E;";
      words.replaceChildren(...steps.map(s => { const line = document.createElement("span"); line.textContent = s.say; return line; }));
      el.style.top = Math.max(8, Math.round((innerHeight - el.offsetHeight) / 2)) + "px"; el.style.left = "50%"; onward.focus({ preventScroll: true });
    };
    el.querySelector("img").addEventListener("error", e => e.target.remove());
    const seat = () => {                                              // (where Hux stands, for the place that's lit)
      if (!showing(place).length) return; const more = steps[i].also && steps[i].also();
      const r = boxOf(place), end = more ? more.getBoundingClientRect().bottom : 0, low = Math.max(r.bottom, end), h = el.offsetHeight, below = low + 26, above = r.top - h - (more && end < r.top ? 14 : 26);   // (a little closer if the other bright thing is just above)
      el.style.top = Math.round(below + h < innerHeight - 8 ? below : above > 8 ? above : innerHeight - h - 12) + "px";   // (under the place if there's room, else over it, else at the bottom)
      const half = el.offsetWidth / 2 + 8; el.style.left = Math.round(Math.min(innerWidth - half, Math.max(half, r.left + r.width / 2))) + "px";   // (centred on the place, but never off the edge)
    };
    const next = () => {
      do { if (++i >= steps.length) return done(); place = steps[i].at(); } while (!showing(place).length);
      const step = steps[i], more = step.also && step.also();
      if (place !== btn) showing(place)[0].scrollIntoView({ block: "center" });
      words.textContent = step.say; count.textContent = steps.length > 1 ? `${i + 1} of ${steps.length}` : "";
      onward.innerHTML = i === steps.length - 1 ? "Got it &#x2726;&#xFE0E;" : "Next &#x2192;&#xFE0E;";
      spot(card, place, more ? [more] : [], step.glimmer); seat(); el.style.opacity = "1"; onward.focus({ preventScroll: true });
    };
    const tap = e => {
      if (e.target.closest(".x, .close, .nr-sound-bar button:not(.nr-map-btn)")) return;            // (the way out, Music and Sound always work)
      if (e.target.closest(".nr-map-note")) return endTour();                                      // ("Star 1 of 11 lit, tap to see your map": they'd rather see the map)
      if (showing(place).some(p => p.contains(e.target)) && e.target.closest("a, button, label, input")) {       // (the lit place does its own job)
        if (i === steps.length - 1) setTimeout(endTour, 0); return;
      }
      e.preventDefault(); e.stopPropagation(); if (e.target.closest("[data-all]")) readAll(); else if (e.target.closest("[data-skip]")) done(); else next();
    };
    const esc = e => { if (e.key === "Escape" && card.tagName !== "DIALOG") endTour(); };
    touring = { el, card, tap, esc, seat }; card.appendChild(el);
    card.addEventListener("click", tap, true); card.addEventListener("close", endTour); addEventListener("keydown", esc);
    next(); return true;
  }
  /* THE MAP'S TOUR: shown the first time the map opens on this phone or computer (toured, in the notebook), and whenever Hux
     hands the map over. To change her words, change what's between the quotes; to drop a step, delete its line. */
  const TOUR = [
    { say: `These are your ${STARS.length} stars.`,        at: () => dlg.querySelector("svg.chart") },
    { say: "Each one lights up as you go.",                at: () => dlg.querySelector(".count") },
    { say: "Tap Go and you're there.",                     at: () => dlg.querySelector("ol .go:not(.on)") || dlg.querySelector("ol .go") },
    { say: "Your map is always up here.",                  at: () => btn },
  ];
  function tourMap() {
    if (document.querySelector(".nr-map-win:not([hidden])")) return;
    if (touring) return; M = read(); M.toured = true; save();
    tour(dlg, TOUR, () => { dlg.firstChild.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" }); dlg.querySelector("h2").focus({ preventScroll: true }); });
  }

  /* ---------- ALL ELEVEN: the celebration ---------- */
  function cheer() {
    dlg.classList.add("cheer");
    if (!reduce) fairy();
    setTimeout(() => { if (dlg.open) winPop(); }, reduce ? 300 : 1700);
  }
  /* FAIRY CONFETTI: glowing motes in gold, blush, ice blue and lavender, a burst from the stars and then a slow,
     fluttering fall over the whole screen, about seven seconds. Each colour's glow is drawn once and reused. */
  function fairy() {
    const cv = document.createElement("canvas"); cv.className = "nr-map-fairy"; cv.setAttribute("aria-hidden", "true");
    const dpr = Math.min(2, devicePixelRatio || 1), W = innerWidth, H = innerHeight;
    cv.width = W * dpr; cv.height = H * dpr; dlg.appendChild(cv);
    const x = cv.getContext("2d"); x.scale(dpr, dpr);
    const COLS = ["255,236,170", "255,214,232", "200,232,255", "222,206,255", "255,255,255", "243,217,140"];
    const sprite = c => { const g = document.createElement("canvas"); g.width = g.height = 32; const t = g.getContext("2d"), r = t.createRadialGradient(16, 16, 0, 16, 16, 16);
      r.addColorStop(0, "rgba(255,255,255,1)"); r.addColorStop(.18, `rgba(${c},.95)`); r.addColorStop(.5, `rgba(${c},.28)`); r.addColorStop(1, `rgba(${c},0)`);
      t.fillStyle = r; t.fillRect(0, 0, 32, 32); return g; };
    const glows = COLS.map(sprite);
    const sky = dlg.querySelector("svg.chart"), b = sky ? sky.getBoundingClientRect() : { left: W / 2 - 100, top: H / 3, width: 200, height: 150 };
    const P = [], rnd = (a, z) => a + Math.random() * (z - a);
    for (let i = 0; i < 90; i++) { const a = rnd(0, Math.PI * 2), v = rnd(2, 8);   // the burst, from across the figure
      P.push({ x: b.left + rnd(.2, .8) * b.width, y: b.top + rnd(.15, .7) * b.height, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 2.5, s: rnd(5, 13), c: i % COLS.length, t: 0, d: 0, star: Math.random() < .35, ph: rnd(0, 6.3) }); }
    for (let i = 0; i < 150; i++)                                                     // and the fall, from above the screen
      P.push({ x: rnd(0, W), y: rnd(-H * .9, -10), vx: rnd(-.4, .4), vy: rnd(.7, 1.8), s: rnd(5, 13), c: i % COLS.length, t: 0, d: rnd(0, 2400), star: Math.random() < .3, ph: rnd(0, 6.3) });
    const t0 = performance.now(), END = 7200;
    const starAt = (px, py, r) => { x.beginPath(); x.moveTo(px, py - r); x.quadraticCurveTo(px + r * .18, py - r * .18, px + r, py); x.quadraticCurveTo(px + r * .18, py + r * .18, px, py + r);
      x.quadraticCurveTo(px - r * .18, py + r * .18, px - r, py); x.quadraticCurveTo(px - r * .18, py - r * .18, px, py - r); x.fill(); };
    const tick = now => {
      const el = now - t0; if (!cv.isConnected) return;
      x.clearRect(0, 0, W, H); x.globalCompositeOperation = "lighter";
      const fade = el > END - 1400 ? Math.max(0, (END - el) / 1400) : 1;
      P.forEach(p => {
        if (el < p.d) return;
        p.vx *= .985; p.vy = p.vy * .985 + .045; p.ph += .06;
        p.x += p.vx + Math.sin(p.ph) * .55; p.y += Math.min(p.vy, 2.6);
        const tw = .55 + .45 * Math.sin(p.ph * 2.3), a = tw * fade;
        x.globalAlpha = a; x.drawImage(glows[p.c], p.x - p.s, p.y - p.s, p.s * 2, p.s * 2);
        if (p.star) { x.fillStyle = `rgba(${COLS[p.c]},${a})`; starAt(p.x, p.y, p.s * .7); }
      });
      x.globalAlpha = 1;
      if (el < END) requestAnimationFrame(tick); else cv.remove();
    };
    requestAnimationFrame(tick);
  }
  /* THE STAR CATCHER AWARD (Kathi, Dec 17; it was "I lit up the Winter Ball on Nebula 9"): a 4:5 picture, for a post or a story,
     on the Nebula 9 glass plaque (Kathi, Dec 17: "I want the shareable assets to be coherent"): the hall through frosted glass,
     the ring of bulbs and the gold letters of the Ball's invitations (drawSS, in Nebula 9, and the link cards), with the lit
     figure of Aquarius in the middle. Her words, top to bottom: NOT RISING MAGAZINE · WINTER BALL 2026 / STAR CATCHER AWARD /
     [their name] / For finding the hidden stars / on Nebula 9. / Get your plaque at nebularising.media
     THE NAME: the card asks them to write it (Kathi: "we can ask them to write their name"), and the picture fills it in as
     they type, in the italic of Nebula 9's name plates. It's kept with their stars (M.name), so it's there next time. Until
     they write one, the picture on the card shows a faint "Your name" where it goes; a picture saved without one has none. */
  const pics = new Map();                                            // (name -> picture, so typing back and forth is instant)
  const PIC_NAME = "Star Catcher Award.jpg";
  const PIC_TEXT = "Star Catcher Award, NOT RISING Winter Ball 2026: for finding the hidden stars on Nebula 9. nebularising.media";
  let picReady = null;                                               // (its fonts and the hall, fetched once)
  function spaced(x, t, cx, y, gap) {                                // letter-spaced words, centred (canvas letterSpacing isn't everywhere yet)
    const w = [...t].reduce((n, ch) => n + x.measureText(ch).width, 0) + gap * (t.length - 1); let at = cx - w / 2;
    for (const ch of t) { x.fillText(ch, at, y); at += x.measureText(ch).width + gap; }
  }
  /* THE LIT SKY: the whole figure of Aquarius, every star gold, drawn S times the map's size with its corner at (ox, oy) */
  function litSky(x, ox, oy, S) {
    const P = (px, py) => [ox + px * S, oy + py * S], at = id => STARS.find(t => t.id === id) || DECOR.find(d => d.id === id) || JOINTS.find(j => j.id === id);
    x.save(); x.translate(ox, oy); x.scale(S, S); x.strokeStyle = "rgba(205,215,255,.24)"; x.lineWidth = .9; x.lineCap = x.lineJoin = "round";
    (BEARER.match(/d="[^"]+"/g) || []).forEach(d => { try { x.stroke(new Path2D(d.slice(3, -1))); } catch (e) {} }); x.restore();
    x.save(); x.strokeStyle = "#f3d98c"; x.lineWidth = S * 1.05; x.shadowColor = "rgba(243,217,140,.95)"; x.shadowBlur = S * 4.6;
    LINES.forEach(([a, b]) => { const p = at(a), q = at(b); x.beginPath(); x.moveTo(...P(p.x, p.y)); x.lineTo(...P(q.x, q.y)); x.stroke(); }); x.restore();
    const spark = new Path2D(SPARK), starAt = (px, py, k) => {
      const [cx, cy] = P(px, py), h = x.createRadialGradient(cx, cy, 0, cx, cy, 16 * S * k);
      h.addColorStop(0, "rgba(243,217,140,.6)"); h.addColorStop(1, "rgba(243,217,140,0)"); x.fillStyle = h; x.beginPath(); x.arc(cx, cy, 16 * S * k, 0, Math.PI * 2); x.fill();
      x.save(); x.translate(cx, cy); x.scale(S * 1.35 * k, S * 1.35 * k);
      const gd = x.createRadialGradient(0, 0, 0, 0, 0, 6.5); gd.addColorStop(0, "#ffffff"); gd.addColorStop(.3, "#fff1c4"); gd.addColorStop(1, "#eebf5a"); x.fillStyle = gd; x.shadowColor = "rgba(255,240,190,1)"; x.shadowBlur = 18; x.fill(spark); x.restore();
    };
    DECOR.forEach(d => starAt(d.x, d.y, .62)); STARS.forEach(t => starAt(t.x, t.y, 1));
  }
  async function drawPic(name, faint) {
    const key = name + "|" + (faint ? 1 : 0); if (pics.has(key)) return pics.get(key);
    const most = (job, ms) => Promise.race([job, new Promise(r => setTimeout(r, ms))]).catch(() => {});   // (a slow phone: after this long, it carries on without)
    const bg = new Image(); bg.src = "/assets/img/nebula9/share-hc-bg.webp";
    picReady = picReady || (async () => {
      if (!document.getElementById("nr-pic-font")) {                 // (its letters, Inter and the name's italic, fetched the first time)
        const f = document.createElement("link"); f.id = "nr-pic-font"; f.rel = "stylesheet";
        f.href = "https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500&family=Inter:wght@300;400;500&display=swap";
        const here = new Promise(r => { f.onload = f.onerror = r; }); document.head.appendChild(f); await most(here, 2500);
      }
      await Promise.all([most(bg.decode(), 8000),
        most(Promise.all(["400 84px Inter", "300 46px Inter", "500 30px Inter", "italic 500 80px 'Cormorant Garamond'"].map(f => document.fonts.load(f))), 2500)]);
    })();
    await picReady; await most(bg.decode(), 3000);
    const W = 1080, H = 1350, c = document.createElement("canvas"); c.width = W; c.height = H; const x = c.getContext("2d"), mid = W / 2;
    // the glass: the hall, blurred, under a night veil that's deepest in the middle
    x.fillStyle = "#3d3a5c"; x.fillRect(0, 0, W, H); if (bg.naturalWidth) x.drawImage(bg, 0, 0, W, H);
    const veil = x.createRadialGradient(mid, H / 2, 60, mid, H / 2, 800); veil.addColorStop(0, "rgba(16,12,40,.8)"); veil.addColorStop(1, "rgba(16,12,40,.4)"); x.fillStyle = veil; x.fillRect(0, 0, W, H);
    x.strokeStyle = "rgba(255,255,255,.6)"; x.lineWidth = 3; x.strokeRect(18, 18, W - 36, H - 36);
    // a scatter of little stars, kept off the words
    const sparkle = (cx, cy, r) => { x.beginPath(); x.moveTo(cx, cy - r); [[cx + r, cy], [cx, cy + r], [cx - r, cy], [cx, cy - r]].forEach(([a, b]) => x.quadraticCurveTo(cx, cy, a, b)); x.fill(); };
    for (let i = 0, n = 0; i < 400 && n < 46; i++) {
      const sx = 92 + seeded(i + 4100) * (W - 184), sy = 92 + seeded(i + 4600) * (H - 184); if ((sy > 120 && sy < 580 && sx > 110 && sx < 970) || (sy > 1060 && sx > 150 && sx < 930)) continue; n++;
      x.fillStyle = seeded(i + 5100) < .6 ? "rgba(243,220,155,.8)" : "rgba(255,255,255,.7)"; sparkle(sx, sy, 3 + seeded(i + 5600) * 8);
    }
    // the ring of bulbs: 12 across, 15 down
    const bulb = (cx, cy, r = 17) => {
      let g = x.createRadialGradient(cx, cy, r * .4, cx, cy, r * 2.8); g.addColorStop(0, "rgba(255,222,160,.55)"); g.addColorStop(1, "rgba(255,222,160,0)"); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r * 2.8, 0, 7); x.fill();
      g = x.createRadialGradient(cx - r * .3, cy - r * .35, r * .1, cx, cy, r); [[0, "#fff"], [.45, "#fff4d8"], [.85, "#ecd29a"], [1, "#c9a463"]].forEach(([at, col]) => g.addColorStop(at, col)); x.fillStyle = g; x.beginPath(); x.arc(cx, cy, r, 0, 7); x.fill();
    };
    const m = 54; for (let i = 0; i < 12; i++) { const bx = m + (W - 2 * m) * i / 11; bulb(bx, m); bulb(bx, H - m); } for (let j = 1; j < 14; j++) { const by = m + (H - 2 * m) * j / 14; bulb(m, by); bulb(W - m, by); }
    // the words, and the sky between them
    const shade = on => { x.shadowColor = on ? "rgba(0,0,0,.75)" : "transparent"; x.shadowBlur = on ? 10 : 0; x.shadowOffsetY = on ? 2 : 0; };
    const put = (t, font, col, y, gap) => { x.font = font + " Inter, Arial, sans-serif"; x.fillStyle = col; spaced(x, t, mid, y, gap); };
    shade(true); put("NOT RISING MAGAZINE \u00B7 WINTER BALL 2026", "400 26px", "#f6e7c4", 172, 4);
    put("STAR CATCHER", "400 84px", "#f3cf74", 282, 5); put("AWARD", "400 84px", "#f3cf74", 380, 5);
    shade(false); x.strokeStyle = "rgba(243,214,140,.9)"; x.lineWidth = 2; x.beginPath(); x.moveTo(330, 432); x.lineTo(508, 432); x.moveTo(572, 432); x.lineTo(750, 432); x.stroke(); x.fillStyle = "#f3d68c"; sparkle(mid, 432, 15);
    // their name, in the italic of Nebula 9's name plates, as big as fits (or, on the card before they've written it, a faint "Your name")
    const said = name || (faint ? "Your name" : "");
    if (said) {
      let fs = 82; const face = n => `italic 500 ${n}px "Cormorant Garamond", Georgia, serif`;
      x.font = face(fs); while (x.measureText(said).width > 820 && fs > 40) { fs -= 2; x.font = face(fs); }
      x.textAlign = "center"; x.fillStyle = name ? "#ffffff" : "rgba(255,255,255,.3)";
      x.shadowColor = name ? "rgba(243,217,140,.55)" : "transparent"; x.shadowBlur = 18; x.fillText(said, mid, 526); x.textAlign = "start";
    }
    litSky(x, (W - 312 * 2.06) / 2 + 10, 578, 2.06);
    shade(true); put("For finding the hidden stars", "300 46px", "#ffffff", 1100, 1); put("on Nebula 9.", "300 46px", "#ffffff", 1156, 1);
    put("Get your plaque at nebularising.media", "500 30px", "#f3cf74", 1226, 1);
    const url = c.toDataURL("image/jpeg", .92); pics.set(key, url); return url;
  }
  const awardName = () => (M.name || "").trim();
  async function savePic() {
    const url = await drawPic(awardName(), false);
    try {
      const f = new File([await (await fetch(url)).blob()], PIC_NAME, { type: "image/jpeg" });
      if (matchMedia("(pointer: coarse)").matches && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: PIC_TEXT }); return; }
    } catch (e) { if (e && e.name === "AbortError") return; }
    const a = document.createElement("a"); a.href = url; a.download = PIC_NAME; document.body.appendChild(a); a.click(); a.remove();
  }
  function winPop() {
    let w = dlg.querySelector(".nr-map-win");
    if (!w) {
      const coarse = matchMedia("(pointer: coarse)").matches;
      w = document.createElement("div"); w.className = "nr-map-win"; w.setAttribute("role", "dialog"); w.setAttribute("aria-label", "Your Star Catcher Award");
      w.innerHTML = `<div class="card"><p class="k">&#x2726;&#xFE0E; All ${STARS.length} stars lit &#x2726;&#xFE0E;</p>
        <img alt="">
        <label class="nm"><span>Write your name for your award</span><input type="text" maxlength="40" autocomplete="name" enterkeyhint="done" spellcheck="false" placeholder="Your name"></label>
        <div><button class="again" type="button" disabled>${coarse ? "Share" : "Save"} <span aria-hidden="true">${coarse ? "&#x2197;&#xFE0E;" : "&#x2193;&#xFE0E;"}</span></button>
        <button class="nr-map-tomap" type="button">Back to the map</button></div></div>`;
      dlg.insertBefore(w, dlg.querySelector(".nr-map-fairy"));          // (under the confetti)
      w.querySelector(".nr-map-tomap").addEventListener("click", () => { w.hidden = true; dlg.querySelector("h2").focus(); });
      w.addEventListener("click", e => { if (e.target === w) w.hidden = true; });
      w.querySelector(".again").addEventListener("click", savePic);
      const box = w.querySelector(".nm input"); let t = 0;
      box.addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { M.name = box.value.trim().slice(0, 40); save(); paintAward(w); }, 220); });
      box.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); box.blur(); } });
    }
    w.hidden = false;
    w.querySelector(".nm input").value = M.name || "";
    paintAward(w, true);
  }
  // the award on the card, with the name as it stands (a newer name typed while one is drawing wins)
  async function paintAward(w, first) {
    const n = awardName(), img = w.querySelector("img"), btn = w.querySelector(".again");
    const u = await drawPic(n, true); if (awardName() !== n) return;
    img.src = u;
    img.alt = `Star Catcher Award${n ? ", " + n : ""}: NOT RISING Magazine, Winter Ball 2026. For finding the hidden stars on Nebula 9: the constellation Aquarius, every star lit gold. Get your plaque at nebularising.media`;
    btn.disabled = false;
    if (first) (n || matchMedia("(pointer: coarse)").matches ? btn : w.querySelector(".nm input")).focus();   // (a computer with no name yet: straight to the name box; a phone: no keyboard popping up)
  }


  window.NRMap = {
    stamp, open, spot, tour, total: STARS.length, lit,
    local(place, fn) { if (DOOR[place] && typeof fn === "function") { locals[place] = fn; paint(); } },
    onChange(fn) { if (typeof fn === "function") listeners.push(fn); },
    handed: () => read().handed,
    stars: STARS.map(s => s.id),
  };
  paintButton();
  if (document.body) seatLater(); else addEventListener("DOMContentLoaded", seatLater);
  // stars lit before this file loaded (a room's own script can run first on a slow phone) waited in NRMapQ: light them now
  const waiting = Array.isArray(window.NRMapQ) ? window.NRMapQ.splice(0) : [];
  window.NRMapQ = { push: id => stamp(id) };                         // (and anything pushed from now on lights at once)
  waiting.forEach(id => stamp(id));
  try {                                                              // (a star whose Go brought you through a door: see the map's clicks)
    const went = sessionStorage.getItem("nr-map-go"); sessionStorage.removeItem("nr-map-go");
    if (went) setTimeout(() => stamp(went), 4000);
  } catch (err) {}
  dispatchEvent(new Event("nr-map-ready"));
})();

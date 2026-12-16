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
   4. THE MAP BUTTON sits with the Music and Sound buttons in the corner (sound.js's bar), dressed like them. If a
      room has no sound bar, the map makes its own corner button.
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

   THE PARTS A ROOM CAN USE: NRMap.stamp(id), NRMap.open(), NRMap.local(place, fn), NRMap.onChange(fn),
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
  const STARS = [
    { id: "wings",     group: "Nebula 9",    short: "Wings and crowns", what: "Try on wings and crowns",             where: "The Dressing Room and the Glam Chair", place: "nebula", card: "dressing", star: "88 Aquarii (the foot)",      x: 41,  y: 185, lx: 11,  ly: 3 },
    { id: "pose",      group: "Nebula 9",    short: "Strike a pose",    what: "Strike a pose",                       where: "The Photobooth",                       place: "nebula", card: "booth",    star: "Tau (the knee)",             x: 76,  y: 132, lx: 11,  ly: 3 },
    { id: "giving",    group: "Nebula 9",    short: "Meet the 20",      what: "Meet the 20",                         where: "Merch: print copies",                  place: "nebula", card: "tree",     star: "b1 Aquarii (the water)",     x: 18,  y: 177, lx: 0,   ly: -9 },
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
  const read = () => { try { const v = JSON.parse(localStorage.getItem(KEY) || "{}"); return { stars: v && typeof v.stars === "object" && v.stars ? v.stars : {}, handed: !!(v && v.handed) }; } catch (e) { return { stars: {}, handed: false }; } };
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
  dialog .nr-map-btn { display: none !important; }                   /* in the rooms only: inside a card, the corner keeps its two buttons */
  dialog.nr-map { box-sizing: border-box; width: min(94vw, 460px); max-height: min(94svh, 900px); overflow: auto; overscroll-behavior: contain; margin: auto; padding: 58px 20px 22px;
    border: 0; border-radius: 4px; color: #eef0ff; text-align: center; -webkit-font-smoothing: antialiased;
    background: radial-gradient(120% 70% at 20% 10%, rgba(120,90,200,.35), transparent 60%), radial-gradient(90% 60% at 90% 60%, rgba(220,120,180,.22), transparent 60%),
      linear-gradient(170deg, #0a0f2c, #121a46 55%, #1b143f);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.22), inset 0 0 0 6px rgba(10,15,44,.6), inset 0 0 0 7px rgba(232,196,110,.45), 0 30px 80px rgba(0,0,0,.7);
    font: 400 14px/1.45 "Helvetica Neue", Helvetica, Arimo, Arial, sans-serif; }
  dialog.nr-map::backdrop { background: rgba(4,6,20,.66); -webkit-backdrop-filter: blur(3px); backdrop-filter: blur(3px); }
  dialog.nr-map[open] { animation: nr-map-in .45s cubic-bezier(.2,.8,.3,1); }
  @keyframes nr-map-in { from { opacity: 0; } }   /* (Dec 15: a fade only; a moving card would carry the Music and Sound buttons with it while it moved) */
  /* (Dec 15) on a phone the map starts below the Music and Sound buttons, which always keep the top right corner */
  @media (max-width: 600px) { dialog.nr-map { margin-top: calc(max(10px, env(safe-area-inset-top, 0px)) + 52px); max-height: calc(100svh - max(10px, env(safe-area-inset-top, 0px)) - 66px); } }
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
  .nr-map .fine { margin: 14px 0 0; font-size: 11.5px; line-height: 1.45; color: rgba(238,240,255,.6); }
  .nr-map-note { position: fixed; z-index: 9; left: 50%; top: calc(max(10px, env(safe-area-inset-top, 0px)) + 52px); translate: -50% 0; max-width: 92vw; box-sizing: border-box;
    padding: 10px 16px; border: 0; border-radius: 3px; cursor: pointer; text-align: center; color: #fff; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
    background: linear-gradient(170deg, rgba(18,26,70,.94), rgba(27,20,63,.94)); box-shadow: inset 0 0 0 1px rgba(232,196,110,.6), 0 8px 24px rgba(0,0,0,.45);
    font: 700 10px/1.35 "Helvetica Neue", Helvetica, Arial, sans-serif; letter-spacing: .16em; text-transform: uppercase;
    animation: nr-map-note 4.2s ease-in-out both; }
  .nr-map-note b { color: #e8c46e; } .nr-map-note small { display: block; margin-top: 3px; font-size: 9px; letter-spacing: .2em; opacity: .75; }
  @keyframes nr-map-note { 0% { opacity: 0; transform: translateY(-8px); } 8%, 86% { opacity: 1; transform: none; } 100% { opacity: 0; transform: translateY(-6px); } }
  @media (prefers-reduced-motion: reduce) { .nr-map *, dialog.nr-map[open], .nr-map-note { animation: none !important; } .nr-map .line.fresh { stroke-dashoffset: 0; } }`;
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
    dlg.innerHTML = `<button class="x" type="button" aria-label="Close">&times;</button>
      <p class="k">NOT RISING &middot; Winter Ball 2026</p><h2 tabindex="-1" autofocus>Scavenger Hunt</h2>
      <p class="sub"><b>Find all ${STARS.length} stars</b><span>Each one lights up as you go.</span></p>
      <div class="sky"></div><p class="count" aria-live="polite"></p><p class="all" hidden>You lit up all of Nebula.</p><button class="again" type="button" hidden>Play again <span aria-hidden="true">&#x21BB;&#xFE0E;</span></button><ol></ol>
      <p class="fine">Just for fun, at your own pace. Your stars are kept on this phone or computer.</p>`;
    document.body.appendChild(dlg);
    dlg.querySelector(".x").addEventListener("click", () => dlg.close());
    dlg.querySelector(".again").addEventListener("click", () => {     // PLAY AGAIN: every star out, the hunt from the start
      M = read(); M.stars = {}; save(); fresh = null;
      try { sessionStorage.removeItem("nr-map-go"); } catch (e) {}
      changed(); dlg.scrollTop = 0; dlg.querySelector("h2").focus();
    });
    dlg.addEventListener("click", e => {
      if (e.target === dlg) { const r = dlg.getBoundingClientRect(); if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dlg.close(); }
      const st = e.target.closest(".st"); if (st) { const row = dlg.querySelectorAll("ol .go")[+st.dataset.i]; if (row) { row.focus(); row.scrollIntoView({ block: "nearest", behavior: reduce ? "auto" : "smooth" }); } }
      // GO lights the star (Kathi, Dec 15: "after they've hit Go or entered the room"). Here: the place opens, and
      // lights its own star as it does; a moment later the map makes sure. A door to another room: the star waits
      // in this tab (sessionStorage) and lights in that room soon after you arrive, if walking in hasn't already.
      const b = e.target.closest("button.go"); if (b) { const s = STARS[+b.dataset.i]; dlg.close(); locals[s.place](s.card); setTimeout(() => stamp(s.id), 1500); }
      const a = e.target.closest("a.go"); if (a) { try { sessionStorage.setItem("nr-map-go", STARS[+a.dataset.i].id); } catch (err) {} }
    });
    dlg.addEventListener("close", () => { fresh = null; });
    return dlg;
  }
  function paint() {
    paintButton();
    if (!dlg) return;
    dlg.querySelector(".sky").innerHTML = chart();
    const n = lit();
    dlg.querySelector(".count").innerHTML = `<b>${n}</b> of ${STARS.length} stars lit`;
    dlg.querySelector(".all").hidden = dlg.querySelector(".again").hidden = n < STARS.length;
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
  btn.addEventListener("click", () => open());
  function paintButton() {
    btn.hidden = !live();
    const n = lit(); btn.title = `Map of Nebula: ${n} of ${STARS.length} stars`;
    btn.setAttribute("aria-label", `Map of Nebula: ${n} of ${STARS.length} stars lit. Open the map`);
  }
  // join the sound bar when it's there (it moves into open cards, and the button moves with it); else a corner of its own
  let solo = null;
  const nested = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();   // (a room inside another room's popup: the room around it has the button)
  function seat() {
    if (nested || document.documentElement.dataset.nrMap === "none") return true;
    const bar = document.querySelector(".nr-sound-bar");
    if (bar) {
      if (btn.parentNode !== bar) { const twin = bar.querySelector("button"); if (twin) btn.className = twin.className + " nr-map-btn";   // (dressed like its neighbours)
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
    el.innerHTML = `&#x2726;&#xFE0E; Star ${n} of ${STARS.length} lit &middot; <b>${s.short}</b><small>Tap to see your map</small>`;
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
    return true;
  }
  function open(usher) {
    if (!live()) return;
    M = read();                                                      // (the notebook as it is now: another room may have lit one)
    if (usher) { M.handed = true; save(); }
    const d = build(); changed();                                    // (and the room's own counts catch up)
    if (!d.open) d.showModal();
    d.scrollTop = 0;
  }

  window.NRMap = {
    stamp, open, total: STARS.length, lit,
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

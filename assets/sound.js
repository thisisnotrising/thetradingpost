/* ============================================================
   SOUND & MUSIC · 777 Daydream St.                     (assets/sound.js)
   Two crystal buttons in the corner of every room: MUSIC (the holiday music) and SOUND (clicks and doors).

   HOW IT WORKS, IN PLAIN WORDS
   1. THE TWO BUTTONS are two light switches the browser remembers (in its "localStorage" notebook), so a choice made
      in one room holds in every room, and on the visitor's next visit. Kathi's choice (Dec 14): both start ON.
   2. THE SOUNDS (the clicks, the door, and the magazines' turning pages) are short recordings in the assets/sound/
      folder, listed in SOUNDS below. The browser's sound mixer ("Web Audio") plays them: it starts instantly and can play several at
      once. The jukebox's coin, whir and crackle are still made by code (MADE below), exactly as before.
   3. CLICKS AND DOORS NEED NO WIRING. Every button and link in a room clicks by itself. Anything marked
      data-sound="door" plays the door instead, and if it leads to another page, that page opens a moment later so
      the door is heard. data-sound="none" keeps something silent.
   4. THE MUSIC is a playlist (MUSIC below) played by the browser's ordinary audio player, the way a video plays its
      sound. Walking through a door closes one page and opens the next, and that stops all sound, so the music keeps
      a bookmark (which track, how many seconds in) and the next room picks it up from there. Browsers only let a
      page make sound after the visitor's first tap on it, so in each new room the music comes back on that tap.
   5. iPHONES: while the music is on, the page asks to be treated like a music player, so the side silent switch
      doesn't mute it (the visitor chose to hear it). With the music off, it asks to be "ambient": clicks and doors
      mix with whatever the visitor is listening to, and follow the silent switch like keyboard clicks do.
      iPhones don't let a page turn its own audio up or down, so every recording is made at the right loudness
      before it goes in the folder.
   6. Turning the music on starts it straight away (Kathi, Dec 14: no needle drop).
   7. MAKING WAY: when a room plays a song of its own (the Nebula Theater's film, World Wings), the music pauses, and
      picks up where it was once that song stops. Any audio or video on the page that is actually heard counts.
      A room can also hold the music for as long as it likes, whether its own sound is on or off: NRSound.hold(true)
      pauses it, NRSound.hold(false) lets it come back (Kathi, Dec 15: in the Nebula Theater, the film's own Sound
      button is the only one, so the holiday music stays away the whole time the film is showing).
   8. THE GLOW (Kathi, Dec 15): browsers only let a page make sound after a tap, click or key (scrolling doesn't count),
      so while the music is on but waiting for that tap, the music button glows softly (Dec 16: no note under it any
      more, "Tap anywhere for music": it made the page too busy). Tapping the glowing button itself starts the music
      too (it doesn't turn it off), and so does a tap anywhere else.
   9. THE SHUFFLE (Kathi, Dec 15: so people don't hear the same song every time): each visit deals the playlist like a
      deck of cards, in a fresh random order, and a visit never opens with the song that opened the visitor's last visit
      (the browser remembers that one song). The order then holds for the whole visit: it rides along with the bookmark
      through every door (door 9 too). When every song has played, the deck is shuffled again, never repeating the song
      that just ended. No song names or credit card on screen (Kathi, Dec 15: it crowded the phone view).

   BACKSTAGE (Dec 14; LIVE since Dec 14): while LIVE below is false, the rooms make no sound for visitors: sound.js stops right at the
   start and nothing appears. It plays only in a browser that has opened the sound check page (soundcheck.html) or any
   room with ?backstage at the end of its address (Nebula 9's nebularising.media/?backstage counts too); a Trading Post
   address ending in ?backstage=off turns that browser back to what visitors get.
   To turn sound on for everyone: change LIVE to true (one word), and bump the ?v= number where the rooms load this file.

   FOR A NEW ROOM: one script tag for assets/sound.js (the path counted from that page). The buttons appear by
   themselves. To leave the buttons off a page: <html data-nr-sound="none">. To move them down: set the CSS
   variable --nr-sound-top on that page (e.g. html { --nr-sound-top: 64px; }). For a light page whose top is taken
   (the Newsstand): <html data-nr-sound-place="bottom" data-nr-sound-tone="dark"> puts them in the bottom-right corner
   with dark icons. To dress them in the page's own buttons' style (Nebula 9): <html data-nr-sound-class="crystal">,
   and --nr-sound-radius for their corners (e.g. 3px).
   ANOTHER SITE ON THE SAME ADDRESS (Nebula 9, at nebularising.media): load /thetradingpost/assets/sound.js. The music
   files come from next to it, and the switches and the bookmark are shared, so the music walks through door 9 too.
   A room shown inside another room's popup (the Newsstand inside THE POST) gets no buttons and plays no music of
   its own: the room around it does. Its clicks follow the same switches.
   ============================================================ */
(function () {
  "use strict";
  if (window.NRSound) return;                                        // loaded twice: keep the first

  /* ---------- 0. BACKSTAGE: only Kathi's browser hears the rooms until LIVE is true ---------- */
  const LIVE = true;                                                 // true = every visitor gets the two buttons (live Dec 14)
  const backstage = (() => {
    try {
      const q = new URLSearchParams(location.search).get("backstage");
      if (q === "off") localStorage.removeItem("nr-sound-backstage");
      else if (q !== null || window.NR_SOUND_TEST                       // ?backstage, or the sound check page, or
        || sessionStorage.getItem("nebula9-backstage") === "1")           // Nebula 9's own ?backstage (Nebula 9 tidies the
        localStorage.setItem("nr-sound-backstage", "1");                  // word out of the address before this file runs)
      return localStorage.getItem("nr-sound-backstage") === "1";
    } catch (e) { return !!window.NR_SOUND_TEST; }
  })();
  if (!LIVE && !backstage) return;                                   // a visitor: no buttons, no sound, nothing loads

  /* ---------- 1. WHAT PLAYS ---------- */
  const SCRIPT = document.currentScript;                             // this file, so we can find the folder next to it
  const HERE = new URL("sound/", (SCRIPT && SCRIPT.src) || location.href).href;
  const SOUNDS = {                                                   // name: its recordings (several take turns)
    click: ["glass-1.mp3", "glass-2.mp3", "glass-3.mp3"],            // Kenney "Interface Sounds" glass 1-3 (CC0)
    door: ["door.mp3"],                                              // Pixabay: "Opening Door" by soundreality
    page: ["page-1.mp3", "page-2.mp3", "page-3.mp3"]                 // Kenney "RPG Audio" book flips 1-3 (CC0): a page
  };                                                                 // turning in the Newsstand's magazines (Dec 18; newsstand.js plays it)
  const MUSIC = window.NR_MUSIC || [                                 // the playlist (in assets/sound/playlist/), Kathi's
    { file: "playlist/here-comes-lofi-claus.mp3", title: "Here Comes Lofi Claus", artist: "Guustavv" },     // "Tuned" set
    { file: "playlist/santas-beard.mp3", title: "Santa's Beard", artist: "Frook" },                         // (Dec 15).
    { file: "playlist/sleigh-it-aint-so.mp3", title: "Sleigh It Ain't So", artist: "Jobii" },               // Played in a
    { file: "playlist/shotgunning-eggnog.mp3", title: "Shotgunning Eggnog", artist: "Timothy Infinite" },   // shuffled
    { file: "playlist/sad-christmas.mp3", title: "Sad Christmas", artist: "Justnormal" },                   // order (9
    { file: "playlist/santas-plus-one.mp3", title: "Santa's Plus One", artist: "Mizlo" }                    // above)
  ];
  const DEFAULT = { sound: true, music: true };                      // Kathi, Dec 14: sound on, music on

  /* ---------- 2. THE SWITCHES (remembered in the browser) ---------- */
  const KEY = { sound: "nr-sound", music: "nr-music" }, SPOT = "nr-music-spot", LAST = "nr-music-last";
  function read(k) { try { const v = localStorage.getItem(KEY[k]); return v === null ? DEFAULT[k] : v !== "off"; } catch (e) { return DEFAULT[k]; } }
  function write(k, on) { try { localStorage.setItem(KEY[k], on ? "on" : "off"); } catch (e) {} }
  const on = { sound: read("sound"), music: read("music") };
  const nested = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();

  /* ---------- 3. THE SOUND MIXER (clicks, the door, and the jukebox's made sounds) ---------- */
  let ctx = null, out = null, running = [];
  const raw = {}, decoded = {}, turn = {};
  // the recordings are fetched as soon as the room has loaded (they're tiny: 86 KB together)...
  let fetched = false;
  function fetchAll() { if (fetched) return; fetched = true; Object.keys(SOUNDS).forEach(n => { raw[n] = SOUNDS[n].map(f => fetch(HERE + f).then(r => r.ok ? r.arrayBuffer() : null).catch(() => null)); }); }
  function buffers(n) {                                              // the recordings of one sound, ready to play
    if (!SOUNDS[n]) return null;
    if (!decoded[n]) { fetchAll(); decoded[n] = raw[n].map(p => p.then(b => b && new Promise(ok => ctx.decodeAudioData(b.slice(0), ok, () => ok(null))))); }
    return decoded[n];
  }
  // ...but turned into sound only once the mixer exists, which needs the visitor's first tap
  function mixer() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { ctx = new AC(); } catch (e) { return null; }
      out = ctx.createGain(); out.connect(ctx.destination);
      Object.keys(SOUNDS).forEach(buffers);                          // get every recording ready now
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    return ctx;
  }
  function play(name, ...args) {
    if (!on.sound) return;
    const c = mixer(); if (!c) return;
    if (MADE[name]) { MADE[name](c.currentTime + .02, ...args); return; }
    const list = buffers(name); if (!list || !list.length) return;
    const i = turn[name] = ((turn[name] === undefined ? -1 : turn[name]) + 1) % list.length;   // take turns
    list[i].then(buf => { if (!buf) return; const s = c.createBufferSource(); s.buffer = buf; s.connect(out); s.start(); });
  }
  function stop() { running.forEach(s => { try { s.stop(); } catch (e) {} }); running = []; }   // made sounds only, never the music

  // the jukebox's sounds, made by code (unchanged from Nov 28)
  function tone(f, t, dur, vol, type = "sine", glideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(out); o.start(t); o.stop(t + dur + .03);
  }
  function noise(sec, fill) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * sec), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = fill ? fill(i, d.length) : Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  const MADE = {
    coin(t) { tone(2637, t, .4, .38); tone(3951, t, .25, .16); tone(2349, t + .13, .28, .2); tone(2637, t + .22, .18, .1); tone(150, t + .45, .22, .5, "triangle", 90); },
    whir(t) {
      const s = noise(1.4), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = "bandpass"; f.Q.value = 5; f.frequency.setValueAtTime(240, t); f.frequency.linearRampToValueAtTime(950, t + .65); f.frequency.linearRampToValueAtTime(420, t + 1.3);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .15); g.gain.linearRampToValueAtTime(0, t + 1.35);
      s.connect(f).connect(g).connect(out); s.start(t); running.push(s);
      tone(110, t, 1.2, .12, "sawtooth", 160); tone(620, t + 1.15, .14, .25, "triangle");
    },
    crackle(t, sec = 8) {
      const s = noise(sec, () => (Math.random() < .0022 ? (Math.random() * 2 - 1) : 0) + (Math.random() * 2 - 1) * .02);
      const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = "lowpass"; f.frequency.value = 4200;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .4); g.gain.setValueAtTime(.9, t + sec - 2); g.gain.linearRampToValueAtTime(0, t + sec);
      s.connect(f).connect(g).connect(out); s.start(t); running.push(s);
    }
  };

  /* ---------- 4. THE MUSIC (one audio player, a shuffled playlist, and a bookmark) ---------- */
  const music = new Audio(); music.preload = "none"; music.setAttribute("playsinline", "");
  let track = 0, waiting = false, pausedByHiding = false, lastMark = 0;
  // THE SHUFFLE (9 above). order = this visit's running order (song numbers from MUSIC, e.g. [3, 0, 5, 1, 4, 2]);
  // at = how far along that order we are. The song playing is MUSIC[order[at]].
  let order = [], at = 0;
  function deal(avoid) {                                             // a freshly shuffled deck, not starting with `avoid`
    const o = MUSIC.map((_, i) => i);
    for (let i = o.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [o[i], o[j]] = [o[j], o[i]]; }   // (Fisher-Yates:
    if (o.length > 1 && o[0] === avoid) { const j = 1 + Math.floor(Math.random() * (o.length - 1)); [o[0], o[j]] = [o[j], o[0]]; }   // every order equally likely)
    return o;
  }
  function session(type) { try { if (navigator.audioSession && navigator.audioSession.type !== type) navigator.audioSession.type = type; } catch (e) {} }
  function bookmark() {                                              // this visit's bookmark, if it fits this playlist
    try {
      const b = JSON.parse(sessionStorage.getItem(SPOT));
      const fits = b && Array.isArray(b.o) && b.o.length === MUSIC.length && b.o.every(n => MUSIC[n]) && MUSIC[b.o[b.a]];
      return fits ? b : null;                                        // (an old or broken bookmark: a fresh deal instead)
    } catch (e) { return null; }
  }
  function mark() { if (!music.src) return; try { sessionStorage.setItem(SPOT, JSON.stringify({ o: order, a: at, t: music.currentTime || 0 })); } catch (e) {} }
  function cue(a, t) {                                               // load the song at place a in the order, ready t seconds in
    if (a >= order.length) { order = deal(order[order.length - 1]); a = 0; }   // the deck ran out: shuffle again
    at = a; track = order[at];
    music.src = HERE + MUSIC[track].file;
    if (t > 1) music.addEventListener("loadedmetadata", () => { try { music.currentTime = Math.min(t, (music.duration || t + 1) - 1); } catch (e) {} }, { once: true });
  }
  music.addEventListener("ended", () => { cue(at + 1, 0); music.play().catch(() => { setWaiting(true); }); mark(); });
  music.addEventListener("timeupdate", () => { if (Date.now() - lastMark > 2000) { lastMark = Date.now(); mark(); } });
  function startMusic() {                                           // from the bookmark, or from a fresh deal
    if (nested || !on.music || !MUSIC.length) return;
    if (holding) { heldFor = true; return; }                         // another song is playing: wait for it to finish
    session("playback");
    if (!music.src) {
      const b = bookmark();
      if (b) { order = b.o; cue(b.a, b.t); }                         // same visit, another room: carry on
      else {                                                         // a new visit: deal, and remember its first song
        let last = -1; try { const v = localStorage.getItem(LAST); if (v !== null) last = +v; } catch (e) {}
        order = deal(last); cue(0, 0);
        try { localStorage.setItem(LAST, order[0]); } catch (e) {}
      }
    }
    const p = music.play();
    setWaiting(false);
    if (p && p.catch) p.catch(() => { setWaiting(true); });         // not allowed yet: the next tap tries again (and it glows)
  }
  function stopMusic() { mark(); music.pause(); setWaiting(false); heldFor = false; session("ambient"); }
  // THE GLOW (8 above): while the music is on but waiting for a tap, the music button glows and the note shows
  function setWaiting(v) {
    waiting = !!v;
    const lit = waiting && on.music && !nested && !held;               // (not while a room holds the music: a tap wouldn't start it there)
    btn.music.classList.toggle("nr-wait", lit);                      // (Dec 16, Kathi: no "Tap anywhere for music" note: the page looked too busy; the button's soft glow is enough)
    show();                                                          // (the button's spoken label says so too)
  }

  // MAKING WAY (7 above): any other audio or video on the page that is playing and not muted pauses the music
  let holding = false, heldFor = false, held = false;             // (held: a room asked to hold the music: NRSound.hold)
  const others = new Set();
  const heard = m => !m.paused && !m.ended && !m.muted && m.volume > 0;
  function makeWay() {
    const busy = held || [...others].some(heard);
    if (busy && !holding) { holding = true; if (!music.paused) { mark(); music.pause(); heldFor = true; } }
    else if (!busy && holding) { holding = false; if (heldFor && on.music && !stoppedHere) { heldFor = false; startMusic(); } }
  }
  ["play", "playing", "pause", "ended", "volumechange", "emptied"].forEach(ev => document.addEventListener(ev, e => {
    const m = e.target;
    if (!(m instanceof HTMLMediaElement) || m === music) return;
    others.add(m); makeWay();
  }, true));

  // the visitor's first tap in a room: the sound mixer wakes up, and the music (if it's on) comes back
  function firstTap(e) {
    if (e.target && e.target.closest && e.target.closest(".nr-sound-bar")) return;   // they're using the switches
    mixer();
    if (on.music && (waiting || (!music.src || music.paused) && !pausedByHiding && !stoppedHere)) startMusic();
  }
  let stoppedHere = false;                                           // music paused by its button on this page
  ["pointerup", "touchend", "keydown", "click"].forEach(ev => addEventListener(ev, firstTap, { capture: true, passive: true }));
  document.addEventListener("visibilitychange", () => {             // the visitor switched tabs or locked the phone
    if (document.hidden) { mark(); if (!music.paused) { music.pause(); pausedByHiding = true; } }
    else if (pausedByHiding) { pausedByHiding = false; if (on.music) startMusic(); }   // (startMusic waits if another song plays)
  });
  addEventListener("pagehide", mark);

  /* ---------- 5. CLICKS AND DOORS, everywhere, with no wiring ---------- */
  const PRESSABLE = "button, a[href], [role=button], [data-sound]";
  document.addEventListener("click", e => {                         // as the tap happens: the sound
    const el = e.target.closest && e.target.closest(PRESSABLE);
    if (!el || el.closest(".nr-sound-bar")) return;
    const kind = el.getAttribute("data-sound") || "click";
    if (kind !== "none") play(kind === "door" ? "door" : "click");
  }, true);
  document.addEventListener("click", e => {                         // after the room's own code has had its say:
    const a = e.target.closest && e.target.closest("a[href][data-sound=door]");   // a door to another page waits a
    if (!a || e.defaultPrevented || !on.sound) return;              // moment, so the door is heard
    if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.target && a.target !== "_self" && !(a.target === "_top" && !nested)) return;   // (a new tab: no wait)
    const to = new URL(a.href, location.href);
    if (to.origin === location.origin && to.pathname === location.pathname && to.search === location.search) return;   // same page
    e.preventDefault(); mark(); setTimeout(() => { location.href = to.href; }, 450);   // (the door already played above)
  });
  function go(url) { mark(); if (on.sound) { play("door"); setTimeout(() => { location.href = url; }, 450); } else location.href = url; }

  /* ---------- 6. THE TWO BUTTONS ---------- */
  const ICON = {
    soundOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>',
    soundOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    musicOn: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 17V5.5l10-2V15" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round"/><circle cx="7" cy="17.2" r="2.6" fill="currentColor"/><circle cx="17" cy="15.2" r="2.6" fill="currentColor"/></svg>',
    musicOff: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.5 17V5.5l10-2V15" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linejoin="round" opacity=".75"/><circle cx="7" cy="17.2" r="2.6" fill="currentColor" opacity=".75"/><circle cx="17" cy="15.2" r="2.6" fill="currentColor" opacity=".75"/><path d="M3.5 3.5l17 17" stroke="currentColor" stroke-width="1.9" stroke-linecap="round"/></svg>'
  };
  const css = document.createElement("style");
  css.textContent = `
  .nr-sound-bar { position: fixed; z-index: 7; display: flex; gap: 8px;
    top: calc(var(--nr-sound-top, 0px) + max(10px, env(safe-area-inset-top, 0px))); right: max(12px, env(safe-area-inset-right, 0px)); }
  dialog .nr-sound-bar { top: max(10px, env(safe-area-inset-top, 0px)); }   /* (Kathi, Dec 15: in the top right corner in every card too, not moved in for a close button) */
  .nr-sound-bar button { width: 40px; height: 40px; padding: 9px; border: 0; border-radius: var(--nr-sound-radius, 50%); cursor: pointer; color: #fff;
    -webkit-tap-highlight-color: transparent; }
  .nr-sound-bar button:not(.nr-own) { isolation: isolate;
    background: linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.08) 42%, rgba(255,255,255,.04) 58%, rgba(255,255,255,.2));
    -webkit-backdrop-filter: blur(6px) saturate(1.5) brightness(1.08); backdrop-filter: blur(6px) saturate(1.5) brightness(1.08);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.55), inset 0 1px 0 rgba(255,255,255,.9), 0 4px 14px rgba(0,0,0,.28);
    filter: drop-shadow(0 1px 1px rgba(0,0,0,.45)); }
  .nr-sound-bar svg { display: block; width: 100%; height: 100%; pointer-events: none; }
  .nr-sound-bar button[aria-pressed="false"] { opacity: .72; }
  .nr-sound-bar button:hover, .nr-sound-bar button:focus-visible { background-color: rgba(255,255,255,.16); outline: none; }
  .nr-sound-bar button:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  html[data-nr-sound-place="bottom"] body > .nr-sound-bar { top: auto; bottom: max(14px, env(safe-area-inset-bottom, 0px)); }
  html[data-nr-sound-tone="dark"] .nr-sound-bar button { color: #1b1b1b; filter: none; background-color: rgba(255,255,255,.62);
    box-shadow: inset 0 0 0 1px rgba(0,0,0,.28), inset 0 1px 0 rgba(255,255,255,.95), 0 3px 12px rgba(0,0,0,.18); }
  .nr-sound-tip { position: fixed; z-index: 8; pointer-events: none; padding: 7px 10px; border-radius: 4px; color: #fff; background: rgba(20,14,10,.8);
    font: 700 10px/1 "Helvetica Neue", Helvetica, Arimo, Arial, sans-serif; letter-spacing: .18em; text-transform: uppercase; opacity: 0; transition: opacity .3s; }
  .nr-sound-tip.on { opacity: 1; }
  .nr-sound-bar button { position: relative; }
  .nr-sound-bar button.nr-wait::after { content: ""; position: absolute; inset: -3px; border-radius: inherit; pointer-events: none;
    box-shadow: 0 0 14px 3px rgba(255,236,196,.8), inset 0 0 8px rgba(255,236,196,.55); animation: nr-glow 2.6s ease-in-out infinite; }
  html[data-nr-sound-tone="dark"] .nr-sound-bar button.nr-wait::after { box-shadow: 0 0 14px 3px rgba(196,150,62,.7), inset 0 0 6px rgba(196,150,62,.45); }
  @keyframes nr-glow { 0%, 100% { opacity: .2; } 50% { opacity: 1; } }
  .nr-sound-hint { position: absolute; right: 0; top: calc(100% + 10px); white-space: nowrap; padding: 7px 10px; pointer-events: none;
    border-radius: min(4px, var(--nr-sound-radius, 4px)); color: #fff; background: rgba(20,14,10,.72); -webkit-backdrop-filter: blur(6px); backdrop-filter: blur(6px);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.3); font: 700 9.5px/1 "Helvetica Neue", Helvetica, Arimo, Arial, sans-serif;
    letter-spacing: .2em; text-transform: uppercase; opacity: 0; transition: opacity .6s; }
  .nr-sound-hint.on { opacity: 1; }
  html[data-nr-sound-place="bottom"] body > .nr-sound-bar .nr-sound-hint { top: auto; bottom: calc(100% + 10px); }
  @media (prefers-reduced-motion: reduce) { .nr-sound-bar button.nr-wait::after { animation: none; opacity: .85; } }`;
  const bar = document.createElement("div"); bar.className = "nr-sound-bar"; bar.setAttribute("role", "group"); bar.setAttribute("aria-label", "Music and sound");
  const btn = { music: document.createElement("button"), sound: document.createElement("button") };
  const tip = document.createElement("span"); tip.className = "nr-sound-tip"; tip.setAttribute("aria-hidden", "true");
  let tipT = 0;
  const low = () => bar.getBoundingClientRect().top > innerHeight / 2;   // the buttons sit at the bottom: tips go above them
  function show(flashKind) {
    [["music", "Music"], ["sound", "Sound"]].forEach(([k, word]) => {
      const b = btn[k]; b.type = "button"; b.innerHTML = ICON[k + (on[k] ? "On" : "Off")];
      b.setAttribute("aria-pressed", on[k]); b.setAttribute("aria-label", `${word} ${on[k] ? "on" : "off"}. Turn ${word.toLowerCase()} ${on[k] ? "off" : "on"}`);
      if (k === "music" && on.music && waiting && !nested) b.setAttribute("aria-label", "Music on, waiting for a tap. Start the music");
      b.title = `${word} ${on[k] ? "on" : "off"}`;
    });
    if (flashKind) {
      const r = btn[flashKind].getBoundingClientRect();
      tip.textContent = btn[flashKind].title; (bar.parentNode || document.body).appendChild(tip);
      tip.style.top = (low() ? r.top - tip.offsetHeight - 8 : r.bottom + 8) + "px"; tip.style.right = Math.max(8, innerWidth - r.right - 10) + "px"; tip.classList.add("on");
      clearTimeout(tipT); tipT = setTimeout(() => { tip.classList.remove("on"); setWaiting(waiting); }, 1400);
      hint.classList.remove("on");                                    // (one note at a time under the buttons)
    }
  }

  const listeners = [];
  function set(kind, value) {
    on[kind] = !!value; write(kind, on[kind]);
    if (kind === "sound") { mixer(); if (on.sound) play("click"); }
    if (kind === "music") { if (on.music) { stoppedHere = false; mixer(); startMusic(); } else { stoppedHere = true; stopMusic(); } }
    if (!on.music) session("ambient");
    show(kind);                                                      // a quick "Music on" / "Sound off" note
    listeners.forEach(f => { try { f(kind, on[kind]); } catch (e) {} });
  }
  btn.music.addEventListener("click", () => {
    if (on.music && waiting) { mixer(); startMusic(); return; }      // glowing: this tap starts it
    set("music", !on.music);
  });
  btn.sound.addEventListener("click", () => { if (on.sound) play("click"); set("sound", !on.sound); });
  const hint = document.createElement("span"); hint.className = "nr-sound-hint"; hint.setAttribute("aria-hidden", "true");
  hint.textContent = matchMedia("(hover: hover) and (pointer: fine)").matches ? "Click anywhere for music" : "Tap anywhere for music";
  const own = document.documentElement.dataset.nrSoundClass;      // the page's own button style (Nebula 9's crystal)
  if (own) [btn.music, btn.sound].forEach(b => b.classList.add(...own.split(/\s+/), "nr-own"));
  bar.append(btn.music, btn.sound, hint);
  // the buttons follow the visitor into whichever popup is open (a popup covers everything else on the page). When one
  // popup opens over another (a close-up over the Glam Chair, the map over any card), they go to the one that opened
  // LAST, the one on top: `pile` remembers the order (Dec 16; before, it was the last one written in the page, so over
  // the Glam Chair's close-up the buttons were stuck underneath)
  let pile = [];
  function follow() {
    const opened = [...document.querySelectorAll("dialog[open]")];
    pile = pile.filter(d => opened.includes(d)); opened.forEach(d => { if (!pile.includes(d)) pile.push(d); });
    const home = pile[pile.length - 1] || document.body;
    if (bar.parentNode !== home) home.appendChild(bar);
  }
  // another room in this browser (another tab, or the popup's inner room) changed a switch: follow it
  addEventListener("storage", e => {
    if (e.key === KEY.sound) { on.sound = read("sound"); show(); }
    if (e.key === KEY.music) { on.music = read("music"); show(); if (!on.music) stopMusic(); }
  });
  function mount() {
    if (on.sound || on.music) fetchAll();
    session(on.music ? "playback" : "ambient");
    if (nested || document.documentElement.dataset.nrSound === "none") return;
    document.head.appendChild(css); show(); follow();
    new MutationObserver(follow).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
    // try the music straight away: some browsers allow it if the visitor has been here before; most wait for a tap
    if (on.music && MUSIC.length && bookmark()) startMusic(); else if (on.music && MUSIC.length) setWaiting(true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();

  /* ---------- 7. FOR THE ROOMS ---------- */
  window.NRSound = {
    play, stop, go,                                                  // NRSound.play("door"); NRSound.go(url): door, then the page
    set, get sound() { return on.sound; }, get music() { return on.music; },
    onChange: f => listeners.push(f),
    now: () => ({ title: MUSIC.length ? MUSIC[track].title : "", artist: MUSIC.length ? MUSIC[track].artist : "", t: music.currentTime || 0, playing: !music.paused, waiting }),
    hold: v => { held = !!v; makeWay(); setWaiting(waiting); },     // NRSound.hold(true): the music steps aside until hold(false)
    SOUNDS, MUSIC, MADE
  };
})();

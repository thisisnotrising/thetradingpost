/* ============================================================
   SOUND · 777 Daydream St.                    (assets/sound.js)
   One sound switch for the whole tiny world: the storefront, THE POST, every popup, THE SPEAK.

   HOW IT WORKS, IN PLAIN WORDS
   1. THE SWITCH: one round crystal button with a speaker on it. It sits in the top-right corner of every room, and
      when a popup opens it moves into the popup (just left of its × close button), so it's always in reach. Its
      setting is remembered in the visitor's browser, so turning sound off in one room turns it off in every room,
      and it stays off on their next visit.
   2. THE SOUNDS are made by code (tiny electronic recipes: a ring for a coin, a whir for a motor, crackle for a
      record), so there are no sound files to download and no music rights involved. Rooms ask for them by name,
      e.g. NRSound.play("coin"). If sound is off, nothing plays.
   3. PHONES: browsers only allow sound after a tap, so the very first tap anywhere quietly wakes the sound up.
      iPhones also mute sound from web pages while the phone is set to silent; this asks the phone to treat the
      sounds like a music player's (which the silent switch doesn't mute), the way a video plays its sound.
   4. Turning sound ON plays a soft two-note chime, so the visitor knows it works.

   FOR A NEW ROOM: add a script tag for ../assets/sound.js (with "defer"; the path counted from that page), and the
   switch appears by itself. To play a sound: NRSound.play("coin"). To add a sound, add a recipe to RECIPES below.
   ============================================================ */
(function () {
  "use strict";
  const KEY = "nr-sound";                                   // where the setting is remembered
  let on = true;
  try { on = localStorage.getItem(KEY) !== "off"; } catch (e) {}
  let ctx = null, master = null, running = [];

  /* ---------- waking the sound up (needs a tap) ---------- */
  // a tiny silent .wav, made here: playing it in a tap is what switches an iPhone's sound to "playback"
  const SILENT = (() => {
    const n = 800, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0)));
    s(0, "RIFF"); v.setUint32(4, 36 + n * 2, true); s(8, "WAVEfmt "); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
    v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, "data"); v.setUint32(40, n * 2, true);
    let bin = ""; new Uint8Array(b).forEach(x => bin += String.fromCharCode(x)); return "data:audio/wav;base64," + btoa(bin);
  })();
  let woken = false;
  function wake() {
    if (!ctx) {
      try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; }
      master = ctx.createGain(); master.gain.value = .9;
      const comp = ctx.createDynamicsCompressor(); master.connect(comp).connect(ctx.destination);
    }
    if (ctx.state !== "running") ctx.resume().catch(() => {});
    if (!woken) {
      woken = true;
      try { if (navigator.audioSession) navigator.audioSession.type = "playback"; } catch (e) {}   // iPhone: not muted by the silent switch
      try { const a = new Audio(SILENT); a.setAttribute("playsinline", ""); a.volume = .01; a.play().catch(() => {}); } catch (e) {}
      try { const b = ctx.createBuffer(1, 1, 22050), s = ctx.createBufferSource(); s.buffer = b; s.connect(ctx.destination); s.start(0); } catch (e) {}
    }
    return ctx;
  }
  ["pointerdown", "touchend", "keydown"].forEach(ev => addEventListener(ev, () => { if (on) wake(); }, { capture: true, passive: true }));

  /* ---------- the sound recipes ---------- */
  function tone(f, t, dur, vol, type = "sine", glideTo) {
    const o = ctx.createOscillator(), g = ctx.createGain(); o.type = type; o.frequency.setValueAtTime(f, t);
    if (glideTo) o.frequency.exponentialRampToValueAtTime(glideTo, t + dur);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .005); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(g).connect(master); o.start(t); o.stop(t + dur + .03);
  }
  function noise(sec, fill) {
    const b = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * sec), ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = fill ? fill(i, d.length) : Math.random() * 2 - 1;
    const s = ctx.createBufferSource(); s.buffer = b; return s;
  }
  const RECIPES = {
    chime(t) { tone(880, t, .5, .22); tone(1318.5, t + .12, .7, .2); },                        // sound switched on
    coin(t) {                                                                                  // a coin into a slot
      tone(2637, t, .4, .38); tone(3951, t, .25, .16); tone(2349, t + .13, .28, .2);
      tone(2637, t + .22, .18, .1); tone(150, t + .45, .22, .5, "triangle", 90);
    },
    whir(t) {                                                                                  // a jukebox finding the record
      const s = noise(1.4), f = ctx.createBiquadFilter(), g = ctx.createGain();
      f.type = "bandpass"; f.Q.value = 5; f.frequency.setValueAtTime(240, t); f.frequency.linearRampToValueAtTime(950, t + .65); f.frequency.linearRampToValueAtTime(420, t + 1.3);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.5, t + .15); g.gain.linearRampToValueAtTime(0, t + 1.35);
      s.connect(f).connect(g).connect(master); s.start(t); running.push(s);
      tone(110, t, 1.2, .12, "sawtooth", 160); tone(620, t + 1.15, .14, .25, "triangle");      // the motor's hum, the arm's click
    },
    crackle(t, sec = 8) {                                                                      // the needle down: warm vinyl crackle
      const s = noise(sec, () => (Math.random() < .0022 ? (Math.random() * 2 - 1) : 0) + (Math.random() * 2 - 1) * .02);
      const f = ctx.createBiquadFilter(), g = ctx.createGain(); f.type = "lowpass"; f.frequency.value = 4200;
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(.9, t + .4); g.gain.setValueAtTime(.9, t + sec - 2); g.gain.linearRampToValueAtTime(0, t + sec);
      s.connect(f).connect(g).connect(master); s.start(t); running.push(s);
    }
  };

  /* ---------- the switch ---------- */
  const ICON_ON = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16 8.5a5 5 0 0 1 0 7M18.5 6a8.5 8.5 0 0 1 0 12" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>';
  const ICON_OFF = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 9.5l5 5M21.5 9.5l-5 5" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  const css = document.createElement("style");
  css.textContent = `
  .nr-sound { position: fixed; z-index: 7; top: max(10px, env(safe-area-inset-top, 0px)); right: max(12px, env(safe-area-inset-right, 0px));
    width: 40px; height: 40px; padding: 9px; border: 0; border-radius: 50%; cursor: pointer; color: #fff; isolation: isolate;
    background: linear-gradient(135deg, rgba(255,255,255,.34), rgba(255,255,255,.08) 42%, rgba(255,255,255,.04) 58%, rgba(255,255,255,.2));
    -webkit-backdrop-filter: blur(6px) saturate(1.5) brightness(1.08); backdrop-filter: blur(6px) saturate(1.5) brightness(1.08);
    box-shadow: inset 0 0 0 1px rgba(255,255,255,.55), inset 0 1px 0 rgba(255,255,255,.9), 0 4px 14px rgba(0,0,0,.28);
    filter: drop-shadow(0 1px 1px rgba(0,0,0,.45)); }
  .nr-sound svg { display: block; width: 100%; height: 100%; }
  .nr-sound[aria-pressed="false"] { opacity: .72; }
  .nr-sound:hover, .nr-sound:focus-visible { background-color: rgba(255,255,255,.16); outline: none; }
  .nr-sound:focus-visible { outline: 2px solid #fff; outline-offset: 2px; }
  dialog .nr-sound { right: calc(max(10px, env(safe-area-inset-right, 0px)) + 54px); top: max(10px, env(safe-area-inset-top, 0px)); }
  .nr-sound-tip { position: fixed; z-index: 8; pointer-events: none; padding: 7px 10px; border-radius: 4px; color: #fff; background: rgba(20,14,10,.8);
    font: 700 10px/1 "Helvetica Neue", Helvetica, Arimo, Arial, sans-serif; letter-spacing: .18em; text-transform: uppercase;
    opacity: 0; transition: opacity .3s; }
  .nr-sound-tip.on { opacity: 1; }`;
  const btn = document.createElement("button"); btn.type = "button"; btn.className = "nr-sound";
  const tip = document.createElement("span"); tip.className = "nr-sound-tip"; tip.setAttribute("aria-hidden", "true");
  let tipT = 0;
  function show(flash) {
    btn.innerHTML = on ? ICON_ON : ICON_OFF;
    btn.setAttribute("aria-pressed", on); btn.setAttribute("aria-label", on ? "Sound on. Turn sound off" : "Sound off. Turn sound on");
    btn.title = on ? "Sound on" : "Sound off";
    if (flash) {
      const r = btn.getBoundingClientRect(); tip.textContent = on ? "Sound on" : "Sound off";
      (btn.parentNode || document.body).appendChild(tip);
      tip.style.top = (r.bottom + 8) + "px"; tip.style.right = (innerWidth - r.right) + "px"; tip.classList.add("on");
      clearTimeout(tipT); tipT = setTimeout(() => tip.classList.remove("on"), 1400);
    }
  }
  const listeners = [];
  function set(v) {
    on = !!v; try { localStorage.setItem(KEY, on ? "on" : "off"); } catch (e) {}
    if (!on) stop(); else { wake(); play("chime"); }
    show(true); listeners.forEach(f => { try { f(on); } catch (e) {} });
  }
  btn.addEventListener("click", () => set(!on));
  // the switch follows you into whichever popup is open (a popup covers everything else on the page)
  function follow() {
    const open = [...document.querySelectorAll("dialog[open]")].pop();
    const home = open || document.body;
    if (btn.parentNode !== home) home.appendChild(btn);
  }
  function mount() {
    if (document.documentElement.dataset.nrSound === "none") return;
    document.head.appendChild(css); show(false); follow();
    new MutationObserver(follow).observe(document.body, { subtree: true, attributes: true, attributeFilter: ["open"] });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount); else mount();

  /* ---------- for the rooms ---------- */
  function play(name, ...args) {
    if (!on || !RECIPES[name]) return;
    if (!wake()) return;
    RECIPES[name](ctx.currentTime + .02, ...args);
  }
  function stop() { running.forEach(s => { try { s.stop(); } catch (e) {} }); running = []; }
  window.NRSound = { play, stop, set, get on() { return on; }, onChange: f => listeners.push(f), RECIPES };
})();

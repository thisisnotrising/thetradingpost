/* THE DOLLAR BILL BAR (THE SPEAK's bar, Dec 2026)

   Visitors take a 1 HEART note, write a secret note on it (up to 80 letters), sign THE HUMAN line with their name (or leave
   it blank and the bar stamps it INCOGNITO HUMAN), and staple it to the bar's banknote ceiling. Every visitor sees it.

   HOW IT'S BUILT (the bones)
   1. WHERE THEY LIVE: Kathi's "Dollar Bill Bar" Google Sheet ("Hearts" tab), behind a small script with two doors
      (tools/dollar-bill-bar/dollar-bill-bar.gs; HEARTS_URL below is its address):
        askWall()    the way OUT: every Heart Dollar she hasn't ticked Hide
        sendHeart()  the way IN: a new one becomes a new row; the Sheet hands back its serial number
      A bill only goes up once the Sheet says yes, so every visitor sees the same serial numbers.
      TO TAKE ONE DOWN: tick its Hide box in the Sheet.
   2. ONE FUNCTION DRAWS EVERY BILL, drawBill(): the blank note picture (assets/img/speak/heart-note-*.webp, made by
      tools/dollar-bill-bar/note.py), then the serial numbers, the bar's date stamp, the visitor's words and their name.
      The ceiling, the close-up, the writing card, the little bills up in the room and "Keep this bill" all use it.
   3. THE CEILING shows every bill until there are about 20, then the newest 20, rounded to full rows; THE LEDGER lists
      every one, in the same order.
   4. THE ROOM: when you walk into the bar, the newest 8 appear up among the ceiling's painted bills.
   5. YOURS: your own Heart Dollars are remembered in your own browser, so when you come back they say "You left this".
   The popup's bones are in speakeasy/index.html (#pop-dollar); its look is assets/dollar-bill-bar.css. It opens the
   same way as every other popup there (data-pop="dollar": the ceiling's three spots and the panel's DOLLAR BILL BAR). */
(function () {
"use strict";
const $ = id => document.getElementById(id);
const dialog = $("pop-dollar"), barRoom = $("room-bar");
if (!dialog || !barRoom) return;
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

const HEARTS_URL = "https://script.google.com/macros/s/AKfycbwUNWIQ82i8A1fT_HW9hL1uHUMeKj9ws_X24Mj9knzeqUzPyYcuT7VdZz5paKwMHYWAqw/exec";
const NOTE_BIG = "../assets/img/speak/heart-note-1600.webp", NOTE_SMALL = "../assets/img/speak/heart-note-400.webp";

/* THE NOTE'S LIVE PARTS, in the note's own units (2400 x 1020):
     serial numbers   crimson, top right and above the seal
     the bar's stamp  a round date stamp in the watermark window: DOLLAR BILL BAR, the date, a heart in the middle
     the note         across the face, in the visitor's "pen", tilted a little, like writing on a real bill
     THE HUMAN line   the visitor's name, in the same pen; left blank, the bar stamps the line INCOGNITO HUMAN */
const U = { W: 2400, H: 1020 };
const AT = { serialTop: [1840, 252], serialLeft: [560, 300], stamp: [1858, 470], stampR: 96,
  write: [1100, 540], writeW: 1360, writeH: 430, human: [1840, 780], humanW: 380 };
const CRIMSON = "#8a1a24", STAMP_INK = "#383b8a";
/* the pens: every bill gets one (chosen by its serial number), so the ceiling reads like many different hands */
const PENS = [
  { family: '"Permanent Marker"', weight: 400, max: 136, min: 56, lh: 1.14, color: "#18171c" },
  { family: "Caveat", weight: 700, max: 168, min: 72, lh: 1.0, color: "#1b2757" },
  { family: '"Reenie Beanie"', weight: 400, max: 190, min: 86, lh: .95, color: "#1d2035", thin: true },
];
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const MAX = 80;            // letters in one note (the Sheet's script holds the same limits)
const MAX_NAME = 24;       // letters in a name
const WALL_HOLDS = 20;     // once there are more, the newest 20 on the ceiling, rounded up to full rows (the ledger keeps every one)
const KEY = "nr-hearts";   // this visitor's own Heart Dollars, in their own browser
const INCOGNITO = "Incognito Human";
const LINKS = /https?:|www\.|\.(com|net|org|io|co|me|ly|gg|app|xyz|link)\b|@\w/i;

/* the Word Jar's little dice: a number in, the same "random" number out, every time (so each bill's pen, tilt and
   stamp angle never change between visits) */
function seeded(n) { const x = Math.sin(n * 9301 + 49297) * 233280; return x - Math.floor(x); }
const serialText = n => "HT " + String(n).padStart(8, "0") + " S";
const dateText = ms => { const d = new Date(ms); return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`; };
const penOf = b => PENS[b.serial % PENS.length];
const signer = b => (b.name || "").trim() || INCOGNITO;
const describe = b => `1 HEART note, number ${serialText(b.serial)}, ${dateText(b.at)}. Written on it: ${b.note}. Signed: ${signer(b)}.`;

/* BEFORE DRAWING: the blank note (the small one for the little bills in the room, the big one for everything else, each
   downloaded only when first needed) and the pens (fonts), or the words would come out in a plain font */
const loadImg = src => new Promise(r => { const i = new Image(); i.decoding = "async"; i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
let bigNote = null, smallNote = null;
const noteFor = W => W > 500 ? (bigNote = bigNote || loadImg(NOTE_BIG)) : (smallNote = smallNote || loadImg(NOTE_SMALL));
const fontCss = document.querySelector('link[href*="fonts.googleapis.com/css2"]');
const cssReady = new Promise(r => {
  if (!fontCss || (fontCss.sheet && fontCss.media === "all")) return r();
  fontCss.addEventListener("load", () => setTimeout(r, 0)); fontCss.addEventListener("error", r); setTimeout(r, 4000);
});
let fontsReady = null;
const pens = () => fontsReady = fontsReady || cssReady.then(() => Promise.all(['400 40px "Permanent Marker"', '700 40px Caveat', '400 40px "Reenie Beanie"', '600 40px Oswald']
  .map(f => document.fonts.load(f).catch(() => {}))));
async function ready(W) { const [note] = await Promise.all([noteFor(W), pens()]); return note; }

/* letters spaced out by hand (the browser's own letter-spacing for drawings isn't on every iPhone yet) */
function spaced(c, text, x, y, track) {
  const ws = [...text].map(ch => c.measureText(ch).width), total = ws.reduce((a, b) => a + b, 0) + track * (ws.length - 1);
  let at = x - total / 2;
  [...text].forEach((ch, i) => { c.fillText(ch, at + ws[i] / 2, y); at += ws[i] + track; });
}

/* rubber stamps never print evenly: knock little specks out of the ink, and let one side print lighter */
function speckle(o, R, seed, S, n) {
  o.save(); o.globalCompositeOperation = "destination-out";
  for (let i = 0; i < n; i++) {
    const a = seeded(seed * 31 + i) * Math.PI * 2, d = Math.sqrt(seeded(seed * 17 + i)) * R;
    o.globalAlpha = .4 + seeded(i * 7 + seed) * .6;
    o.beginPath(); o.arc(Math.cos(a) * d, Math.sin(a) * d, R * (.008 + seeded(i + seed * 3) * .028), 0, Math.PI * 2); o.fill();
  }
  const g = o.createLinearGradient(-R, -R, R, R); g.addColorStop(0, "rgba(0,0,0,0)"); g.addColorStop(1, "rgba(0,0,0,.45)");
  o.globalAlpha = 1; o.fillStyle = g; o.fillRect(-S / 2, -S / 2, S, S);
  o.restore();
}

/* a little heart (two curves meeting at the point), for the middle of the bar's stamp */
function drawHeart(o, s) {
  o.beginPath(); o.moveTo(0, .62 * s);
  o.bezierCurveTo(-1.15 * s, -.1 * s, -.55 * s, -.95 * s, 0, -.38 * s);
  o.bezierCurveTo(.55 * s, -.95 * s, 1.15 * s, -.1 * s, 0, .62 * s);
  o.fill();
}

/* THE BAR'S STAMP: two rings, DOLLAR BILL BAR and the date around them, a heart inside */
function drawStamp(c, b, k) {
  const R = AT.stampR * k, S = Math.ceil(R * 2.3);
  const off = document.createElement("canvas"); off.width = off.height = S;
  const o = off.getContext("2d"); o.translate(S / 2, S / 2);
  o.strokeStyle = o.fillStyle = STAMP_INK;
  o.lineWidth = R * .075; o.beginPath(); o.arc(0, 0, R * .94, 0, Math.PI * 2); o.stroke();
  o.lineWidth = R * .03; o.beginPath(); o.arc(0, 0, R * .64, 0, Math.PI * 2); o.stroke();
  const words = `DOLLAR BILL BAR • ${dateText(b.at)} • `;
  o.font = `600 ${R * .21}px Oswald, "Arial Narrow", sans-serif`; o.textAlign = "center"; o.textBaseline = "middle";
  const chars = [...words], ws = chars.map(ch => o.measureText(ch).width), total = ws.reduce((a, w) => a + w, 0);
  const rad = R * .79, stretch = (Math.PI * 2 * rad) / total;
  let ang = -Math.PI / 2;
  chars.forEach((ch, i) => {
    const w = ws[i] * stretch, mid = ang + (w / 2) / rad;
    o.save(); o.rotate(mid); o.translate(rad, 0); o.rotate(Math.PI / 2); o.fillText(ch, 0, 0); o.restore();
    ang += w / rad;
  });
  o.save(); o.translate(0, R * .04); drawHeart(o, R * .42); o.restore();
  speckle(o, R, b.serial, S, 150);
  c.save(); c.translate(AT.stamp[0] * k, AT.stamp[1] * k); c.rotate((seeded(b.serial + 3) - .5) * .5);
  c.globalAlpha = .88; c.drawImage(off, -S / 2, -S / 2); c.restore();
}

/* THE HUMAN LINE: their name, in their own pen, sitting on the line; no name, and the bar stamps it INCOGNITO HUMAN */
function drawHuman(c, b, k) {
  const name = (b.name || "").trim();
  c.save(); c.translate(AT.human[0] * k, AT.human[1] * k);
  if (name) {
    const pen = penOf(b), maxW = AT.humanW * k;
    let size = pen.max * .66 * k;
    const setFont = () => (c.font = `${pen.weight} ${size}px ${pen.family}`);
    setFont();
    while (c.measureText(name).width > maxW && size > 20 * k) { size *= .94; setFont(); }
    c.rotate((seeded(b.serial + 9) - .5) * .08);
    c.fillStyle = pen.color; c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.globalCompositeOperation = "multiply"; c.globalAlpha = .95;
    c.fillText(name, 0, 0);
    if (pen.thin) c.fillText(name, 1.4 * k, .6 * k);
  } else if (b.stamped !== false) {
    const fs = 40 * k, track = 5 * k, text = INCOGNITO.toUpperCase(), font = `600 ${fs}px Oswald, "Arial Narrow", sans-serif`;
    const off = document.createElement("canvas"), o = off.getContext("2d");
    o.font = font;
    const ws = [...text].map(ch => o.measureText(ch).width), tw = ws.reduce((a, w) => a + w, 0) + track * (ws.length - 1);
    const bw = tw + 34 * k, bh = fs * 1.55;
    off.width = Math.ceil(bw + 20 * k); off.height = Math.ceil(bh + 20 * k);
    o.translate(off.width / 2, off.height / 2);
    o.strokeStyle = o.fillStyle = STAMP_INK;
    o.lineWidth = 3.2 * k; o.strokeRect(-bw / 2, -bh / 2, bw, bh);
    o.lineWidth = 1.2 * k; o.strokeRect(-bw / 2 + 6 * k, -bh / 2 + 6 * k, bw - 12 * k, bh - 12 * k);
    o.font = font; o.textAlign = "center"; o.textBaseline = "middle";
    spaced(o, text, 0, fs * .04, track);
    speckle(o, bw / 2, b.serial + 77, off.width, 110);
    c.rotate((seeded(b.serial + 13) - .5) * .12);
    c.globalAlpha = .88; c.drawImage(off, -off.width / 2, -off.height / 2 - 22 * k);
  }
  c.restore();
}

/* the words: as big as they'll go (at most 3 lines), lines kept even, then written across the face */
function wrap(c, text, maxW) {
  const lines = []; let cur = "";
  for (let w of text.split(/\s+/).filter(Boolean)) {
    while (c.measureText(w).width > maxW && w.length > 1) {          // one word too long for a line: break it
      let i = w.length; while (i > 1 && c.measureText(w.slice(0, i)).width > maxW) i--;
      if (cur) { lines.push(cur); cur = ""; }
      lines.push(w.slice(0, i)); w = w.slice(i);
    }
    const t = cur ? cur + " " + w : w;
    if (c.measureText(t).width <= maxW) cur = t; else { if (cur) lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines;
}
function layout(c, text, pen, k) {
  const maxW = AT.writeW * k, maxH = AT.writeH * k;
  let best = null;
  for (let s = pen.max; s >= pen.min; s -= 4) {
    const size = s * k; c.font = `${pen.weight} ${size}px ${pen.family}`;
    let lines = wrap(c, text, maxW);
    best = { lines, size };
    if (lines.length <= 3 && lines.length * size * pen.lh <= maxH) {
      if (lines.length > 1) {                                           // even the lines out: narrow the box till it would add a line
        const n = lines.length;
        for (let w = maxW * .55; w < maxW; w += maxW * .04) { const t = wrap(c, text, w); if (t.length === n) { lines = t; break; } }
      }
      return { lines, size };
    }
  }
  return best;
}
function drawWords(c, b, k) {
  const pen = penOf(b), { lines, size } = layout(c, b.note, pen, k), lh = size * pen.lh;
  c.save();
  c.translate(AT.write[0] * k, AT.write[1] * k); c.rotate((seeded(b.serial) * 7 - 3.5) * Math.PI / 180);
  c.font = `${pen.weight} ${size}px ${pen.family}`; c.fillStyle = pen.color; c.textAlign = "center"; c.textBaseline = "middle";
  c.globalCompositeOperation = "multiply"; c.globalAlpha = .95;
  lines.forEach((ln, i) => {
    const x = (seeded(b.serial + i * 5) - .5) * 40 * k, y = (i - (lines.length - 1) / 2) * lh;
    c.fillText(ln, x, y);
    if (pen.thin) c.fillText(ln, x + 1.4 * k, y + .6 * k);              // a ballpoint pressed hard: a second pass
  });
  c.restore();
}

/* ONE FUNCTION DRAWS EVERY HEART DOLLAR: the ceiling, the close-up, the writing card and "Keep this bill" all come through here */
function drawBill(cv, b, W, note) {
  const k = W / U.W;
  cv.width = W; cv.height = Math.round(U.H * k);
  const c = cv.getContext("2d");
  c.drawImage(note, 0, 0, cv.width, cv.height);
  c.save(); c.globalCompositeOperation = "multiply"; c.fillStyle = CRIMSON; c.textAlign = "center"; c.textBaseline = "middle";
  c.font = `600 ${42 * k}px Oswald, "Arial Narrow", sans-serif`;
  spaced(c, serialText(b.serial), AT.serialTop[0] * k, AT.serialTop[1] * k, 7 * k);
  spaced(c, serialText(b.serial), AT.serialLeft[0] * k, AT.serialLeft[1] * k, 7 * k);
  c.restore();
  if (b.stamped !== false) drawStamp(c, b, k);       // the bar's date stamp lands when the bill is stapled
  if (b.note) drawWords(c, b, k);
  drawHuman(c, b, k);
  return cv;
}
/* a finished bill as a picture (kept for the visit), for the ceiling, the close-up and the room. "candlelit": up in the
   room's ceiling, the paper takes the vault's warm candlelight (measured off the painted bills around it) */
const pics = new Map();
async function billPic(b, W, candlelit) {
  const key = `${b.serial}|${W}|${b.note}|${b.name}|${b.at}|${!!candlelit}`;
  if (pics.has(key)) return pics.get(key);
  const p = (async () => {
    const note = await ready(W);
    if (!note) return "";
    const cv = drawBill(document.createElement("canvas"), b, W, note);
    if (candlelit) {
      const c = cv.getContext("2d"); c.globalCompositeOperation = "multiply";
      c.fillStyle = "rgb(214,166,146)"; c.fillRect(0, 0, cv.width, cv.height);
      const g = c.createRadialGradient(cv.width / 2, cv.height / 2, cv.height * .3, cv.width / 2, cv.height / 2, cv.width * .6);
      g.addColorStop(0, "#fff"); g.addColorStop(1, "rgb(172,132,112)"); c.fillStyle = g; c.fillRect(0, 0, cv.width, cv.height);
    }
    return new Promise(r => cv.toBlob(bl => r(bl ? URL.createObjectURL(bl) : cv.toDataURL("image/jpeg", .86)), "image/jpeg", .86));
  })();
  pics.set(key, p);
  return p;
}

/* ======================================================================================================================
   THE HEART DOLLARS: everyone's (from the Sheet) and this visitor's own (from their browser)
   ====================================================================================================================== */
let shared = [], asked = null, heard = false, missed = false;
const clean = h => ({ serial: Number(h.serial) || 0, at: Number(h.at) || Date.now(), note: String(h.note || "").slice(0, MAX), name: String(h.name || "").slice(0, MAX_NAME) });
function askWall() {          // the way OUT: asked when you walk into the bar and each time the Dollar Bill Bar opens (at most every 20 s)
  if (asked) return asked;
  asked = fetch(HEARTS_URL).then(r => r.json())
    .then(d => { if (d && d.ok && Array.isArray(d.hearts)) { shared = d.hearts.map(clean).filter(h => h.serial && h.note); heard = true; missed = false; } else missed = true; })
    .catch(() => { missed = true; })
    .then(() => { setTimeout(() => (asked = null), 20000); });
  return asked;
}
function sendHeart(h) {       // the way IN: answers { ok, serial, at }, or { ok: false } (busy, a repeat, or not allowed); null if unreachable
  // sent as plain text, which browsers send straight to Google (any other kind needs a permission check Google doesn't answer)
  return Promise.race([
    fetch(HEARTS_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(h) }).then(r => r.json()),
    new Promise((_, no) => setTimeout(() => no(new Error("slow")), 15000))
  ]).catch(() => null);
}
const mine = () => { try { return JSON.parse(localStorage.getItem(KEY) || "[]"); } catch (e) { return []; } };
const saveMine = list => { try { localStorage.setItem(KEY, JSON.stringify(list.slice(-40))); } catch (e) {} };
function allHearts() {        // everyone's, then this visitor's own that aren't among them yet; newest first
  const seen = new Set(shared.map(b => b.serial));
  return shared.concat(mine().map(clean).filter(b => !seen.has(b.serial))).sort((a, b) => b.serial - a.serial);
}
const isMine = b => mine().some(m => m.serial === b.serial && m.note === b.note);
const nextSerial = () => allHearts().reduce((n, b) => Math.max(n, b.serial), 0) + 1;

/* ======================================================================================================================
   IN THE BAR ROOM: the newest 8, up among the ceiling's painted bills (where each sits, as % of the picture, and its tilt)
   ====================================================================================================================== */
const SLOTS = [[16.5, 4.6, -28], [83.6, 4.4, 26], [24.8, 9.2, -40], [75.2, 9.4, 38], [9.6, 12.8, -16], [90.4, 13.2, 18], [42, 2.2, -6], [58.5, 2.4, 8]];
const minis = $("db-minis");
let minisDrawn = "";
function drawMinis() {
  if (!minis) return;
  const newest = allHearts().slice(0, SLOTS.length), sig = newest.map(b => b.serial).join(",");
  if (sig === minisDrawn) return;
  minisDrawn = sig; minis.textContent = "";
  newest.forEach((b, i) => {
    const [x, y, r] = SLOTS[i];
    const s = document.createElement("span"); s.className = "db-mini";
    s.style.left = x + "%"; s.style.top = y + "%"; s.style.setProperty("--r", (r + (seeded(b.serial) - .5) * 10).toFixed(1) + "deg");
    const img = document.createElement("img"); img.alt = ""; s.appendChild(img); minis.appendChild(s);
    billPic(b, 200, true).then(u => { if (u) { img.src = u; s.classList.add("in"); } });
  });
}
const atBar = () => !barRoom.hidden && askWall().then(drawMinis);
new MutationObserver(atBar).observe(barRoom, { attributes: true, attributeFilter: ["hidden"] });   // walking into the bar
atBar();

/* ======================================================================================================================
   THE POPUP: the ceiling
   ====================================================================================================================== */
const wall = $("db-wall"), status = $("db-status"), backImg = $("db-back-img");
let onCeiling = WALL_HOLDS, lastCols = 0, drawnSig = "";
/* HOW MANY GO UP: every bill, until there are more than the ceiling holds; then the newest 20, rounded up to fill the
   last row (a papered ceiling has no half-finished row). While it's still filling, the last row fills as bills come in:
   no bill is ever left off for being odd. The grid decides how many fit across (5 on a desktop, 2 on a phone). */
const columns = () => getComputedStyle(wall).gridTemplateColumns.split(" ").filter(Boolean).length || 1;
function ceilingCount(total) {
  const cols = columns(), want = Math.ceil(WALL_HOLDS / cols) * cols;
  return Math.min(total, want);
}
function drawWall(landingSerial) {
  const list = allHearts();
  lastCols = columns(); onCeiling = ceilingCount(list.length);
  const up = list.slice(0, onCeiling), sig = lastCols + ":" + up.map(b => b.serial + b.note + b.name).join("|");
  status.textContent = !heard && missed ? "The bills didn't come down just now. Try again in a moment."
    : list.length ? "" : heard ? "No Heart Dollars up yet. Be the first." : "Counting the bills\u2026";
  if (sig === drawnSig && !landingSerial) return;
  drawnSig = sig; wall.textContent = "";
  for (const b of up) {
    const li = document.createElement("li"); li.className = "db-bill";
    const btn = document.createElement("button"); btn.type = "button"; btn.className = "db-btn"; btn.setAttribute("aria-label", describe(b) + " Open it up close.");
    const img = document.createElement("img"); img.alt = ""; img.width = 640; img.height = 272; img.decoding = "async";
    btn.appendChild(img); li.appendChild(btn);
    if (isMine(b)) {
      li.classList.add("mine");
      const t = document.createElement("span"); t.className = "db-yours crystal label"; t.textContent = "You left this"; li.appendChild(t);
    }
    if (b.serial === landingSerial && !reduceMotion) li.classList.add("landing");
    btn.addEventListener("click", () => openView(b));
    wall.appendChild(li);
    billPic(b, 640).then(u => { if (u) img.src = u; });
  }
}
new ResizeObserver(() => { if (dialog.open && columns() !== lastCols) drawWall(); }).observe(wall);   // a phone turned sideways: rows redone
function opened() {
  if (window.NRMap) window.NRMap.stamp("dollar"); else (window.NRMapQ = window.NRMapQ || []).push("dollar");   // (THE MAP OF NEBULA: lights as you walk up to the bar)
  const bar = barRoom.querySelector("img"); backImg.src = bar.currentSrc || bar.src;   // the bar itself, blurred behind
  dialog.scrollTop = 0;
  drawWall();
  askWall().then(() => { drawWall(); drawMinis(); });
}
new MutationObserver(() => { if (dialog.open) opened(); else { closeAll(); drawMinis(); } }).observe(dialog, { attributes: true, attributeFilter: ["open"] });
$("db-close").addEventListener("click", () => dialog.close());

/* the overlays inside it: one at a time; Esc closes the overlay first, then the Dollar Bill Bar */
const OVS = ["db-view", "db-write", "db-ledger"];
let opener = null;
function show(id, focusEl) { opener = document.activeElement; $("db-toast").hidden = true; OVS.forEach(o => ($(o).hidden = o !== id)); setTimeout(() => (focusEl || $(id).querySelector("button")).focus(), 40); }
function shut(id) { $(id).hidden = true; if (opener && opener.focus) opener.focus(); }
function closeAll() { OVS.forEach(o => ($(o).hidden = true)); $("db-toast").hidden = true; }
dialog.querySelectorAll("[data-shut]").forEach(b => b.addEventListener("click", () => shut(b.dataset.shut)));
OVS.forEach(o => $(o).addEventListener("click", e => { if (e.target === $(o)) shut(o); }));
dialog.addEventListener("cancel", e => { const open = OVS.find(o => !$(o).hidden); if (open) { e.preventDefault(); shut(open); } });

let toastTimer;
function toast(text, bill) {
  const el = $("db-toast"); clearTimeout(toastTimer); el.textContent = "";
  const p = document.createElement("span"); p.textContent = text; el.appendChild(p);
  if (bill) {
    const gp = document.createElement("span"); gp.className = "go-panel crystal";
    const bt = document.createElement("button"); bt.type = "button"; bt.className = "go crystal"; bt.textContent = "See it up close ";
    const ar = document.createElement("span"); ar.className = "arr"; ar.setAttribute("aria-hidden", "true"); ar.textContent = "→︎"; bt.appendChild(ar);
    bt.addEventListener("click", () => { el.hidden = true; openView(bill); }); gp.appendChild(bt); el.appendChild(gp);
  }
  el.hidden = false; toastTimer = setTimeout(() => (el.hidden = true), bill ? 7000 : 3500);
}

/* A HEART DOLLAR UP CLOSE, and KEEP THIS BILL (saves the picture to the visitor's phone or computer) */
let current = null;
async function openView(b) {
  current = b; $("db-keep-hint").textContent = "";
  const img = $("db-view-img"); img.removeAttribute("src"); img.alt = describe(b);
  $("db-view-meta").textContent = `No. ${serialText(b.serial)} · ${dateText(b.at)}` + (isMine(b) ? " · you left this" : "");
  show("db-view", $("db-keep"));
  const u = await billPic(b, 1600); if (current === b && u) img.src = u;
}
$("db-keep").addEventListener("click", async () => {
  if (!current) return;
  const hint = $("db-keep-hint"), b = current, note = await ready(1600);
  if (!note) { hint.textContent = "The bill didn't load. Try again in a moment."; return; }
  const cv = drawBill(document.createElement("canvas"), b, 1600, note);
  const blob = await new Promise(r => cv.toBlob(r, "image/png"));
  if (!blob) { hint.textContent = "Press and hold the bill to save it."; return; }
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `1-heart-dollar-${serialText(b.serial).replace(/\s+/g, "")}.png`;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 10000);
  hint.textContent = matchMedia("(hover: hover)").matches ? "Kept. It's in your downloads." : "Kept. If it didn't save, press and hold the bill to save it.";
});

/* TAKE A HEART DOLLAR: the writing card. The note between the strips is the real thing, drawn by drawBill() as you type;
   your name appears on THE HUMAN line as you type it. Stapling asks the Sheet first, so the bill goes up with its real
   serial number; then the bar's stamp lands (and INCOGNITO HUMAN, if there's no name) and it's stapled to the ceiling. */
let draft = null, drawPending = false;
const wcv = $("db-canvas"), noteBox = $("db-note"), nameBox = $("db-name"), stapleBtn = $("db-staple");
function redraw() {
  if (drawPending) return; drawPending = true;
  requestAnimationFrame(() => ready(1200).then(n => { drawPending = false; if (n) drawBill(wcv, draft, 1200, n); }));
}
function setMsg(text, err) { const m = $("db-msg"); m.textContent = text; m.classList.toggle("err", !!err); }
/* a "write" button elsewhere on the page (Kathi's LEAVE A NOTE at the bar) opens the Dollar Bill Bar straight to a blank
   Heart Dollar: the page opens the popup (its data-pop), then this takes the note */
document.addEventListener("click", e => { if (e.target.closest('[data-db="write"]')) requestAnimationFrame(() => $("db-take").click()); });
$("db-take").addEventListener("click", () => {
  draft = { serial: nextSerial(), note: "", name: "", at: Date.now(), stamped: false };
  noteBox.value = ""; nameBox.value = ""; $("db-count").textContent = `0 of ${MAX}`; setMsg("");
  show("db-write", noteBox); redraw();
});
noteBox.addEventListener("input", () => {
  if (/\n/.test(noteBox.value)) noteBox.value = noteBox.value.replace(/\s*\n\s*/g, " ");
  draft.note = noteBox.value.trim(); $("db-count").textContent = `${noteBox.value.length} of ${MAX}`; redraw();
});
noteBox.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); nameBox.focus(); } });   // Enter: on to the name
nameBox.addEventListener("input", () => { draft.name = nameBox.value.trim(); redraw(); });
const wait = ms => new Promise(r => setTimeout(r, ms));
let stapling = false;
$("db-form").addEventListener("submit", async e => {
  e.preventDefault();
  if (stapling) return;
  const text = noteBox.value.trim().replace(/\s+/g, " "), name = nameBox.value.trim().replace(/\s+/g, " ").slice(0, MAX_NAME);
  let problem = "";
  if (!text) problem = "Write a note first. Anything at all.";
  else if (text.length > MAX) problem = `${MAX} letters at most. It's a small note.`;
  else if (LINKS.test(text + " " + name)) problem = "No links or handles on a Heart Dollar. Just words.";
  setMsg(problem, !!problem);
  if (problem) return;
  if ($("db-site").value) { shut("db-write"); return; }     // the bot trap: a person never fills it, so nothing is stapled
  stapling = true; stapleBtn.disabled = true; const label = stapleBtn.textContent; stapleBtn.textContent = "Stapling…";
  const answer = await sendHeart({ note: text, name, website: $("db-site").value });
  stapling = false; stapleBtn.disabled = false; stapleBtn.textContent = label;
  if (!answer || !answer.ok) {
    setMsg(!answer ? "Couldn't reach the bar just now. Try again in a moment."
      : answer.busy ? "The ceiling's full for this hour. Try again a little later."
      : answer.repeat ? "That exact note is already up. Write one of your own."
      : "That note can't go up. No links or handles, just words.", true);
    return;
  }
  draft.serial = Number(answer.serial) || draft.serial; draft.at = Number(answer.at) || Date.now();
  draft.note = text; draft.name = name; draft.stamped = true;
  const note = await ready(1200); if (note) drawBill(wcv, draft, 1200, note);   // THUNK: the bar's stamp lands (and INCOGNITO HUMAN, if no name)
  const wrap = $("db-wrap"); wrap.classList.remove("thunk"); void wrap.offsetWidth; wrap.classList.add("thunk");
  await wait(reduceMotion ? 0 : 700);
  if (window.NRMap) window.NRMap.stamp("dollar"); else (window.NRMapQ = window.NRMapQ || []).push("dollar");   // (THE MAP OF NEBULA: Leave a note at the Dollar Bill Bar, assets/map.js)
  const heart = { serial: draft.serial, note: text, name, at: draft.at };
  saveMine(mine().filter(m => m.serial !== heart.serial).concat(heart));   // remembered in this browser ("You left this")
  shared = shared.filter(b => b.serial !== heart.serial).concat(heart);     // and up on the ceiling straight away
  shut("db-write"); dialog.scrollTop = 0;
  drawWall(heart.serial); drawMinis();
  toast("Stapled. Every visitor can see it now.", heart);
});

/* THE LEDGER: every Heart Dollar ever stapled, newest first, eight to a page: page 1 starts where the ceiling starts, in
   the same order, so the ledger and the ceiling always match. Each note and name in the pen it was written in. */
const PER = 8; let page = 0;
function drawLedger() {
  const all = allHearts(), pages = Math.max(1, Math.ceil(all.length / PER));
  page = Math.min(page, pages - 1);
  const rows = $("db-rows"); rows.textContent = "";
  if (!all.length) {
    const tr = document.createElement("tr"), td = document.createElement("td"); td.colSpan = 4; td.className = "date";
    td.textContent = heard ? "Nothing stapled yet." : "Counting the bills…"; tr.appendChild(td); rows.appendChild(tr);
  }
  all.slice(page * PER, page * PER + PER).forEach(b => {
    const tr = document.createElement("tr"), pen = penOf(b), inPen = el => { el.style.fontFamily = pen.family; el.style.fontWeight = pen.weight; el.style.color = pen.color; };
    const cell = (cls, text) => { const td = document.createElement("td"); td.className = cls; if (text != null) td.textContent = text; tr.appendChild(td); return td; };
    cell("no", serialText(b.serial)); cell("date", dateText(b.at));
    const n = cell("note", b.note); inPen(n); if (pen.thin) n.style.fontSize = "26px";
    const who = cell("who"), sig = document.createElement("span");
    if ((b.name || "").trim()) { sig.className = "sig"; sig.textContent = b.name; inPen(sig); if (pen.thin) sig.style.fontSize = "26px"; }
    else { sig.className = "incog"; sig.textContent = INCOGNITO; }
    who.appendChild(sig);
    const flags = [isMine(b) ? "yours" : "", all.indexOf(b) < onCeiling ? "on the ceiling" : ""].filter(Boolean);
    if (flags.length) { const f = document.createElement("span"); f.className = "flag"; f.textContent = flags.join(" · "); who.appendChild(f); }
    rows.appendChild(tr);
  });
  $("db-page").textContent = `Page ${page + 1} of ${pages}`;
  $("db-prev").disabled = page === 0; $("db-next").disabled = page >= pages - 1;
}
$("db-ledger-open").addEventListener("click", () => { page = 0; drawLedger(); show("db-ledger"); askWall().then(drawLedger); });
$("db-prev").addEventListener("click", () => { page--; drawLedger(); });
$("db-next").addEventListener("click", () => { page++; drawLedger(); });
})();

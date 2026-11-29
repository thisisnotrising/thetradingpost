/* ============================================================
   HOLIDAY LIGHTS · THE POST                 (assets/post-lights.js, loaded by post/cafe.html in winter only)
   The picture never changes. On top of it sit see-through sheets (<canvas>), and this file paints the moving light:

   1. THE CANOPY: fairy-light swags drawn by code under the glass roof. Each swag hangs from the ridge (the beam down
      the middle) out along a roof beam to the wall, drooping between, with bulbs smaller and closer together the
      further away they are (that's what makes it look far). A stencil (mask) hides it behind the fans, the hanging
      baskets and the garlands, so it sits in the room, not on top of the picture.
   2. TWINKLE: every little bulb already in the picture (about 2,600, found by tools/find_bulbs.py) gets its own slow
      timer. Most of the time it just shows as painted; now and then it brightens with a soft halo and fades back.
      Every bulb's timer is different, so they never pulse together.
   3. FLICKER: candle flames waver, and the pool of warm light each group of candles throws on the rug, the table
      and the lanterns wavers with them; the café's Edison pendants breathe slowly and, every so often, dip for a
      moment, like an old filament.

   4. AS ABOVE, SO BELOW: the polished floor mirrors the lights. Its gold pools (mapped by floor_glints.py) are
      scattered with small glints, each tied to the light straight above it: when that bulb twinkles, its pool on the
      floor brightens a beat later; the pools round the lanterns flicker with their candles. Under that, a slow ripple
      drifts across the floor, so the pools shimmer like light on polished stone. (Drawn on their own small sheet,
      over the floor only.)

   5. THE EVIL EYE'S RING (Nov 28): a string of fairy lights on the copper frame of the evil eye over the café's
      NEBULA sign: a perfect circle round the eye's centre, one bulb on each of the frame's 12 gold studs and one
      between each two. Drawn here (so it's sharp at any size), each bulb twinkling on its own timer like the rest,
      with a faint warm glow on the brick round the frame.

   SAFETY RULES BUILT IN
   - Nothing changes faster than 2.4 times a second (the accessibility limit for flashing is 3), and every
     change is a smooth fade, never a hard blink.
   - Visitors who've asked their device for less motion get the lights steady: the canopy shows, nothing moves.
   - Nothing is drawn while the room is scrolled away or the tab is hidden, and it redraws about 30 times a second,
     not 60, so phones stay cool.
   ============================================================ */
(function () {
  "use strict";
  const D = window.NRP_LIGHTS;                      // the bulb map: { W, H, top, bulbs, pendants, flames }
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- THE KNOBS ---------- */
  const K = {
    // seconds per twinkle; how bright at its peak; halo size (x the bulb); sharp: lower = each twinkle lasts longer, so more glow at once
    twinkle: { period: [1.6, 4.2], peak: 1, halo: 5.5, sharp: 3 },
    canopy: {
      ridgeX: 600, slope: .43,                     // the roof beams: they leave the ridge (x 600) at this slope
      beams: [-15, 60, 120, 175, 230, 265, 300, 331, 358, 384, 409, 432],   // where each beam meets the ridge (y)
      eave: y => 150 + .574 * y,                   // the left edge of the roof at height y (the right is mirrored)
      vanish: 820,                                 // the far point the hall shrinks toward (y): sets the size of far bulbs
      droop: .13,                                  // how far each swag droops, as a share of its length
      spacing: 8.5, size: 1.25                     // bulb spacing and size up close (pixels of the picture)
    },
    fps: 30
  };
  const rand = (a, b) => a + Math.random() * (b - a);
  const TAU = Math.PI * 2;

  /* ---------- two glow pictures, drawn once ---------- */
  function sprite(stops) {
    const c = document.createElement("canvas"); c.width = c.height = 64;
    const x = c.getContext("2d"), g = x.createRadialGradient(32, 32, 0, 32, 32, 32);
    stops.forEach(([p, col]) => g.addColorStop(p, col));
    x.fillStyle = g; x.fillRect(0, 0, 64, 64); return c;
  }
  const HALO = sprite([[0, "rgba(255,246,222,1)"], [.12, "rgba(255,226,170,.85)"], [.4, "rgba(255,190,110,.25)"], [1, "rgba(255,170,80,0)"]]);
  const BULB = sprite([[0, "rgba(255,250,232,1)"], [.2, "rgba(255,226,160,1)"], [.42, "rgba(255,186,92,.9)"], [.7, "rgba(255,160,60,.25)"], [1, "rgba(255,150,50,0)"]]);   // a warm gold bead with a bright heart: reads on the white sky too

  /* ---------- 1. the canopy's shape ---------- */
  const C = K.canopy, scale = y => Math.max(.3, (C.vanish - y) / C.vanish);   // 1 up close, smaller far away
  const canopyBulbs = [], wires = [];
  function swag(ax, ay, bx, by) {                   // one drooping run of lights from A to B
    const len = Math.hypot(bx - ax, by - ay), sag = len * C.droop;
    const cx = (ax + bx) / 2, cy = (ay + by) / 2 + sag * 2;           // the curve's pull point (droop = half of this)
    wires.push([ax, ay, cx, cy, bx, by]);
    let t = 0;
    while (t <= 1) {
      const x = (1 - t) * (1 - t) * ax + 2 * (1 - t) * t * cx + t * t * bx;
      const y = (1 - t) * (1 - t) * ay + 2 * (1 - t) * t * cy + t * t * by;
      const s = scale(y);
      canopyBulbs.push({ x, y, r: C.size * s + .45, ph: rand(0, TAU), w: TAU / rand(...K.twinkle.period) });
      t += (C.spacing * s) / len;
    }
  }
  const beams = C.beams.slice();
  for (let i = 0; i < 6; i++) beams.push((C.beams[i] + C.beams[i + 1]) / 2);   // the near beams are far apart: a swag between each
  beams.forEach(yr => {
    [-1, 1].forEach(side => {                        // left side, then right
      // where this beam meets the wall: solve y = yr + slope * |x - ridge| on the edge line
      const yE = (yr + C.slope * (C.ridgeX - 150)) / (1 + C.slope * .574);
      const xE = side < 0 ? C.eave(yE) : 2 * C.ridgeX - C.eave(yE);
      const at = f => [C.ridgeX + (xE - C.ridgeX) * f, yr + (yE - yr) * f];   // a point part-way from the ridge to the wall
      const [x1, y1] = at(1 / 3), [x2, y2] = at(2 / 3);                   // three swags per beam
      swag(C.ridgeX, yr, x1, y1); swag(x1, y1, x2, y2); swag(x2, y2, xE, yE);
    });
  });

  /* ---------- the sheets ---------- */
  const canopyCv = document.getElementById("canopy"), sparkCv = document.getElementById("sparkle"), floorCv = document.getElementById("floor");
  // R: the canopy's resting picture is drawn once at twice the bulb map's size (the full-size picture's sharpness)
  const R = 2;
  const cx = canopyCv.getContext("2d"), sx = sparkCv.getContext("2d"), fx = floorCv.getContext("2d");
  const FT = D.floorTop;                                  // the floor's sheet covers only the floor (from FT down)

  /* LIGHT ON THE PHONE: each sheet covers only the part of the room that's on the screen (on a phone held upright,
     just the middle 40%, not the whole width of the room) and is drawn at the screen's own sharpness (at most 1.5
     dots per screen point: soft glows look the same and cost far less), and lights off the screen aren't drawn at
     all. VIEW is that part of the room, in the bulb map's pixels; fit() works it out again whenever the room's size
     changes (turning the phone, resizing the window). */
  const art = sparkCv.parentNode, VIEW = { x0: 0, x1: D.W };
  function fit() {
    const w = art.clientWidth; if (!w) return;
    const s = w / D.W, r = art.getBoundingClientRect(), sc = r.width / w || 1;          // (sc: the walk-up's zoom, if any)
    const vx0 = Math.max(0, -r.left / sc), vx1 = Math.min(w, (innerWidth - r.left) / sc);
    const pad = 24 / s;                                                                      // a little to spare at the edges
    VIEW.x0 = Math.max(0, vx0 / s - pad); VIEW.x1 = Math.min(D.W, vx1 / s + pad);
    const left = VIEW.x0 / D.W * 100 + "%", width = (VIEW.x1 - VIEW.x0) / D.W * 100 + "%";
    // each sheet has a budget of pixels: as sharp as the screen (up to 1.5 dots a point) until it would pass it.
    // The canopy's little beads get the most; the soft twinkles and the floor's reflections need far less.
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5), cw = (VIEW.x1 - VIEW.x0) * s;
    const dens = (h, budget) => s * Math.min(dpr, Math.sqrt(budget / (cw * h * s)));
    const size = (cv, c, h, budget) => {
      const kk = dens(h, budget);
      cv.style.left = left; cv.style.width = width;
      cv.width = Math.ceil((VIEW.x1 - VIEW.x0) * kk); cv.height = Math.ceil(h * kk);
      c.setTransform(kk, 0, 0, kk, -VIEW.x0 * kk, 0);
    };
    size(canopyCv, cx, D.top, 2.2e6); size(sparkCv, sx, D.H, 2.6e6); size(floorCv, fx, D.H - FT, .6e6);
    // the canopy's stencil is the whole roof's: shift it so it still lines up over the narrower sheet
    // (phones held upright use the slice's own stencil, roof-canopy-phone.webp: x 719 to 1679 of the 2398 picture)
    const ph = matchMedia("(max-aspect-ratio: 9/10)").matches, mx = ph ? w * 719 / 2398 : 0, mw = ph ? w * 960 / 2398 : w;
    const m = `${mw}px ${D.top * s}px`, mp = `${mx - VIEW.x0 * s}px 0px`;
    canopyCv.style.webkitMaskSize = canopyCv.style.maskSize = m; canopyCv.style.webkitMaskPosition = canopyCv.style.maskPosition = mp;
  }
  const inView = x => x > VIEW.x0 - 30 && x < VIEW.x1 + 30;

  // the canopy at rest (wires and bulbs), drawn once and reused every frame
  const base = document.createElement("canvas"); base.width = D.W * R; base.height = D.top * R;
  const bx = base.getContext("2d"); bx.setTransform(R, 0, 0, R, 0, 0);
  bx.strokeStyle = "rgba(70,52,30,.35)";
  wires.forEach(([ax, ay, qx, qy, ex, ey]) => {
    bx.lineWidth = .9 * scale(ay); bx.beginPath(); bx.moveTo(ax, ay); bx.quadraticCurveTo(qx, qy, ex, ey); bx.stroke();
  });
  canopyBulbs.forEach(b => { const d = b.r * 4.2; bx.drawImage(BULB, b.x - d / 2, b.y - d / 2, d, d); });          // the bead
  bx.globalCompositeOperation = "lighter";
  canopyBulbs.forEach(b => { const d = b.r * 7; bx.globalAlpha = .35; bx.drawImage(HALO, b.x - d / 2, b.y - d / 2, d, d); });   // its glow
  bx.globalAlpha = 1;

  // 5. the evil eye's ring: a perfect circle of bulbs on the eye's copper frame (its middle, between the blue glass and
  //    the brick), one on each of the frame's 12 gold studs and one between each two, with a faint glow on the brick
  //    round it. The wire, the bulbs at rest and the glow are drawn once (eyeBase); then each bulb twinkles on its own timer
  const E = D.eyeRing, eyeBulbs = [];
  const eyeBase = document.createElement("canvas");
  if (E) {
    const pad = 11, side = (E.r + pad) * 2, c = side / 2;
    eyeBase.width = eyeBase.height = Math.ceil(side * R);
    const ex = eyeBase.getContext("2d"); ex.setTransform(R, 0, 0, R, 0, 0);
    const g = ex.createRadialGradient(c, c, E.r * .8, c, c, E.r + pad);              // the glow, just outside the frame
    g.addColorStop(0, "rgba(255,200,120,0)"); g.addColorStop(.45, "rgba(255,196,120,.14)"); g.addColorStop(1, "rgba(255,190,110,0)");
    ex.fillStyle = g; ex.fillRect(0, 0, side, side);
    ex.strokeStyle = "rgba(40,48,30,.7)"; ex.lineWidth = .5;                        // the wire, round the frame
    ex.beginPath(); ex.arc(c, c, E.r, 0, TAU); ex.stroke();
    for (let i = 0; i < E.n; i++) {
      const a = i / E.n * TAU - Math.PI / 2, x = c + Math.cos(a) * E.r, y = c + Math.sin(a) * E.r;   // from 12 o'clock, evenly round
      const d = 4.2; ex.drawImage(BULB, x - d / 2, y - d / 2, d, d);
      eyeBulbs.push({ x: E.x - c + x, y: E.y - c + y, r: .8, ph: rand(0, TAU), w: TAU / rand(...K.twinkle.period) });
    }
    E.side = side;
  }
  // every painted bulb gets its own timer
  const bulbs = D.bulbs.map(([x, y, r]) => ({ x, y, r, ph: rand(0, TAU), w: TAU / rand(...K.twinkle.period) }));
  const pendants = D.pendants.map(([x, y, r]) => ({ x, y, r, ph: rand(0, TAU), next: rand(3, 12), dip: 0 }));
  const glints = (D.floor || []).map(([x, y, s, kind, i]) => ({ x, y: y - FT, s, kind, i,
    ph: rand(0, TAU), f: rand(.5, 1.2) }));          // its own sparkle: once every one to two seconds
  const flames = D.flames.map(([x, y, r]) => ({ x, y, r, p1: rand(0, TAU), p2: rand(0, TAU), p3: rand(0, TAU), n: 0 }));

  // candle flicker: four wobbles at different speeds added together, so it never repeats in a pattern you can see.
  // The fastest is 2.4 a second, so it stays under the flashing limit; it's the mix that makes it look alive.
  const flick = (f, t) => .4 * Math.sin(TAU * 2.4 * t + f.p1) + .3 * Math.sin(TAU * 1.7 * t + f.p2)
                         + .2 * Math.sin(TAU * .9 * t + f.p3) + .1 * Math.sin(TAU * .37 * t + f.p1 * 2);
  // candles standing together share one pool of light
  const pools = [];
  flames.forEach(f => {
    let p = pools.find(q => Math.hypot(q.x - f.x, q.y - f.y) < 45);
    if (!p) { p = { x: f.x, y: f.y, members: [] }; pools.push(p); }
    p.members.push(f); p.x = p.members.reduce((s, m) => s + m.x, 0) / p.members.length; p.y = p.members.reduce((s, m) => s + m.y, 0) / p.members.length;
  });
  pools.forEach(p => { p.r = 1; p.size = 70 + 18 * Math.min(4, p.members.length); });
  const tw = (b, t) => { const s = Math.sin(b.w * t + b.ph); return s > 0 ? s ** K.twinkle.sharp : 0; };   // mostly 0, a soft peak now and then
  function glow(x, pic, b, a, size) { if (a <= .02) return; x.globalAlpha = Math.min(1, a); const d = size; x.drawImage(pic, b.x - d / 2, b.y - d / 2, d, d); }

  function draw(t) {
    // the canopy: at rest, plus its twinkles
    cx.globalCompositeOperation = "source-over"; cx.globalAlpha = 1;
    cx.clearRect(VIEW.x0, 0, VIEW.x1 - VIEW.x0, D.top);
    cx.drawImage(base, VIEW.x0 * R, 0, (VIEW.x1 - VIEW.x0) * R, D.top * R, VIEW.x0, 0, VIEW.x1 - VIEW.x0, D.top);   // only the part on screen
    if (!reduce) { cx.globalCompositeOperation = "lighter"; canopyBulbs.forEach(b => inView(b.x) && glow(cx, HALO, b, tw(b, t) * K.twinkle.peak, b.r * K.twinkle.halo * 2)); }
    // the painted bulbs, pendants and flames
    sx.globalCompositeOperation = "source-over"; sx.globalAlpha = 1; sx.clearRect(VIEW.x0, 0, VIEW.x1 - VIEW.x0, D.H);
    if (E) sx.drawImage(eyeBase, E.x - E.side / 2, E.y - E.side / 2, E.side, E.side);   // the ring, at rest
    if (reduce) return;
    sx.globalCompositeOperation = "lighter";
    bulbs.forEach(b => inView(b.x) && glow(sx, HALO, b, tw(b, t) * K.twinkle.peak, (b.r + 1) * K.twinkle.halo * 2));
    eyeBulbs.forEach(b => glow(sx, HALO, b, tw(b, t) * K.twinkle.peak, 6.5));
    pendants.forEach(p => {                            // slow breathing, and now and then a short dip
      if (t > p.next) { p.dip = t; p.next = t + rand(6, 16); }
      const since = t - p.dip, dip = since < .6 ? Math.sin(Math.PI * since / .6) : 0;     // a smooth 0.6 s dip
      glow(sx, HALO, p, (.32 + .1 * Math.sin(TAU * t / 4.5 + p.ph)) * (1 - .85 * dip), (p.r + 2) * 9);
    });
    flames.forEach(f => { f.n = flick(f, t); glow(sx, HALO, f, .55 + .4 * f.n, (f.r + 2) * (7 + 1.5 * f.n)); });   // the flame itself
    // AS ABOVE, SO BELOW: each glint = a whisper of light always there + the ripple + the echo of its light above
    fx.globalCompositeOperation = "source-over"; fx.globalAlpha = 1; fx.clearRect(VIEW.x0, 0, VIEW.x1 - VIEW.x0, D.H - FT);
    fx.globalCompositeOperation = "lighter";
    glints.forEach(g => {
      if (!inView(g.x)) return;
      const echo = g.kind === "b" ? tw(bulbs[g.i], t - .15) : g.kind === "f" ? (flames[g.i].n + 1) / 2 : 0;
      const ripple = .5 + .5 * Math.sin(TAU * .3 * t - g.y * .06 + g.x * .012);   // a slow wave across the floor
      const spark = .5 + .5 * Math.sin(TAU * g.f * t + g.ph);
      const a = g.s * (.05 + .22 * ripple * spark + .6 * echo);
      if (a <= .02) return;
      const k = 1 + .35 * echo; fx.globalAlpha = Math.min(1, a);
      fx.drawImage(HALO, g.x - 3.5 * k, g.y - 9 * k, 7 * k, 18 * k);        // tall and thin: light on a polished floor
    });
    pools.forEach(p => {                               // the warm light each group of candles throws on what's around it
      const n = p.members.reduce((s, f) => s + f.n, 0) / p.members.length;
      glow(sx, HALO, p, .16 + .13 * n, p.size);
    });
  }

  /* ---------- run only while it can be seen ---------- */
  let onScreen = true, running = false, last = 0, clock = rand(0, 100);
  const frame = now => {
    if (!onScreen || document.hidden || !window.NRP_MOTION) { running = false; return; }
    if (now - last >= 1000 / K.fps - 2) { clock += Math.min(.1, (now - last) / 1000); last = now; draw(clock); }
    requestAnimationFrame(frame);
  };
  const go = () => { if (running || !onScreen || document.hidden) return; running = true; last = performance.now(); requestAnimationFrame(frame); };
  fit(); new ResizeObserver(() => { fit(); draw(clock); }).observe(art);
  window.NRP_MOTION = true;
  window.NRP_lightsGo = () => { draw(clock); go(); };
  draw(clock);
  if (reduce) return;
  if ("IntersectionObserver" in window) new IntersectionObserver(([e]) => { onScreen = e.isIntersecting; go(); }).observe(sparkCv);
  document.addEventListener("visibilitychange", go);
  go();
})();

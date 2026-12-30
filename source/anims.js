// anims.js - sequences of the startup animation and their image layers.
// Each sequence is a list of simple steps. Preview (sample) and car file (Canim.compile) read the same list.
//   ["wait", ms] | ["fade", layer, opacity 0-100, ms] | ["size", layer, width, height, ms, "lin"?]
// Layers: 0 background (200x120), 1-5 full screen (800x480). All layers are anchored at the centre (400, 262) and
// grow around that point. Sideways movement comes from placing the subject off-centre within the layer.
(function (root) {
  "use strict";
  const W = 800, H = 480, CX = 400, CY = 262;
  const layer = (o, k) => ({ x: CX, y: CY, w: Math.round(W * (k || 1)), h: Math.round(H * (k || 1)), o: o || 0 });

  // ---------- Sequences ----------
  const classic = {
    init: [layer(100), { x: CX, y: CY, w: 896, h: 538, o: 0 }, layer(0), layer(0), layer(100), layer(0)],
    steps: [["wait", 1500], ["fade", 1, 22, 1300], ["size", 1, 800, 480, 3000], ["wait", 250], ["fade", 2, 30, 30], ["wait", 90], ["fade", 2, 0, 40],
      ["wait", 390], ["fade", 2, 22, 30], ["wait", 80], ["fade", 2, 0, 40], ["wait", 340], ["fade", 2, 35, 30], ["wait", 100], ["fade", 2, 0, 40],
      ["wait", 440], ["fade", 1, 100, 1100], ["wait", 1300], ["fade", 3, 100, 140], ["wait", 220], ["fade", 3, 0, 240],
      ["wait", 300], ["fade", 3, 90, 140], ["wait", 240], ["fade", 3, 0, 450], ["wait", 300], ["fade", 5, 100, 900]] };

  // two flashes, then end (l = light layer). The last step holds the image as in the original sequence.
  const flash = (l) => [["fade", l, 100, 140], ["wait", 220], ["fade", l, 0, 240], ["wait", 300], ["fade", l, 90, 140], ["wait", 240], ["fade", l, 0, 450]];

  // build steps from a timeline [ms, step]
  function timeline(ev) { const s = []; let t = 0; ev.map((e, i) => [e[0], i, e[1]]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).forEach(([ms, , st]) => { if (ms > t) { s.push(["wait", ms - t]); t = ms; } s.push(st); }); return s; }
  // Night drive: the camera drives ahead of the car. 1 = road, 2 = driving car with roof (drawn smaller, see RIDE), 3 = headlight glow, 4 = car in focus, 5 = light at the end.
  // The road repeats at the ratio ROAD. If the image shrinks by exactly this ratio and then jumps back, it looks like endless driving.
  const ROAD = 1.8, RIDE = 0.8;
  function driveSteps() {
    const ev = [[0, ["fade", 1, 100, 600]], [100, ["fade", 3, 100, 500]], [300, ["fade", 2, 100, 500]]], bw = Math.round(W * ROAD), bh = Math.round(H * ROAD);
    let t = 0; for (const d of [380, 380, 380, 390, 420, 500]) { ev.push([t, ["size", 1, bw, bh, 1]], [t + 5, ["size", 1, W, H, d - 5, "lin"]]); t += d; }
    ev.push([t, ["size", 1, bw, bh, 1]], [t + 5, ["size", 1, W, H, 1500]]);   // roll to a stop
    const key = [[0, 0.05], [700, 0.078], [1250, 0.135], [1700, 0.225], [2100, 0.36], [2450, 0.56]], sz = (l, k, ms, c) => ["size", l, Math.round(W * k / (l === 2 ? RIDE : 1)), Math.round(H * k / (l === 2 ? RIDE : 1)), ms].concat(c || []);
    key.slice(1).forEach(([ms, k], i) => { for (const l of [2, 3]) ev.push([key[i][0], sz(l, k, ms - key[i][0], "lin")]); });
    for (const l of [2, 3]) ev.push([2450, sz(l, 1, 1500)]);
    ev.push([2650, ["fade", 3, 0, 1000]], [3500, ["fade", 4, 100, 600]], [3600, ["fade", 1, 45, 800]], [4250, ["fade", 2, 0, 200]]);
    return timeline(ev).concat([["wait", 250]], flash(5));
  }
  const drive = { init: [layer(100), layer(0, ROAD), layer(0, 0.05 / RIDE), layer(0, 0.05), layer(0), layer(0)], steps: driveSteps() };

  // Rings show: 2 = outer rings, 3 = inner rings, 4 = gloss; then the camera pulls back from the emblem
  const RING_W = 520, RK = 119 / RING_W;   // the emblem in the grille is 119 px wide
  const rings = {
    init: [layer(100), layer(0, 1 / RK), layer(0, 3.2), layer(0, 3.2), layer(0), layer(0)],
    steps: [["wait", 300], ["fade", 2, 100, 350], ["size", 2, 800, 480, 900], ["wait", 380], ["fade", 3, 100, 350], ["size", 3, 800, 480, 900], ["wait", 700],
      ["fade", 4, 100, 160], ["wait", 240], ["size", 4, 1080, 648, 900], ["fade", 4, 0, 750], ["wait", 950],
      ["size", 2, Math.round(W * RK), Math.round(H * RK), 1700], ["size", 3, Math.round(W * RK), Math.round(H * RK), 1700],
      ["size", 1, 800, 480, 1700], ["fade", 1, 100, 700], ["wait", 1100], ["fade", 2, 0, 400], ["fade", 3, 0, 400], ["wait", 650]].concat(flash(5)) };

  // Out of the dark: 4 = headlights only, 2 = light from the left, 5 = light from the right, 1 = whole car
  const night = {
    init: [layer(100), layer(0), layer(0), layer(0), layer(0), layer(0)],
    steps: [["wait", 350], ["fade", 4, 55, 70], ["wait", 110], ["fade", 4, 10, 60], ["wait", 130], ["fade", 4, 100, 500], ["wait", 850],
      ["fade", 2, 100, 600], ["wait", 620], ["fade", 5, 100, 600], ["fade", 2, 0, 700], ["wait", 720], ["fade", 1, 100, 1100], ["wait", 250], ["fade", 5, 0, 850],
      ["wait", 900], ["fade", 4, 0, 200]].concat(flash(3)) };

  // Flag reveal: 2 and 4 = waving flag in two phases that blend into each other
  const wave = (n) => { const s = []; for (let i = 0; i < n; i++) s.push(["fade", 4, 100, 380], ["wait", 400], ["fade", 4, 0, 380], ["wait", 400]); return s; };
  const flag = { init: [layer(100), layer(0, 1.12), layer(0, 1.42), layer(0), layer(0, 1.42), layer(0)],
    steps: [["wait", 200], ["fade", 2, 100, 500], ["size", 2, 940, 564, 2400], ["size", 4, 940, 564, 2400], ["wait", 420]].concat(wave(2), [["fade", 5, 100, 260], ["wait", 260], ["fade", 2, 0, 500], ["fade", 1, 100, 300], ["size", 1, 800, 480, 1500], ["fade", 5, 0, 700], ["wait", 1300]], flash(3)) };

  // Neon outlines: 2 = inner lines, 4 = outer lines, 5 = glow; then the real car replaces the drawing
  const neon = { init: [layer(100), layer(0), layer(0), layer(0), layer(0), layer(0)],
    steps: [["wait", 300], ["fade", 2, 70, 40], ["wait", 70], ["fade", 2, 12, 50], ["wait", 120], ["fade", 2, 90, 40], ["wait", 80], ["fade", 2, 35, 60], ["wait", 160], ["fade", 2, 100, 260], ["wait", 420],
      ["fade", 4, 100, 620], ["wait", 600], ["fade", 5, 80, 260], ["wait", 330], ["fade", 5, 20, 420], ["wait", 480], ["fade", 5, 100, 220], ["wait", 220],
      ["fade", 1, 100, 900], ["wait", 420], ["fade", 5, 0, 900], ["fade", 2, 0, 900], ["fade", 4, 0, 900], ["wait", 950]].concat(flash(3)) };

  // Heartbeat: 2 and 4 = pressure waves, the car gets brighter with every beat
  const beat = (l, o, ms) => [["size", l, 48, 29, 1], ["fade", l, 100, 60], ["wait", 40], ["size", l, 2600, 1560, ms, "lin"], ["fade", 1, o, 140], ["wait", 160], ["fade", l, 0, ms - 260], ["fade", 1, Math.round(o * 0.35), 420]];
  const pulse = { init: [layer(100), layer(0), layer(0, 0.06), layer(0), layer(0, 0.06), layer(0)],
    steps: [["wait", 350]].concat(beat(2, 45, 820), [["wait", 330]], beat(4, 60, 820), [["wait", 820]], beat(2, 75, 820), [["wait", 330]], [["size", 4, 48, 29, 1], ["fade", 4, 100, 60], ["wait", 40], ["size", 4, 3200, 1920, 900, "lin"], ["fade", 5, 100, 120], ["fade", 1, 100, 160], ["wait", 180], ["fade", 5, 0, 800], ["fade", 4, 0, 600], ["wait", 950]], flash(3)) };

  // Out of the fog: 2 = fog at the back, 4 = fog at the front, 5 = light beams
  const fog = { init: [layer(100), layer(0), layer(0, 1), layer(0), layer(0, 1.15), layer(0)],
    steps: [["wait", 150], ["fade", 2, 100, 900], ["size", 2, 1180, 708, 5600, "lin"], ["wait", 350], ["fade", 4, 90, 900], ["size", 4, 1500, 900, 5000, "lin"], ["wait", 650], ["fade", 5, 45, 90], ["wait", 120], ["fade", 5, 10, 90], ["wait", 160],
      ["fade", 5, 100, 700], ["wait", 800], ["fade", 1, 100, 1500], ["wait", 700], ["fade", 2, 0, 1400], ["wait", 300], ["fade", 4, 0, 1300], ["fade", 5, 0, 1200], ["wait", 1300]].concat(flash(3)) };

  // Light tunnel: 2 and 4 = light trails from the centre, the car shoots forward
  const warp = { init: [layer(100), layer(0, 0.06), layer(0, 0.5), layer(0), layer(0, 0.5), layer(0)],
    steps: [["wait", 150], ["fade", 2, 100, 350], ["size", 2, 2400, 1440, 1500, "lin"], ["wait", 600], ["fade", 4, 100, 300], ["size", 4, 2800, 1680, 1400, "lin"], ["wait", 550], ["fade", 2, 0, 300], ["wait", 320], ["size", 2, 400, 240, 1], ["wait", 30],
      ["fade", 2, 100, 220], ["size", 2, 3000, 1800, 1150, "lin"], ["fade", 1, 100, 260], ["size", 1, 800, 480, 1250], ["wait", 300], ["fade", 4, 0, 300], ["fade", 5, 90, 160], ["wait", 200], ["fade", 5, 0, 600], ["fade", 2, 0, 600], ["wait", 1000]].concat(flash(3)) };

  // Welcome: 2 = text, 4 = line of light, 5 = glow behind the text
  const welcome = { init: [layer(100), layer(0, 1.06), layer(0, 0.92), layer(0), { x: CX, y: CY, w: 24, h: 480, o: 0 }, layer(0, 0.6)],
    steps: [["wait", 250], ["fade", 4, 100, 200], ["size", 4, 800, 480, 900], ["wait", 480], ["fade", 5, 80, 800], ["size", 5, 800, 480, 2400], ["fade", 2, 100, 700], ["size", 2, 800, 480, 2600], ["wait", 2100],
      ["fade", 2, 0, 500], ["fade", 5, 0, 600], ["fade", 4, 0, 400], ["wait", 380], ["fade", 1, 100, 1100], ["size", 1, 800, 480, 1800], ["wait", 1500]].concat(flash(3)) };

  const SEQ = { classic, flag, neon, pulse, fog, warp, welcome, drive, rings, night };

  // ---------- Preview: state of all layers at time ms ----------
  const lin = (u) => u, out = (u) => 3 * 0.9 * u * (1 - u) * (1 - u) + 3 * 0.99 * u * u * (1 - u) + u * u * u;   // curve from the tested file (0, .9, .99, 1)
  function duration(seq) { let t = 0, end = 0; for (const s of seq.steps) { if (s[0] === "wait") t += s[1]; else end = Math.max(end, t + (s[0] === "fade" ? s[3] : s[4])); } return Math.max(t, end); }
  function sample(seq, ms) {
    const st = seq.init.map((l) => Object.assign({}, l)); let t = 0;
    for (const s of seq.steps) {
      if (s[0] === "wait") { t += s[1]; if (t > ms) break; continue; }
      const L = st[s[1]], d = s[0] === "fade" ? s[3] : s[4], next = nextStart(seq, s, t), u = Math.min(1, Math.max(0, (Math.min(ms, next) - t) / d));
      if (s[0] === "fade") L.o += (s[2] - L.o) * u;
      else { const e = (s[5] === "lin" ? lin : out)(u); L.w += (s[2] - L.w) * e; L.h += (s[3] - L.h) * e; }
    }
    return st;
  }
  // a new movement of the same layer replaces the old one
  function nextStart(seq, step, t0) {
    let t = t0, seen = false;
    for (const s of seq.steps) {
      if (s === step) { seen = true; continue; }
      if (!seen) continue;
      if (s[0] === "wait") t += s[1]; else if (s[0] === step[0] && s[1] === step[1]) return t;
    }
    return Infinity;
  }
  function draw(g, layers, seq, ms) {
    g.globalAlpha = 1; g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
    sample(seq, ms).forEach((s, i) => { if (s.o <= 0 || !layers[i]) return; g.globalAlpha = Math.min(1, s.o / 100); g.drawImage(layers[i].hd || layers[i], s.x - s.w / 2, s.y - s.h / 2, s.w, s.h); });
    g.globalAlpha = 1;
  }

  // ---------- Drawing helpers ----------
  function cv(w, h, fn) { const c = document.createElement("canvas"); c.width = w || W; c.height = h || H; const g = c.getContext("2d", { willReadFrequently: true }); if (fn) fn(g, c); return c; }
  const empty = () => cv();
  const black = () => cv(200, 120, (g) => { g.fillStyle = "#000"; g.fillRect(0, 0, 200, 120); });
  function glow(g, x, y, r, rgb, a, sy) {
    g.save(); g.translate(x, y); g.scale(1, sy || 1); const q = g.createRadialGradient(0, 0, 0, 0, 0, r);
    q.addColorStop(0, `rgba(${rgb},${a})`); q.addColorStop(0.25, `rgba(${rgb},${a * 0.45})`); q.addColorStop(0.6, `rgba(${rgb},${a * 0.1})`); q.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = q; g.fillRect(-r, -r, 2 * r, 2 * r); g.restore();
  }
  // Blurring and scaling in our own code. Depending on the browser, drawImage gives hard blocks when scaling.
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16 - 0.5);   // fine dither against colour banding
  function pre(src, x, y, w, h) {   // pixels with opacity applied
    const s = src.getContext("2d").getImageData(x, y, w, h).data, a = new Float32Array(w * h * 4);
    for (let i = 0; i < s.length; i += 4) { const v = s[i + 3]; if (!v) continue; const k = v / 255; a[i] = s[i] * k; a[i + 1] = s[i + 1] * k; a[i + 2] = s[i + 2] * k; a[i + 3] = v; }
    return a;
  }
  function canvasOf(a, w, h, k) {
    return cv(w, h, (g) => { const d = g.createImageData(w, h), o = d.data;
      for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const v = a[i + 3]; if (v * k < 0.05) continue; const q = 255 / v; o[i] = a[i] * q; o[i + 1] = a[i + 1] * q; o[i + 2] = a[i + 2] * q; o[i + 3] = v >= 254.9 && k === 1 ? 255 : v * k + BAYER[(y & 3) * 4 + (x & 3)]; }
      g.putImageData(d, 0, 0); });
  }
  function box(a, b, w, h, r) {   // average rows and store them rotated; after two calls the image is upright again
    const k = 1 / (2 * r + 1), m = h * 4;
    for (let y = 0; y < h; y++) for (let c = 0; c < 4; c++) {
      const p = y * w * 4 + c; let s = 0, o = y * 4 + c;
      for (let x = 0; x <= r && x < w; x++) s += a[p + x * 4];
      for (let x = 0; x < w; x++, o += m) { b[o] = s * k; if (x + r + 1 < w) s += a[p + (x + r + 1) * 4]; if (x >= r) s -= a[p + (x - r) * 4]; }
    }
  }
  function blurred(g, src, r, alpha) {   // three box filters per direction give a smooth, round glow
    const w0 = src.width, h0 = src.height, s = src.getContext("2d").getImageData(0, 0, w0, h0).data, n = Math.max(1, Math.round(r * 0.58 - 0.5)), m = 3 * n + 1;
    let x0 = w0, y0 = h0, x1 = -1, y1 = -1;
    for (let y = 0, i = 3; y < h0; y++) for (let x = 0; x < w0; x++, i += 4) if (s[i]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; }
    if (x1 < 0) return; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); const w = Math.min(w0, x1 + m + 1) - x0, h = Math.min(h0, y1 + m + 1) - y0, a = pre(src, x0, y0, w, h), b = new Float32Array(a.length);
    for (let k = 0; k < 3; k++) { box(a, b, w, h, n); box(b, a, h, w, n); }
    g.drawImage(canvasOf(a, w, h, alpha), x0, y0);
  }
  function avg(s, w, h, n) {   // average rows of length w down to n values, stored rotated
    const o = new Float32Array(n * h * 4), q = w / n;
    for (let x = 0; x < n; x++) { const a = x * q, b = a + q; for (let i = Math.floor(a); i < b && i < w; i++) { const k = (Math.min(b, i + 1) - Math.max(a, i)) / q; for (let y = 0; y < h; y++) { const p = (y * w + i) * 4, t = (x * h + y) * 4; o[t] += s[p] * k; o[t + 1] += s[p + 1] * k; o[t + 2] += s[p + 2] * k; o[t + 3] += s[p + 3] * k; } } }
    return o;
  }
  function shrink(src, w, h) {   // scale down by area averaging; if a larger size is requested, return the image unchanged
    const sw = src.naturalWidth || src.width || 300, sh = src.naturalHeight || src.height || 150, f = Math.min(1, 2000 / Math.max(sw, sh)), a = Math.max(1, Math.round(sw * f)), b = Math.max(1, Math.round(sh * f)); w = Math.max(1, Math.round(w)); h = Math.max(1, Math.round(h));
    const c = src.getContext ? src : cv(a, b, (g) => { g.imageSmoothingQuality = "high"; g.drawImage(src, 0, 0, a, b); }), cw = c.width, ch = c.height; if (w >= cw || h >= ch) return c;
    return canvasOf(avg(avg(pre(c, 0, 0, cw, ch), cw, ch, w), ch, w, h), w, h, 1);
  }
  function enlarge(src, w, h) {   // scale up smoothly
    const sw = src.width, sh = src.height, s = pre(src, 0, 0, sw, sh), o = new Float32Array(w * h * 4);
    for (let y = 0, i = 0; y < h; y++) {
      const v = Math.min(sh - 1, Math.max(0, (y + 0.5) * sh / h - 0.5)), y0 = v | 0, y1 = Math.min(sh - 1, y0 + 1), fy = v - y0;
      for (let x = 0; x < w; x++, i += 4) { const u = Math.min(sw - 1, Math.max(0, (x + 0.5) * sw / w - 0.5)), x0 = u | 0, x1 = Math.min(sw - 1, x0 + 1), fx = u - x0, a = (y0 * sw + x0) * 4, b = (y0 * sw + x1) * 4, c = (y1 * sw + x0) * 4, d = (y1 * sw + x1) * 4; for (let k = 0; k < 4; k++) o[i + k] = (s[a + k] * (1 - fx) + s[b + k] * fx) * (1 - fy) + (s[c + k] * (1 - fx) + s[d + k] * fx) * fy; }
    }
    return canvasOf(o, w, h, 1);
  }
  const poly = (g, pts) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); };
  const mirror = (pts) => pts.map(([x, y]) => [W - 1 - x, y]);

  // outline of the car (left half) for cutting it out
  const SIL = {
    a6: [[175, 0], [150, 46], [134, 90], [125, 68], [110, 45], [72, 47], [60, 62], [62, 80], [90, 90], [126, 92], [106, 118], [66, 160], [50, 196], [46, 250], [44, 330], [50, 440], [64, 454], [140, 454], [152, 412], [400, 408]],
    a7: [[163.6, -1], [140, 50], [123, 87], [119.4, 97], [117.4, 93], [113.7, 79], [108, 61], [102, 51.8], [99.2, 50.4], [81.2, 49.8], [66.8, 51.6], [55.7, 56.4], [48.6, 63.4], [44.9, 73.4], [47.5, 84.4], [54.8, 94], [67.2, 98.2], [87.7, 99.4], [96, 101.2], [99.8, 110], [94.2, 112.4], [83.2, 122.3], [73, 134.9], [63, 148.7], [53.8, 160.1], [49.4, 170.8], [47.5, 189], [46.6, 225], [46, 330], [50, 440], [64, 454], [140, 454], [152, 414], [400, 410.6]] };
  function fadeEdges(g) {   // fade the layer softly at top and bottom so that no edge is visible
    const q = g.createLinearGradient(0, 0, 0, H); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(0.2, "#000"); q.addColorStop(0.9, "#000"); q.addColorStop(1, "rgba(0,0,0,0)");
    g.globalCompositeOperation = "destination-in"; g.fillStyle = q; g.fillRect(0, 0, W, H); g.globalCompositeOperation = "source-over";
  }

  // ---------- Night drive ----------
  const ROOF = 64;   // number of rows by which the roof image extends above the car image
  const VX = 400, VY = 240, GROUND = 215;   // vanishing point and height of the road below it (at size 1, this is where the car ends up)
  function nightBg() {
    return cv(200, 120, (g) => {
      g.fillStyle = "#000"; g.fillRect(0, 0, 200, 120); const r = rnd(9);
      const s = g.createLinearGradient(0, 20, 0, 60); s.addColorStop(0, "#000"); s.addColorStop(1, "#0a1322"); g.fillStyle = s; g.fillRect(0, 20, 200, 40);
      const f = g.createLinearGradient(0, 60, 0, 120); f.addColorStop(0, "#10161f"); f.addColorStop(0.4, "#090c11"); f.addColorStop(1, "#040506"); g.fillStyle = f; g.fillRect(0, 60, 200, 60);
      glow(g, 100, 60, 110, "255,170,95", 0.34, 0.14); glow(g, 100, 60, 150, "110,150,220", 0.3, 0.2);
      for (let i = 0; i < 46; i++) { const x = r() * 200, c = r() < 0.6 ? "255,190,120" : "200,220,255"; g.fillStyle = `rgba(${c},${0.12 + r() * 0.4})`; g.fillRect(x, 57.6 + r() * 2.2, 0.8, 0.8); }   // city lights on the horizon
    });
  }
  const steps = (fn) => { for (let k = -9; k <= 3; k++) fn(Math.pow(ROAD, k)); };
  function roadLines() {   // lane markings, edge line, marker posts; all staggered at the ratio ROAD
    return cv(W, H, (g) => {
      const quad = (x, t0, t1, w, c, a) => { const q = g.createLinearGradient(VX, VY + GROUND * t0, VX, VY + GROUND * t1); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.18, `rgba(${c},${a})`); q.addColorStop(0.82, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); g.fillStyle = q; poly(g, [[VX + (x - w) * t0, VY + GROUND * t0], [VX + (x + w) * t0, VY + GROUND * t0], [VX + (x + w) * t1, VY + GROUND * t1], [VX + (x - w) * t1, VY + GROUND * t1]]); g.fill(); };
      steps((t) => { quad(-520, t, t * 1.24, 11, "225,232,242", 0.8); quad(-1500, t * 1.1, t * 1.34, 11, "225,232,242", 0.45); });
      for (const x of [520, -2450]) { const q = g.createLinearGradient(VX, VY, VX + x * 0.6, VY + GROUND * 0.6); q.addColorStop(0, "rgba(225,232,242,.1)"); q.addColorStop(0.3, "rgba(225,232,242,.5)"); q.addColorStop(1, "rgba(225,232,242,.62)"); g.fillStyle = q; poly(g, [[VX, VY], [VX + (x - 9) * 1.2, VY + GROUND * 1.2], [VX + (x + 9) * 1.2, VY + GROUND * 1.2]]); g.fill(); }
      steps((t) => { const x = VX + 700 * t, y = VY + GROUND * t, w = 9 * t, h = 92 * t; g.fillStyle = "rgba(178,186,198,.5)"; g.fillRect(x - w / 2, y - h, w, h); g.fillStyle = "#fff"; g.fillRect(x - w / 2, y - h * 0.82, w, h * 0.2); glow(g, x, y - h * 0.72, 40 * t, "255,244,220", 0.8); });
    });
  }
  function roadLights() {   // street lamps above, light trails of the traffic at the sides
    return cv(W, H, (g) => {
      steps((t) => { for (const m of [-1, 1]) { const x = VX + m * 760 * t, y = VY - 470 * t, y1 = VY + GROUND * t; g.fillStyle = "rgba(120,130,145,.22)"; g.fillRect(x - 3 * t, y, 6 * t, y1 - y); glow(g, x - m * 60 * t, y, 210 * t, "255,186,110", 0.55, 0.7); glow(g, x - m * 60 * t, y, 60 * t, "255,232,200", 1, 0.55); glow(g, x - m * 60 * t, y1, 320 * t, "255,176,100", 0.2, 0.12); } });
      const r = rnd(21), trail = (dx, dy, c, w, a) => steps((t0) => { const t = t0 * (1 + r() * 0.4), u = t * 1.42, q = g.createLinearGradient(VX + dx * t, VY + dy * t, VX + dx * u, VY + dy * u); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.5, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); const n = Math.hypot(dx, dy), nx = -dy / n * w, ny = dx / n * w; g.fillStyle = q; poly(g, [[VX + dx * t + nx * t, VY + dy * t + ny * t], [VX + dx * u + nx * u, VY + dy * u + ny * u], [VX + dx * u - nx * u, VY + dy * u - ny * u], [VX + dx * t - nx * t, VY + dy * t - ny * t]]); g.fill(); });
      for (let i = 0; i < 4; i++) { trail(-1050 - i * 150, 96 + i * 13, "255,52,36", 5, 0.75); trail(-1900 - i * 130, 84 + i * 16, "236,242,255", 7, 0.6); }
      const e = g.createLinearGradient(0, 0, 0, H); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(0.12, "#000"); e.addColorStop(1, "#000"); g.globalCompositeOperation = "destination-in"; g.fillStyle = e; g.fillRect(0, 0, W, H);
    });
  }
  function riding(ctx) {   // driving car: cut out, with roof, in night light
    const L = SIL[ctx.model], car = ctx.carFull(), roof = ctx.roof(), up = ROOF, k = RIDE;
    const cut = cv(W, H, (m) => { poly(m, L.concat(mirror(L).reverse())); m.fill(); m.globalCompositeOperation = "source-in"; m.drawImage(car, 0, 0); });
    const tall = cv(W, H + up, (m) => { m.drawImage(cut, 0, up); m.drawImage(roof, 0, 0); m.globalCompositeOperation = "source-atop"; m.fillStyle = "rgba(3,7,16,.3)"; m.fillRect(0, 0, W, H + up); });   // the roof overlaps the car image by two rows
    return cv(W, H, (g) => { g.save(); g.translate(400 - 400 * k, 240 - 240 * k); g.scale(k, k); glow(g, 400, 452, 390, "0,0,0", 1, 0.07); g.restore(); const s = shrink(tall, W * k, (H + up) * k); g.drawImage(s, Math.round(400 - 400 * k), Math.round(240 - (240 + up) * k)); });
  }
  function headBloom(ctx) {   // wide halos of both headlights and their glow on the wet road
    const c = ctx.xenon ? "200,222,255" : "236,243,255", H2 = [ctx.source, mirror([ctx.source])[0]];
    return cv(W, H, (g) => {
      H2.forEach(([x, y]) => { glow(g, x, y, 330, c, 0.95, 0.72); glow(g, x, y, 300, c, 0.8, 0.72); glow(g, x, y, 130, "255,255,255", 1, 0.75); glow(g, x, y, 120, "255,255,255", 1, 0.7); glow(g, x, VY + GROUND + 14, 260, c, 0.75, 0.1); const q = g.createLinearGradient(0, VY + GROUND - 30, 0, H); q.addColorStop(0, `rgba(${c},.0)`); q.addColorStop(0.4, `rgba(${c},.34)`); q.addColorStop(1, `rgba(${c},.0)`); g.fillStyle = q; g.fillRect(x - 46, VY + GROUND - 30, 92, 60); });
      glow(g, VX, H2[0][1], 400, c, 0.8, 0.022);
      const m = cv(W, H, (q) => { const a = q.createRadialGradient(0, 0, 0.55, 0, 0, 1); a.addColorStop(0, "#000"); a.addColorStop(1, "rgba(0,0,0,0)"); q.translate(400, 240); q.scale(400, 240); q.fillStyle = a; q.fillRect(-1, -1, 2, 2); }); g.globalCompositeOperation = "destination-in"; g.drawImage(m, 0, 0);
    });
  }

  // ---------- Rings ----------
  const RR = RING_W * 20.5 / 119, RD = (RING_W - 2 * RR) / 3, RT = RR * 0.17;   // outer radius, spacing, thickness
  const RX = [-1.5, -0.5, 0.5, 1.5].map((n) => 400 + n * RD);
  function chromeRing(g, x, y, dark) {   // dark: gloss black, only the edges catch the light
    const band = (r0, r1, stops, rot) => {
      const q = g.createConicGradient(rot, x, y); stops.forEach(([p, c]) => { const v = dark ? Math.round(12 + 34 * (c / 255) ** 2 + 96 * (c / 255) ** 8) : c; q.addColorStop(p, `rgb(${v},${Math.min(255, v + 3)},${Math.min(255, v + 8)})`); });
      g.fillStyle = q; g.beginPath(); g.arc(x, y, r1, 0, 2 * Math.PI); g.closePath(); g.moveTo(x + r0, y); g.arc(x, y, r0, 0, 2 * Math.PI); g.closePath(); g.fill("evenodd");
    };
    const R = RR, T = RT, up = -Math.PI / 2;
    band(R - T, R, [[0, 150], [0.1, 96], [0.22, 44], [0.36, 70], [0.5, 34], [0.64, 70], [0.78, 44], [0.9, 96], [1, 150]], up);                       // body
    band(R - T * 0.92, R - T * 0.1, [[0, 252], [0.08, 224], [0.17, 128], [0.25, 88], [0.31, 176], [0.42, 92], [0.5, 156], [0.58, 92], [0.69, 176], [0.75, 88], [0.83, 128], [0.92, 224], [1, 252]], up);
    band(R - T * 0.68, R - T * 0.36, [[0, 255], [0.13, 250], [0.22, 186], [0.27, 140], [0.33, 232], [0.44, 170], [0.5, 226], [0.56, 170], [0.67, 232], [0.73, 140], [0.78, 186], [0.87, 250], [1, 255]], up);  // ridge
    g.lineWidth = 1; g.strokeStyle = `rgba(255,255,255,${dark ? 0.42 : 0.55})`; g.beginPath(); g.arc(x, y, R - 1, up - 1.1, up + 1.1); g.stroke();
    g.beginPath(); g.arc(x, y, R - T + 1, Math.PI / 2 - 1, Math.PI / 2 + 1); g.stroke();
  }
  function ringPair(idx, dark) {
    return cv(W, H, (g) => {
      const body = cv(W, H, (b) => idx.forEach((i) => chromeRing(b, RX[i], 240, dark)));
      blurred(g, body, 16, 0.4); g.drawImage(body, 0, 0);
    });
  }
  function ringShine() {
    const all = cv(W, H, (b) => { b.strokeStyle = "#dcebff"; b.lineWidth = RT * 0.5; RX.forEach((x) => { b.beginPath(); b.arc(x, 240, RR - RT / 2, 0, 7); b.stroke(); }); });
    return cv(W, H, (g) => {
      for (const [r, a] of [[32, 0.9], [16, 0.8], [4, 0.7]]) blurred(g, all, r, a);
      glow(g, 400, 240, 395, "150,195,255", 0.5, 0.5); glow(g, 400, 240 - RR + RT / 2, 390, "225,238,255", 0.95, 0.03);
      [-1, 0, 1].forEach((n) => { const x = 400 + n * RD, y = 240 - Math.sqrt((RR - RT / 2) ** 2 - (RD / 2) ** 2); glow(g, x, y, 60, "255,255,255", 0.9); });
    });
  }
  // put the car's emblem exactly in the centre (A7: the emblem sits lower, so the car is slightly smaller)
  function centered(ctx, src, bg) {
    const dy = ctx.ringY - 240, k = Math.abs(dy) < 4 ? 1 : 0.9;
    return cv(W, H, (g) => { if (bg) { g.fillStyle = "#000"; g.fillRect(0, 0, W, H); } g.imageSmoothingQuality = "high"; g.drawImage(src, 400 - 400 * k, 240 - ctx.ringY * k, W * k, H * k); });
  }

  // ---------- Out of the dark ----------
  function headsOnly(ctx) {   // light signature only; the headlight glass around it glows faintly
    return cv(W, H, (g) => {
      const sig = ctx.signature(); for (const [r, a] of [[60, 1], [44, 1], [22, 0.95], [9, 0.8]]) blurred(g, sig, r, a);
      g.globalAlpha = 0.55; g.drawImage(ctx.lamp(), 0, 0); g.globalAlpha = 1; g.drawImage(sig, 0, 0);
    });
  }
  function sideLit(ctx, right) {   // side light: gloss edges of the car, tinted cool, lit from one side
    return cv(W, H, (g) => {
      const s = ctx.car.getContext("2d").getImageData(0, 0, W, H).data, d = g.createImageData(W, H), o = d.data, lum = (i) => 0.3 * s[i] + 0.59 * s[i + 1] + 0.11 * s[i + 2];
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4, u = right ? x / W : 1 - x / W, f = Math.max(0, Math.min(1, (u - 0.18) / 0.72)), v = lum(i) / 255, e = Math.pow(v, 1.5) * 1.9 * f * f * (3 - 2 * f);
        for (let k = 0; k < 3; k++) o[i + k] = Math.min(255, (s[i + k] * 0.45 + 255 * v * [0.42, 0.55, 0.74][k]) * 1.25);
        o[i + 3] = 255 * Math.min(1, e);
      }
      g.putImageData(d, 0, 0);
    });
  }

  // ---------- Further layers ----------
  const rnd = (seed) => () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  function cloth(src, phase) {   // waving cloth: shift columns, fold light on top
    return cv(W, H, (g) => {
      g.fillStyle = "#000"; g.fillRect(0, 0, W, H);
      // The shape stays almost the same in both phases, otherwise emblems look doubled when blending. The waving comes from the moving fold light.
      const k = (x) => 0.35 + 0.65 * x / W, off = (x) => (Math.sin(x / 92 + 0.7) * 13 + Math.sin(x / 41 + 1.6) * 3 + Math.sin(x / 92 + phase) * 1.6) * k(x), fold = (x) => (Math.sin(x / 92 + phase) * 15 + Math.sin(x / 41 + phase * 1.7 + 1) * 5) * k(x);
      for (let x = 0; x < W; x += 2) g.drawImage(src, x, 0, 2, H, x, off(x) - 24, 2, H + 48);
      for (let x = 0; x < W; x += 2) { const d = fold(x + 5) - fold(x - 5), a = Math.max(-0.5, Math.min(0.42, d * 0.115)); g.fillStyle = a > 0 ? `rgba(255,255,255,${a * 0.62})` : `rgba(0,0,0,${-a})`; g.fillRect(x, 0, 2, H); }
      const v = g.createRadialGradient(400, 240, 180, 400, 240, 520); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.72)"); g.fillStyle = v; g.fillRect(0, 0, W, H);
    });
  }
  function contours(src, rgb, model) {   // edge image of the car as glowing lines
    const zart = model === "a7" ? 66 : 40;
    const soft = cv(W, H, (q) => { q.drawImage(src, 0, 0); q.globalAlpha = 0.5; q.drawImage(src, 0.7, 0); q.drawImage(src, 0, 0.7); });
    const p = soft.getContext("2d").getImageData(0, 0, W, H).data, L = new Float32Array(W * H);
    for (let i = 0, k = 0; k < W * H; k++, i += 4) L[k] = Math.sqrt(0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) * 16;   // square root: dark edges count too
    return cv(W, H, (g) => {
      const d = g.createImageData(W, H), o = d.data;
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
        const k = y * W + x, gx = L[k + 1] - L[k - 1] + 0.5 * (L[k - W + 1] - L[k - W - 1] + L[k + W + 1] - L[k + W - 1]), gy = L[k + W] - L[k - W] + 0.5 * (L[k + W - 1] - L[k - W - 1] + L[k + W + 1] - L[k - W + 1]);
        const ux = Math.abs(x - 399.5), grill = y > 206 && y < 380 && ux < 166 - Math.abs(y - 246) * 0.16, luft = grill ? 0 : Math.max(0, Math.min(1, (ux - 164) / 16, (338 - ux) / 12, (y - 334) / 10, (410 - y) / 10));   // only hint at the mesh in the grille and air intakes
        let a = (Math.hypot(gx, gy) - (grill ? zart : 17 + 17 * luft)) / (grill ? 110 : 60 + 50 * luft); a = Math.max(0, Math.min(1, a)); a *= a * (3 - 2 * a); if (grill) a *= y > 214 && y < 264 && ux < 64 ? 0.9 : 0.42; a *= 1 - 0.4 * luft; if (y > 420) a *= Math.max(0, 1 - (y - 420) / 30);
        const i = k * 4, w = a * a * 0.5; o[i] = rgb[0] + (255 - rgb[0]) * w; o[i + 1] = rgb[1] + (255 - rgb[1]) * w; o[i + 2] = rgb[2] + (255 - rgb[2]) * w; o[i + 3] = 255 * a;
      }
      g.putImageData(d, 0, 0);
    });
  }
  function radialMask(src, r0, r1, invert) { return cv(W, H, (g) => { g.drawImage(src, 0, 0); g.globalCompositeOperation = "destination-in"; g.translate(400, 260); g.scale(1, 0.62); const q = g.createRadialGradient(0, 0, r0, 0, 0, r1); q.addColorStop(0, invert ? "rgba(0,0,0,0)" : "#000"); q.addColorStop(1, invert ? "#000" : "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(-900, -900, 1800, 1800); }); }
  function floating(ctx) {
    return cv(W, H, (g) => {
      const L = SIL[ctx.model], m = cv(W, H, (q) => { poly(q, L.concat(mirror(L).reverse())); q.fill(); const f = q.createRadialGradient(0, 0, 0, 0, 0, 1); f.addColorStop(0, "rgba(0,0,0,.95)"); f.addColorStop(0.7, "rgba(0,0,0,.5)"); f.addColorStop(1, "rgba(0,0,0,0)"); q.translate(400, 432); q.scale(400, 46); q.fillStyle = f; q.fillRect(-1, -1, 2, 2); });
      blurred(g, m, 4, 1); g.globalCompositeOperation = "source-in"; g.drawImage(ctx.car, 0, 0); const e = g.createLinearGradient(0, 0, 0, 40); e.addColorStop(0, "rgba(0,0,0,0)"); e.addColorStop(1, "#000"); g.globalCompositeOperation = "destination-in"; g.fillStyle = e; g.fillRect(0, 0, W, H);
    });
  }
  const over = (...cs) => cv(W, H, (g) => cs.forEach((c) => g.drawImage(c, 0, 0)));
  function halo(src) { return cv(W, H, (g) => { for (const [r, a] of [[32, 0.55], [8, 0.6]]) blurred(g, src, r, a); }); }
  function shock(rgb, hot) {   // pressure wave: bright ring with a soft trail
    return cv(W, H, (g) => {
      g.translate(400, 240); g.scale(1, 0.6); const c = rgb.join(), q = g.createRadialGradient(0, 0, 0, 0, 0, 392);
      q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.5, `rgba(${c},.04)`); q.addColorStop(0.82, `rgba(${c},.42)`); q.addColorStop(0.91, `rgba(${hot},1)`); q.addColorStop(0.945, `rgba(${c},.5)`); q.addColorStop(1, `rgba(${c},0)`);
      g.fillStyle = q; g.beginPath(); g.arc(0, 0, 392, 0, 7); g.fill();
    });
  }
  function mist(seed, y0, dens) {   // wisps of fog made of many soft spots
    const r = rnd(seed), small = cv(400, 240, (g) => { g.scale(2, 2); for (let i = 0; i < 120; i++) { const x = r() * 240 - 20, y = y0 + (r() - 0.45) * 84 * (0.4 + r()), s = 7 + Math.pow(r(), 1.8) * 34, v = 165 + r() * 60; const q = g.createRadialGradient(x, y, 0, x, y, s); q.addColorStop(0, `rgba(${v},${v + 6},${v + 14},${dens * (0.3 + r() * 0.7)})`); q.addColorStop(1, `rgba(${v},${v + 6},${v + 14},0)`); g.fillStyle = q; g.fillRect(x - s, y - s, 2 * s, 2 * s); } });
    return cv(W, H, (g) => { g.drawImage(enlarge(small, W, H), 0, 0); fadeEdges(g); g.globalCompositeOperation = "destination-in"; const q = g.createLinearGradient(0, 0, W, 0); q.addColorStop(0, "rgba(0,0,0,0)"); q.addColorStop(0.12, "#000"); q.addColorStop(0.88, "#000"); q.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = q; g.fillRect(0, 0, W, H); });
  }
  function beams(ctx) {   // light beams of the headlights in the fog
    const c = ctx.xenon ? "205,226,255" : "240,246,255";
    return cv(W, H, (g) => {
      const at = [ctx.source, mirror([ctx.source])[0]], raw = cv(W, H, (b) => at.forEach(([x, y], i) => { const m = i ? 1 : -1; for (const [w, a] of [[150, 0.3], [90, 0.4], [44, 0.55]]) { const q = b.createRadialGradient(x, y, 4, x, y, 430); q.addColorStop(0, `rgba(${c},${a})`); q.addColorStop(1, `rgba(${c},0)`); b.fillStyle = q; poly(b, [[x - 9, y - 7], [x + 9, y - 7], [x + m * 110 + w, 480], [x + m * 110 - w, 480]]); b.fill(); } }));
      blurred(g, raw, 16, 1); at.forEach(([x, y]) => { glow(g, x, y, 230, c, 0.75, 0.62); glow(g, x, y, 60, "255,255,255", 1, 0.6); glow(g, x, y, 330, c, 0.7, 0.03); }); fadeEdges(g);
    });
  }
  function tunnel(seed, rgb) {   // light trails from the centre outwards
    const r = rnd(seed); return cv(W, H, (g) => { for (let i = 0; i < 230; i++) {
      const a = r() * 6.283, d0 = 26 + Math.pow(r(), 0.7) * 330, len = 14 + d0 * (0.12 + r() * 0.5), w = 0.5 + d0 / 400 * (0.6 + r() * 2.2), cs = Math.cos(a), sn = Math.sin(a) * 0.62, x0 = 400 + cs * d0, y0 = 240 + sn * d0, x1 = 400 + cs * (d0 + len), y1 = 240 + sn * (d0 + len);
      const c = r() < 0.6 ? "235,243,255" : rgb.join(), q = g.createLinearGradient(x0, y0, x1, y1); q.addColorStop(0, `rgba(${c},0)`); q.addColorStop(0.85, `rgba(${c},${0.35 + r() * 0.6})`); q.addColorStop(1, `rgba(${c},0)`); g.strokeStyle = q; g.lineWidth = w; g.lineCap = "round"; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
      const v = g.createRadialGradient(400, 240, 0, 400, 240, 90); v.addColorStop(0, "rgba(210,228,255,.55)"); v.addColorStop(1, "rgba(210,228,255,0)"); g.fillStyle = v; g.fillRect(300, 140, 200, 200); });
  }
  const burst = (rgb) => cv(W, H, (g) => { glow(g, 400, 240, 560, rgb.join(), 0.9, 0.62); glow(g, 400, 240, 260, "255,255,255", 0.95, 0.6); glow(g, 400, 240, 800, "255,255,255", 0.8, 0.02); fadeEdges(g); });
  function greeting(ctx) {
    return cv(W, H, (g) => {
      const [a, b] = ctx.greeting, fam = ctx.font || "system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "alphabetic";
      const fit = (t, size, weight, sp) => { let s = size; do { g.font = `${weight} ${s}px ${fam}`; if ("letterSpacing" in g) g.letterSpacing = sp * s + "px"; s -= 2; } while (g.measureText(t).width > 700 && s > 14); };
      if (a) { fit(a, b ? 30 : 64, 500, b ? 0.16 : 0); g.fillStyle = "rgba(226,232,242,.92)"; g.fillText(a, 400, b ? 200 : 222); }
      if (b) { fit(b, 84, 700, 0); const q = g.createLinearGradient(0, 260, 0, 345); q.addColorStop(0, "#fff"); q.addColorStop(1, "#aeb9c9"); g.fillStyle = q; g.fillText(b, 400, 330); }
    });
  }
  const lightLine = (rgb) => cv(W, H, (g) => { glow(g, 400, 240, 330, rgb.join(), 0.9, 0.05); glow(g, 400, 240, 340, "255,255,255", 1, 0.006); });

  // ctx: { car, carFull() (without the soft top edge), roof(), lights, signature() (DRL only), lamp() (headlight only, no paint), source [x, y] (left light source), glitch(), rings, model, ringY, xenon } -> 6 canvas layers
  function buildLayers(name, ctx) {
    switch (name) {
      case "drive": { const sky = nightBg(); sky.hd = enlarge(sky, W, H); return [sky, over(roadLights(), roadLines()), riding(ctx), headBloom(ctx), floating(ctx), ctx.lights]; }
      case "rings": return [black(), centered(ctx, ctx.car, true), ringPair([0, 3], ctx.ringsBlack), ringPair([1, 2], ctx.ringsBlack), ringShine(), centered(ctx, ctx.lights)];
      case "night": return [black(), ctx.car, sideLit(ctx, false), ctx.lights, headsOnly(ctx), sideLit(ctx, true)];
      case "flag": { const c = ctx.cloth(); return [black(), ctx.car, cloth(c, 0), ctx.lights, cloth(c, 1.9), burst([255, 246, 230])]; }
      case "neon": { const l = contours(ctx.outline(), ctx.accent, ctx.model), k = halo(l), all = over(k, l); return [black(), ctx.car, radialMask(all, 150, 260), ctx.lights, radialMask(all, 150, 260, true), k]; }
      case "pulse": return [black(), ctx.car, shock(ctx.accent, "255,255,255"), ctx.lights, shock(ctx.accent, "255,255,255"), burst(ctx.accent)];
      case "fog": return [black(), ctx.car, mist(11, 66, 0.15), ctx.lights, mist(29, 84, 0.17), beams(ctx)];
      case "warp": return [black(), floating(ctx), tunnel(5, ctx.accent), ctx.lights, tunnel(77, ctx.accent), burst([225, 236, 255])];
      case "welcome": return [black(), ctx.car, greeting(ctx), ctx.lights, lightLine(ctx.accent), cv(W, H, (g) => glow(g, 400, 270, 420, ctx.accent.join(), 0.34, 0.45))];
      default: return [black(), ctx.car, ctx.glitch(), ctx.lights, ctx.rings, empty()];
    }
  }
  root.Anims = { SEQ, sample, draw, duration, buildLayers, util: { cv, glow, blurred, shrink, enlarge, box, mirror } };
})(typeof window !== "undefined" ? window : globalThis);

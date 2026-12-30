// app.js - StartRay: compose the car, preview, export, controls
(function () {
  "use strict";
  const W = 800, H = 480, VER = "1.1";
  // Both cars use the same framing: same centre, same height of the rings, same plate, same floor.
  const PLATE = { x: 316, y: 296, w: 168, h: 38 }, BODY = { x0: 44, y0: 84, x1: 755, y1: 416 };
  const MODELS = {
    a6: { dir: "assets/a6/", name: "Audi A6 C7", ringY: 240, hood: { x0: 103, x1: 697, y0: 84, y1: 211 }, focus: { y: 142, s: 112 },
      HL: [[81, 175.3], [95, 176.5], [118, 180], [140, 185], [180, 193.3], [220, 202.7], [240, 208.3], [249, 210.8], [236, 210.8], [208, 237.5], [203, 239.9], [190, 239.4], [170, 237.7], [150, 236.4], [143, 236.8], [133, 240.8], [121.7, 245.9], [116.7, 246.9], [100, 244.4], [80, 239.4], [74, 233.3], [71.7, 221.7], [71.7, 210], [73.3, 200], [75.3, 186.7], [78, 178.3]],
      // From 2014 with MIB2: same body, each headlight has its own car image and glow map. Without an entry, assets/a6 is used (LED until 2014).
      led: { dir: "assets/a6f/", body: "assets/a6/" }, matrix: { dir: "assets/a6m/", body: "assets/a6/" }, xenon: { dir: "assets/a6x/", body: "assets/a6/" }, led14: {} },
    a7: { dir: "assets/a7/", name: "Audi A7 Sportback", ringY: 240.5, hood: { x0: 74, x1: 725, y0: 84, y1: 211 }, focus: { y: 142, s: 112 },
      HL: [[72.4, 182.2], [72.4, 182], [72.6, 181.9], [72.9, 182], [86.5, 184.2], [89.1, 184.5], [91.6, 184.9], [122.1, 188.5], [124.5, 188.8], [126.9, 189.2], [157.5, 193.7], [159.8, 194], [162, 194.4], [164.2, 194.7], [192.6, 198.9], [194.7, 199.2], [196.7, 199.5], [215.5, 202.4], [217.4, 202.7], [219.4, 203], [225.7, 204.1], [226, 204.2], [226.3, 204.3], [226.6, 204.5], [226.9, 204.8], [227, 205], [227, 205.3], [223.2, 210.1], [221.1, 212.8], [219, 215.5], [216.6, 218.3], [214, 221.5], [211.4, 224.7], [208.7, 228], [203.7, 234], [202.3, 235.3], [200.7, 236.5], [197.7, 238.3], [195.9, 239], [193.9, 239.3], [186, 238.8], [179.9, 238.4], [173.7, 238], [167.5, 237.6], [159.3, 237.2], [152.5, 237], [145.6, 236.7], [134.8, 236.4], [132.3, 236.7], [130, 237.3], [128.2, 238.1], [126.1, 239.2], [123.9, 240.4], [121.8, 241.6], [119, 243.1], [116.1, 244.2], [113.1, 245], [109.2, 245.6], [105.4, 245.8], [101.5, 245.4], [98.1, 244.6], [94.5, 243.3], [91.2, 241.7], [88.2, 239.8], [86, 238.1], [83.6, 235.7], [81.7, 233.1], [80.5, 230.9], [79.2, 228], [78.3, 225], [76.9, 218], [76.2, 214.1], [75.6, 210.2], [75.1, 206.3]],
      // Matrix LED: same housing, different internals, so only its own car image and glow map.
      matrix: { dir: "assets/a7m/", body: "assets/a7/" },
      // The A7 had xenon before the facelift. The headlight has a different shape there, hence separate body images.
      xenon: { dir: "assets/a7x/", HL: [[74.9, 182.3], [150.6, 192.7], [196.8, 200.3], [211.3, 247], [196.4, 246.7], [149.6, 238.7], [121.3, 237.5], [101.6, 241.8], [83, 236.3], [75.1, 216.4]] } }
  };
  const PAINTS = [["#7b7f84", "Betongrau", "Concrete grey"], ["#b4b8bd", "Silber", "Silver"], ["#eceeef", "Weiß", "White"], ["#3a3e44", "Anthrazit", "Anthracite"], ["#0e0f11", "Schwarz", "Black"], ["#c4121c", "Rot", "Red"], ["#5b0d1a", "Bordeaux", "Burgundy"],
    ["#e4570c", "Orange", "Orange"], ["#efb700", "Gelb", "Yellow"], ["#1c5a3b", "Grün", "Green"], ["#0f8f8c", "Türkis", "Teal"], ["#164bb8", "Blau", "Blue"], ["#5a2c9c", "Violett", "Purple"]];
  const cfg = window.SHOP_CONFIG || {}, U = Anims.util, $ = (id) => document.getElementById(id), rm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const S = { model: "a6", headlights: "led", color: "#164bb8", flag: "none", flagArea: "car", fit: "contain", sequence: "classic", badge: "none", ringLook: "chrome", acc: "off", seats: "standard", grille: "auto" };
  const GRILLE = { a6: "rs", a7: "chrome" }, grille = () => (S.grille === "auto" ? GRILLE[S.model] : S.grille);   // the grille that is already part of the car picture; the others lie on top of it
  // Badge on the grille, always on the left and only one: top left corner of the prepared images; a custom image is placed around the same point.
  const BADGE = { sline: [262, 249], quattro: [260, 255], own: { x: 289.5, y: 263.4, w: 52, h: 12 } }, badgeImg = {};
  const BADGES = (cfg.BADGES || ["quattro"]).filter((k) => Array.isArray(BADGE[k]));   // config.js decides which badges are available
  let A = {}, uploaded = null, ownBadge = null, lang = "de";
  const t = (k) => (window.I18N[lang] && window.I18N[lang][k]) || k;
  const mk = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  // ---------- Load images ----------
  const src = (p) => (window.STARTRAY_ASSETS && window.STARTRAY_ASSETS[p]) || p + "?v=" + VER;
  function loadImg(url) { return new Promise((ok, err) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => err(new Error("Bild fehlt: " + url)); i.src = url; }); }
  function pixels(img) { const c = U.cv(W, H, (g) => g.drawImage(img, 0, 0)); return c.getContext("2d").getImageData(0, 0, W, H).data; }
  function glossBlack(img) {   // chrome rings become gloss black: dark body, only the brightest edges keep a thin reflection
    return U.cv(W, H, (g) => { g.drawImage(img, 0, 0); const im = g.getImageData(0, 0, W, H), p = im.data; for (let i = 0; i < p.length; i += 4) if (p[i + 3]) { const v = Math.max(p[i], p[i + 1], p[i + 2]) / 255, q = 46 * v + 62 * v * v * v; p[i] = q; p[i + 1] = q * 1.02; p[i + 2] = q * 1.06; } g.putImageData(im, 0, 0); });
  }
  const black = () => S.ringLook === "black";
  const FILES = {}, CACHE = {};   // Images and prepared image sets per car and headlight
  const file = (p) => FILES[p] || (FILES[p] = loadImg(src(p)).catch((e) => { delete FILES[p]; throw e; }));
  const xen = () => S.headlights === "xenon", look = () => Object.assign({}, MODELS[S.model], MODELS[S.model][S.headlights]), key = () => S.model + "-" + S.headlights;
  async function loadModel(m) {
    if (m) S.model = m; const k = key(), M = MODELS[S.model], own = look();
    if (!CACHE[k]) {
      const names = ["base", "shade", "paint_mask", "hood_mask"], imgs = await Promise.all(names.map((n, i) => (i && own.body || own.dir) + n + ".png").concat(M.dir + "rings.png", M.dir + "bare.png", M.dir + "roof.png", own.dir + "glow.png", M.dir + "seats.png", M.dir + "acc.png", ...["chrome", "s", "rs", "black"].filter((g) => g !== GRILLE[S.model]).map((g) => M.dir + "grille_" + g + ".png")).map(file)), o = {};
      names.forEach((n, i) => (o[n] = pixels(imgs[i]))); o.ringsImg = imgs[4]; o.bareImg = imgs[5]; o.roof = pixels(imgs[6]); o.glow = pixels(imgs[7]); o.seats = imgs[8]; o.acc = imgs[9]; o.grille = {}; ["chrome", "s", "rs", "black"].filter((g) => g !== GRILLE[S.model]).forEach((g, i) => (o.grille[g] = imgs[10 + i])); o.ringsBlack = glossBlack(imgs[4]); o.turn = o.glow.some((v, i) => i % 4 === 2 && v > 60); CACHE[k] = o;
    }
    A = CACHE[key()] || A;
  }

  function lampChoice() {   // Only the A6 has the LED from before 2014; match buttons and hint to the selection
    const M = MODELS[S.model]; if (S.headlights === "led14" && !M.led14) S.headlights = "led";
    $("hlOld").hidden = !M.led14; const k = S.model === "a7" && xen() ? "xenonHint" : S.headlights === "led14" ? "led14Hint" : ""; $("lampHint").hidden = !k; $("lampHint").textContent = k && t(k);
    document.querySelector(`input[name=grille][value=${grille()}]`).checked = true;
    ["model", "headlights"].forEach((n) => (document.querySelector(`input[name=${n}][value=${S[n]}]`).checked = true));
  }

  // ---------- Colours ----------
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const lum = (c) => { const f = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }); return 0.2126 * f[0] + 0.7152 * f[1] + 0.0722 * f[2]; };
  function lift(c, min) { let o = c.slice(), i = 0; while (lum(o) < min && i++ < 60) o = o.map((v) => v + (255 - v) * 0.06 + 1); return o.map((v) => Math.round(Math.min(255, v))); }
  function accent() {   // Glow colour of the animations: strongest colour of the flag, otherwise the paint
    let c = rgb(S.color);
    if (S.flag !== "none") { const s = U.cv(24, 16, (g) => (S.flag === "upload" ? uploaded && g.drawImage(uploaded, 0, 0, 24, 16) : Flags.paint(g, S.flag, 24, 16))).getContext("2d").getImageData(0, 0, 24, 16).data; let best = 20;
      for (let i = 0; i < s.length; i += 4) { const mx = Math.max(s[i], s[i + 1], s[i + 2]), v = (mx - Math.min(s[i], s[i + 1], s[i + 2])) * (s[i + 3] / 255); if (v > best) { best = v; c = [s[i], s[i + 1], s[i + 2]]; } } }
    if (Math.max(...c) - Math.min(...c) < 26) return [150, 200, 255];
    return lift(c, 0.13);
  }
  function tintPage() {
    const base = S.flag === "none" ? rgb(S.color) : accent(), grey = Math.max(...base) - Math.min(...base) < 26, lit = grey ? [238, 242, 247] : lift(base, 0.15), glow = lift(base, 0.09), r = document.documentElement.style;
    r.setProperty("--lit", `rgb(${lit})`); r.setProperty("--glow", glow.join()); r.setProperty("--onlit", lum(lit) > 0.19 ? "#000" : "#fff");
  }

  // ---------- Put the flag on the body ----------
  function flagLayer() {
    if (S.flag === "none" || (S.flag === "upload" && !uploaded)) return null;
    const M = MODELS[S.model], R = S.flagArea === "car" ? BODY : M.hood, w = R.x1 - R.x0 + 1, h = R.y1 - R.y0 + 1, f = { y: M.focus.y - R.y0, s: M.focus.s };
    const c = U.cv(w, h, (g) => {
      if (S.flag !== "upload") return Flags.paint(g, S.flag, w, h, f);
      const iw = uploaded.naturalWidth || 300, ih = uploaded.naturalHeight || 200; g.imageSmoothingQuality = "high";
      const k = S.fit === "contain" ? Math.min(f.s * 0.94 / ih, 300 / iw) : Math.max(w / iw, h / ih);
      g.drawImage(U.shrink(uploaded, iw * k, ih * k), (w - iw * k) / 2, S.fit === "contain" ? f.y - ih * k / 2 : (h - ih * k) / 2, iw * k, ih * k);
    });
    return { d: c.getContext("2d").getImageData(0, 0, w, h).data, w, h, x0: R.x0, y0: R.y0, bend: S.flagArea === "car" ? 13 : 7, mask: S.flagArea === "car" ? null : A.hood_mask };
  }

  // ---------- Compose the car ----------
  const LUT = [new Float32Array(256), new Float32Array(256)];   // Paint in shadow: factor; in highlights: share of white
  for (let i = 0; i < 256; i++) { const q = i / 255 / 0.36; LUT[0][i] = Math.min(1, q); LUT[1][i] = Math.min(1, Math.max(0, (q - 1) / 1.6)); }
  function composeCar(o) {
    o = o || {}; const p = rgb(o.color || S.color), fl = o.plain ? null : flagLayer(), out = new Uint8ClampedArray(W * H * 4), b = A.base, sh = A.shade, pm = A.paint_mask;
    for (let y = 0; y < H; y++) {
      const top = y >= 34 || o.full ? 1 : (y / 34) * (y / 34) * (3 - 2 * y / 34);   // fade out softly at the top instead of a hard edge on the display
      for (let x = 0; x < W; x++) {
        const i = (y * W + x) * 4, m = pm[i] / 255; let r = b[i], g = b[i + 1], c = b[i + 2];
        if (m > 0) {
          let pr = p[0], pg = p[1], pb = p[2];
          if (fl) {
            let a = fl.mask ? Math.min(1, fl.mask[i] / Math.max(1, pm[i])) : 1; const fx = x - fl.x0;
            if (a > 0 && fx >= 0 && fx < fl.w) {
              const u = (x - 399.5) / 356; let fy = y - fl.y0 + fl.bend * u * u; fy = Math.max(0, Math.min(fl.h - 1.001, fy));   // stripes slightly follow the curvature
              const y0 = fy | 0, v = fy - y0, j = (y0 * fl.w + fx) * 4, k = j + fl.w * 4, d = fl.d, a0 = d[j + 3] / 255 * (1 - v), a1 = d[k + 3] / 255 * v, s = a0 + a1;
              if (s > 0) { a *= s; pr += ((d[j] * a0 + d[k] * a1) / s - pr) * a; pg += ((d[j + 1] * a0 + d[k + 1] * a1) / s - pg) * a; pb += ((d[j + 2] * a0 + d[k + 2] * a1) / s - pb) * a; }
            }
          }
          const l = LUT[0][sh[i]], w = LUT[1][sh[i]] * 255, iw = 1 - LUT[1][sh[i]], n = 1 - m;
          r = r * n + (pr * l * iw + w) * m; g = g * n + (pg * l * iw + w) * m; c = c * n + (pb * l * iw + w) * m;
        }
        out[i] = r * top; out[i + 1] = g * top; out[i + 2] = c * top; out[i + 3] = 255;
      }
    }
    return U.cv(W, H, (g) => { g.putImageData(new ImageData(out, W, H), 0, 0);
      if (S.seats === "sport") { if (o.full) g.drawImage(A.seats, 0, -64); else g.drawImage(U.cv(W, 88, (q) => { q.drawImage(A.seats, 0, -64); q.globalCompositeOperation = "source-atop"; for (let y = 0; y < 34; y++) { const f = y / 34; q.fillStyle = `rgba(0,0,0,${1 - f * f * (3 - 2 * f)})`; q.fillRect(0, y, W, 1); } }), 0, 0); }
      if (A.grille[grille()]) { g.drawImage(A.grille[grille()], 0, 0); g.drawImage(A.ringsImg, 0, 0); }
      if (S.acc === "on") g.drawImage(A.acc, 0, 0);
      if (black() && !o.plain) { g.drawImage(A.ringsBlack, 0, 0); g.drawImage(A.ringsBlack, 0, 0); }   // twice, so that no chrome shines through at the soft edges; the neon outlines keep the chrome rings, otherwise they would vanish
      drawBadge(g); if ($("plateOn").checked) g.drawImage(U.shrink(drawPlate(), PLATE.w, PLATE.h), PLATE.x, PLATE.y); });
  }
  function composeRoof() {   // roof.png: red = share of paint, green = gloss or brightness, blue = opacity. Roof for the night drive in the body colour; a flag on the bonnet only does not colour it
    const h = 66, p = rgb(S.color), fl = S.flagArea === "car" ? flagLayer() : null, r = A.roof;
    return U.cv(W, h, (g) => { const im = g.createImageData(W, h), o = im.data;
      for (let i = 0; i < o.length; i += 4) {
        if (!r[i + 2]) continue; const x = (i >> 2) % W, m = r[i] / 255, v = r[i + 1], l = LUT[0][v], w = LUT[1][v]; let c = p;
        if (fl) { const j = Math.max(0, Math.min(fl.w - 1, x - fl.x0)) * 4, a = fl.d[j + 3] / 255; c = p.map((q, k) => q + (fl.d[j + k] - q) * a); }
        for (let k = 0; k < 3; k++) o[i + k] = v * (1 - m) + (c[k] * l * (1 - w) + 255 * w) * m; o[i + 3] = r[i + 2];
      }
      g.putImageData(im, 0, 0); if (S.seats === "sport") g.drawImage(A.seats, 0, 0); });
  }

  function drawBadge(g) {
    const k = S.badge; if (badgeImg[k]) { g.drawImage(badgeImg[k], BADGE[k][0], BADGE[k][1]); return; } if (k !== "own" || !ownBadge) return;
    const b = BADGE.own, iw = ownBadge.width, ih = ownBadge.height, q = Math.min(b.w / iw, b.h / ih), w = Math.max(1, Math.round(iw * q)), h = Math.max(1, Math.round(ih * q)); g.drawImage(U.shrink(ownBadge, w, h), Math.round(b.x + 0.5 - w / 2), Math.round(b.y + 0.5 - h / 2), w, h);
  }
  function trim(img) {   // trim a transparent or single-coloured border around the custom badge
    const iw = img.naturalWidth || 600, ih = img.naturalHeight || 200, f = Math.min(1, 1600 / Math.max(iw, ih)), w = Math.max(1, Math.round(iw * f)), h = Math.max(1, Math.round(ih * f)), c = U.cv(w, h, (g) => { g.imageSmoothingQuality = "high"; g.drawImage(img, 0, 0, w, h); }), d = c.getContext("2d").getImageData(0, 0, w, h).data, r = d.slice(0, 4);
    let x0 = w, y0 = h, x1 = -1, y1 = -1; for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) { const on = r[3] < 20 ? d[i + 3] > 24 : Math.abs(d[i] - r[0]) + Math.abs(d[i + 1] - r[1]) + Math.abs(d[i + 2] - r[2]) > 40; if (on) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; y1 = y; } }
    return x1 < 0 ? c : U.cv(x1 - x0 + 1, y1 - y0 + 1, (g) => g.drawImage(c, -x0, -y0));
  }

  const EU = "A B BG CY CZ D DK E EST F FIN GR H HR I IRL L LT LV M NL P PL RO S SK SLO".split(" ");
  function drawPlate() {
    const k = 4, w = PLATE.w * k, h = PLATE.h * k, code = $("country").value.trim().toUpperCase().slice(0, 3), text = $("plateText").value.trim().toUpperCase().slice(0, 12);
    return U.cv(w, h, (g) => {
      const rr = (x, y, ww, hh, r) => { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + ww, y, x + ww, y + hh, r); g.arcTo(x + ww, y + hh, x, y + hh, r); g.arcTo(x, y + hh, x, y, r); g.arcTo(x, y, x + ww, y, r); g.closePath(); };
      rr(0, 0, w, h, 3 * k); g.fillStyle = "#0b0c0d"; g.fill(); g.save(); rr(k, k, w - 2 * k, h - 2 * k, 2.2 * k); g.clip(); g.fillStyle = "#f5f5f0"; g.fillRect(0, 0, w, h);
      const bw = code ? 17 * k : 0;
      if (code === "A") { g.fillStyle = "#C8102E"; g.fillRect(bw, 2 * k, w, 1.7 * k); g.fillRect(bw, h - 3.7 * k, w, 1.7 * k); }
      if (code) {
        g.fillStyle = "#003399"; g.fillRect(0, 0, bw, h); const cx = k + (bw - k) / 2;
        if ($("euStars").checked) for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; Flags.star(g, cx + Math.cos(a) * 4.9 * k, 11.5 * k + Math.sin(a) * 4.9 * k, 1.25 * k, "#FFCC00"); }
        g.fillStyle = "#fff"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = `600 ${(code.length > 2 ? 9 : 12) * k}px Plate, Arial, sans-serif`; g.fillText(code, cx, h - 5.5 * k);
      }
      const x0 = bw + 4 * k, x1 = w - 5 * k; let fs = 31 * k; const font = () => { g.font = `600 ${fs}px Plate, "Arial Narrow", Arial, sans-serif`; if ("letterSpacing" in g) g.letterSpacing = fs * 0.03 + "px"; };
      font(); const tw = g.measureText(text).width; if (tw > x1 - x0) { fs *= (x1 - x0) / tw; font(); }
      const mt = g.measureText(text || "X"), up = mt.actualBoundingBoxAscent, dn = mt.actualBoundingBoxDescent; g.fillStyle = "#0d0e10"; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(text, (x0 + x1) / 2, h / 2 + (up - dn) / 2); g.restore();
      const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, "rgb(222,224,226)"); q.addColorStop(1, "rgb(176,178,182)"); g.globalCompositeOperation = "multiply"; g.fillStyle = q; g.fillRect(0, 0, w, h); g.globalCompositeOperation = "destination-in"; rr(0, 0, w, h, 3 * k); g.fill();
    });
  }

  // ---------- Light ----------
  // The glow map of each headlight says what really lights up: red = daytime running light, green = main light, blue = indicator (if missing, the DRL blinks). Chrome and paint edges stay dark.
  const LED = [243, 247, 255], XEN = [214, 231, 255], AMB = [255, 132, 8];
  function emit(o) {   // o: { main: main light on, turn: indicator only, col, hot: how white the core gets, sides }
    return U.cv(W, H, (g) => { const im = g.createImageData(W, H), p = im.data, m = A.glow;
      for (let i = 0; i < p.length; i += 4) { const v = o.turn ? m[i + 2] : o.main ? Math.max(m[i], m[i + 1]) : m[i]; if (v < 5 || !o.sides[(i >> 2) % W < W / 2 ? 0 : 1]) continue; const a = v / 255, q = a * a * o.hot; for (let k = 0; k < 3; k++) p[i + k] = o.col[k] + (255 - o.col[k]) * q; p[i + 3] = 255 * Math.min(1, a * 1.12); }
      g.putImageData(im, 0, 0); });
  }
  function spot(ch) {   // centre of the left light source
    const m = A.glow; let sx = 0, sy = 0, n = 0; for (let y = 160; y < 280; y++) for (let x = 60; x < 270; x++) { const v = m[(y * W + x) * 4 + ch]; sx += x * v; sy += y * v; n += v; } return n ? [sx / n, sy / n] : [150, 210];
  }
  function lampOnly() {   // headlights without paint
    const HL = look().HL, pm = A.paint_mask, c = U.cv(W, H, (g) => { g.putImageData(new ImageData(new Uint8ClampedArray(A.base), W, H), 0, 0); g.globalCompositeOperation = "destination-in"; g.beginPath(); [HL, U.mirror(HL)].forEach((q) => { q.forEach(([x, y], i) => (i ? g.lineTo(x + 0.5, y + 0.5) : g.moveTo(x + 0.5, y + 0.5))); g.closePath(); }); g.fill(); }), g = c.getContext("2d"), im = g.getImageData(0, 0, W, H);
    for (let i = 3; i < im.data.length; i += 4) if (im.data[i]) im.data[i] *= 1 - pm[i - 3] / 255; g.putImageData(im, 0, 0); return c;
  }
  function lights(style) {
    const amber = ["warn", "left", "right"].includes(style), big = style === "high", soft = style === "drl", col = amber ? AMB : xen() && !soft ? XEN : LED, sides = style === "left" ? [1, 0] : style === "right" ? [0, 1] : [1, 1], c = col.join(), turn = amber && A.turn, at = spot(turn ? 2 : amber || soft ? 0 : 1), core = emit({ main: !amber && !soft, turn, col, hot: amber ? 0.16 : 1, sides });
    return U.cv(W, H, (g) => {
      const each = (f) => sides.forEach((on, i) => on && f(i ? W - 1 - at[0] : at[0], at[1]));
      if (!soft) each((x, y) => { U.glow(g, x, y, big ? 330 : 190, c, big ? 0.95 : 0.62, 0.62); U.glow(g, x, y, big ? 150 : 90, c, big ? 1 : 0.75, 0.5); U.glow(g, x, y, big ? 460 : 300, c, big ? 0.9 : 0.6, 0.022); });
      for (const [r, a] of soft ? [[40, 1], [20, 1], [8, 1]] : [[36, 1], [18, 0.9], [8, 0.9]]) U.blurred(g, core, r, a);
      if (big) each((x, y) => U.glow(g, x, y, 70, "255,255,255", 1, 0.55));
      g.drawImage(core, 0, 0); g.drawImage(core, 0, 0);
    });
  }
  function glitch(car) {
    const s = car.getContext("2d").getImageData(0, 0, W, H).data, r = ((seed) => () => (seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296)(7), o = new Uint8ClampedArray(W * H * 4);
    for (let n = 0; n < 9; n++) { const y0 = 40 + ((r() * (H - 80)) | 0), hh = 4 + ((r() * 19) | 0), sh = (r() < 0.5 ? -1 : 1) * (5 + ((r() * 8) | 0));
      for (let y = y0; y < Math.min(H, y0 + hh); y++) for (let x = 0; x < W; x++) { const i = (y * W + x) * 4, at = (q) => (y * W + ((q % W) + W) % W) * 4; o[i] = s[at(x - sh - 2)] * 1.2 + 10; o[i + 1] = s[at(x - sh) + 1] * 1.2 + 10; o[i + 2] = s[at(x - sh + 2) + 2] * 1.2 + 10; o[i + 3] = 255; } }
    return U.cv(W, H, (g) => g.putImageData(new ImageData(o, W, H), 0, 0));
  }
  function cloth() {
    return U.cv(W, H, (g) => {
      if (S.flag === "upload" && uploaded) { const iw = uploaded.naturalWidth || 300, ih = uploaded.naturalHeight || 200, k = Math.max(W / iw, H / ih); g.fillStyle = S.color; g.fillRect(0, 0, W, H); g.drawImage(uploaded, (W - iw * k) / 2, (H - ih * k) / 2, iw * k, ih * k); }
      else if (S.flag !== "none" && S.flag !== "upload") Flags.paint(g, S.flag, W, H);
      else { g.fillStyle = S.color; g.fillRect(0, 0, W, H); }
    });
  }

  // ---------- Layers and preview ----------
  let hero = null, layers = null, dirty = true, raf = 0, pos = 0, playing = false, loop = false;
  const cvs = $("preview"), ctx2 = cvs.getContext("2d"), seq = () => Anims.SEQ[S.sequence], total = () => Anims.duration(seq()) + 900;
  function getHero() { if (!hero) hero = composeCar(); return hero; }
  function buildLayers() {
    if (layers && !dirty) return layers; const M = MODELS[S.model]; let car = getHero();
    // "Classic" puts the emblem on its own layer above the car. Without the emblem in the grille below, zooming shows no double logo.
    if (S.sequence === "classic") { const full = car; car = U.cv(W, H, (g) => { g.drawImage(full, 0, 0); const own = A.grille[grille()]; if (own) g.drawImage(own, 332, 212, 136, 56, 332, 212, 136, 56); else g.drawImage(A.bareImg, 0, 0); }); }
    layers = Anims.buildLayers(S.sequence, { car, lights: lights($("animStyle").value), signature: () => emit({ main: false, col: LED, hot: 1, sides: [1, 1] }), lamp: lampOnly, source: spot(1), roof: composeRoof, glitch: () => glitch(car), rings: U.cv(W, H, (g) => g.drawImage(black() ? A.ringsBlack : A.ringsImg, 0, 0)), ringsBlack: black(), model: S.model, ringY: M.ringY, xenon: xen(),
      cloth, carFull: () => composeCar({ full: true }), outline: () => composeCar({ plain: true, color: "#8d9298" }), accent: accent(), greeting: [$("greet1").value.trim(), $("greet2").value.trim()], font: "Saira, system-ui, sans-serif" });
    dirty = false; return layers;
  }
  function still() { ctx2.globalAlpha = 1; ctx2.fillStyle = "#000"; ctx2.fillRect(0, 0, W, H); ctx2.drawImage(getHero(), 0, 22); }
  function ui() {
    const end = total(), s = $("seek"); s.value = Math.round(pos / end * 1000); s.style.setProperty("--p", pos / end * 100 + "%"); $("nowTime").textContent = (Math.min(pos, end) / 1000).toFixed(1).replace(".", lang === "de" ? "," : ".") + " / " + (end / 1000).toFixed(1).replace(".", lang === "de" ? "," : ".") + " s";
    $("stage").classList.toggle("playing", playing); $("playIcon").setAttribute("d", playing ? "M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" : "M7 4.5v15l13-7.5z"); $("playLabel").textContent = t(playing ? "pause" : "play"); $("nowName").textContent = t("sq_" + S.sequence);
  }
  function pause() { playing = false; cancelAnimationFrame(raf); ui(); }
  function play(from) {
    cancelAnimationFrame(raf); clearTimeout(play.flash); const L = buildLayers(), end = total(); if (from != null) pos = from; if (pos >= end) pos = 0; playing = true; let last = 0; ui();
    const step = (now) => { if (!playing) return; if (last) pos += Math.min(100, now - last); last = now; if (pos >= end) { if (loop) pos = 0; else { pos = end; playing = false; Anims.draw(ctx2, L, seq(), pos); ui(); return; } } Anims.draw(ctx2, L, seq(), pos); ui(); raf = requestAnimationFrame(step); };
    raf = requestAnimationFrame(step);
  }
  function changed(kind) {   // the car has changed: still image at once, layers only when playing
    clearTimeout(play.flash); if (kind !== "anim") { hero = null; if (kind !== "text") tintPage(); } dirty = true; pause(); pos = 0; still(); ui(); lazyHupe();
    if (kind === "light") { const l = lights($("animStyle").value); ctx2.drawImage(l, 0, 22); play.flash = setTimeout(still, 1300); }
  }

  // ---------- Portrait video for TikTok, Reels, Shorts ----------
  function videoFrame(g, w, h, L, ms, c) {
    const f = videoFrame.src || (videoFrame.src = U.cv(W, H)), q = f.getContext("2d"); Anims.draw(q, L, seq(), ms);
    const bg = videoFrame.bg || (videoFrame.bg = { a: new Float32Array(27 * 48 * 4), big: null, n: 0 });   // blurred background: averages, smoothed over time, updated every second frame
    if (!(bg.n++ % 2)) {
      const d = q.getImageData(200, 0, 270, 480).data, n = new Float32Array(27 * 48 * 4); for (let y = 0; y < 480; y += 2) for (let x = 0; x < 270; x += 2) { const i = (y * 270 + x) * 4, j = (((y / 10) | 0) * 27 + ((x / 10) | 0)) * 4; for (let k = 0; k < 3; k++) n[j + k] += d[i + k] / 25; }
      for (let i = 0; i < n.length; i++) bg.a[i] += (n[i] - bg.a[i]) * 0.55; const u = bg.a.slice(), v = new Float32Array(u.length); for (let i = 0; i < 2; i++) { U.box(u, v, 27, 48, 2); U.box(v, u, 48, 27, 2); }
      bg.big = U.enlarge(U.cv(27, 48, (m) => { const im = m.createImageData(27, 48); for (let i = 0; i < u.length; i++) im.data[i] = (i & 3) === 3 ? 255 : u[i]; m.putImageData(im, 0, 0); }), 270, 480);
    }
    g.fillStyle = "#000"; g.fillRect(0, 0, w, h); g.globalAlpha = 0.4; g.drawImage(bg.big, 0, 0, w, h); g.globalAlpha = 1;
    const r = g.createRadialGradient(w / 2, h * 0.5, 80, w / 2, h * 0.5, w); r.addColorStop(0, `rgba(${c},.26)`); r.addColorStop(1, "rgba(0,0,0,0)"); g.fillStyle = r; g.fillRect(0, 0, w, h);
    const bw = w - 60, bh = bw * 0.6, bx = 30, by = Math.round(h * 0.5 - bh / 2); g.save(); g.beginPath(); g.roundRect(bx - 12, by - 12, bw + 24, bh + 24, 34); g.fillStyle = "#050607"; g.fill(); g.lineWidth = 2; g.strokeStyle = "rgba(255,255,255,.22)"; g.stroke(); g.beginPath(); g.roundRect(bx, by, bw, bh, 24); g.clip(); g.drawImage(f, bx, by, bw, bh); g.restore();
    g.textAlign = "center"; g.fillStyle = "#fff"; g.font = "700 76px Saira, sans-serif"; g.fillText(MODELS[S.model].name, w / 2, by - 150); g.fillStyle = "rgba(255,255,255,.72)"; g.font = "500 42px Saira, sans-serif"; g.fillText(t("sq_" + S.sequence), w / 2, by - 82);
    g.fillStyle = "#fff"; g.font = "700 50px Saira, sans-serif"; g.fillText("StartRay", w / 2, by + bh + 128); g.fillStyle = "rgba(255,255,255,.66)"; g.font = "500 36px Saira, sans-serif"; g.fillText("MacRayItSolutions", w / 2, by + bh + 180);
  }
  async function saveVideo() {
    const msg = $("stageMsg"), type = window.MediaRecorder && ["video/mp4;codecs=avc1.640028", "video/mp4", "video/webm;codecs=vp9", "video/webm"].find((m) => MediaRecorder.isTypeSupported(m)), c = document.createElement("canvas"); c.width = 1080; c.height = 1920;
    if (!type || !c.captureStream) { msg.textContent = t("videoErr"); return; }
    pause(); $("video").disabled = true; msg.textContent = t("videoRec");
    try {
      await document.fonts.ready; const L = buildLayers(), end = total() + 600, g = c.getContext("2d"), col = accent().join(); videoFrame(g, 1080, 1920, L, 0, col);
      const rec = new MediaRecorder(c.captureStream(30), { mimeType: type, videoBitsPerSecond: 12e6 }), parts = [], done = new Promise((ok, no) => { rec.onstop = ok; rec.onerror = () => no(rec.error); }); rec.ondataavailable = (e) => e.data.size && parts.push(e.data); rec.start(500);
      await new Promise((ok) => { let t0 = 0; const step = (n) => { t0 = t0 || n; const ms = n - t0; videoFrame(g, 1080, 1920, L, ms, col); ctx2.drawImage(videoFrame.src, 0, 0); pos = Math.min(ms, total()); ui(); ms < end ? requestAnimationFrame(step) : ok(); }; requestAnimationFrame(step); });
      rec.stop(); await done; download(new Blob(parts, { type: type.split(";")[0] }), `startray-${S.model}-${S.sequence}.${type.includes("mp4") ? "mp4" : "webm"}`); msg.textContent = t("videoOk"); setTimeout(() => (msg.textContent = ""), 7000);
    } catch (e) { console.error(e); msg.textContent = t("videoErr"); } finally { $("video").disabled = false; }
  }
  async function showMode(on) {
    document.body.classList.toggle("showtime", on); loop = on;
    if (on) { if ($("stage").requestFullscreen) await $("stage").requestFullscreen().catch(() => {}); play(0); } else { if (document.fullscreenElement) await document.exitFullscreen().catch(() => {}); pause(); }
  }

  // ---------- Files ----------
  const say = (m) => { $("status").textContent = m; };
  async function makeFile() { const data = buildLayers().map((c) => new Uint8Array(c.getContext("2d").getImageData(0, 0, c.width, c.height).data.buffer)); return Canim.build(data, seq()); }
  function guard() {
    if (!$("accept").checked) { say(t("needAccept")); $("accept").focus(); return false; }
    if (S.flag === "upload" && !uploaded) { say(t("needFlag")); $("flagFile").focus(); return false; }
    if (!window.CompressionStream) { say(t("noCompress")); return false; } return true;
  }
  const lock = (on) => ["autoZip", "toSd", "zip"].forEach((id) => ($(id).disabled = on));
  function download(blob, name) { const a = document.createElement("a"), u = URL.createObjectURL(blob); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 60000); }
  async function job(fn) { lock(true); say(t("building")); await new Promise((r) => setTimeout(r, 30)); try { say(await fn()); askDonation(); } catch (e) { console.error(e); say(t("err") + e.message); } finally { lock(false); } }
  async function saveToSd() {
    if (!guard()) return; let root; try { root = await window.showDirectoryPicker({ mode: "readwrite" }); } catch (e) { say(e.name === "AbortError" ? t("cancelled") : "Error: " + e.message); return; }
    job(async () => { const data = await makeFile(), dir = await (await root.getDirectoryHandle("Custom", { create: true })).getDirectoryHandle("Splashscreen", { create: true }), w = await (await dir.getFileHandle("splash.canim", { create: true })).createWritable(); await w.write(data); await w.close(); return t("savedSd"); });
  }
  const saveZip = () => guard() && job(async () => { download(MiniZip.zip([{ name: "Custom/Splashscreen/splash.canim", data: await makeFile() }]), t("fnAnim")); return t("savedZip"); });
  // ---------- Software version of the MMI ----------
  // The SD package only works on versions listed in allowed_trains.txt. Only FW_OK is tested.
  // FW_ALL: all known versions for A6 and A7 (AU57x, Taiwan: AUG11). In the car there may be a suffix such as _1.
  const FW_OK = "MHI2_ER_AU57x_K3663", FW_RE = /^MHI2_[A-Z]{2,3}_AU[A-Z]?\d{2,3}x?_[A-Z]\d{3,5}[A-Z]?(_\d{1,2})?$/;
  const FW_ALL = Object.entries({ ER_AU57x: "K3663 P3663 P3634 P3236 K2589 S2589 K2570 K2519 S2519 R5011", US_AU57x: "K3341 P3327 K3324 P3237 K0539 K0538 S0536 R6522", CN_AU57x: "K1006 P1006 K0612 P0632 P0623 S0037", JP_AU57x: "P0615 K0038", KR_AU57x: "P0901 S0035", TW_AUG11: "P0011 S0011" }).flatMap(([k, v]) => v.split(" ").map((n) => "MHI2_" + k + "_" + n));
  const fwOther = () => document.querySelector("input[name=fw]:checked").value === "other";
  const fwText = () => $("fwText").value.trim().replace(/[\s\u2010-\u2015-]+/g, "_").toUpperCase().replace(/_MU_?\d+$/, "").replace(/^(MHI2_[A-Z]+_AU[A-Z]?\d{2,3})X_/, "$1x_");
  const fwGood = () => !fwText() || FW_RE.test(fwText());
  function fwList(alle) {
    if (!alle && !fwOther()) return [FW_OK]; const own = fwText().replace(/_\d{1,2}$/, "");
    return [...new Set([...(own ? [fwText(), own] : []), ...FW_ALL])].flatMap((v) => /_[A-Z]\d+[A-Z]?$/.test(v) ? [v, v + "_1", v + "_2", v + "_3"] : [v]).filter((v, i, a) => a.indexOf(v) === i);
  }
  function fwUi() { $("fwBox").hidden = !fwOther(); $("autoHint").textContent = !fwOther() ? t("autoHint").replace("{v}", FW_OK) : !fwGood() ? "" : t(fwText() ? "autoHintOwn" : "autoHintAll").replace("{n}", FW_ALL.length).replace("{v}", fwText()); }
  function guardFw() {
    if (!guard()) return false; if (!fwOther()) return true;
    if (!fwGood()) { say(t("fwBad")); $("fwText").focus(); return false; }
    if (!$("fwRisk").checked) { say(t("fwNeed")); $("fwRisk").focus(); return false; }
    return true;
  }
  // Guide inside the SD package, in the language of the page. In English the file is called README.txt.
  const GUIDE = (reset) => ["macrayitsolutions startup animation - SD card", "=============================================", "On this card:", "  metainfo2.txt        update description (signed header from the MIB2 Toolbox, MIT licence)", "  Swdlautorun.txt      empty file: starts the update by itself after inserting the card (if supported).", "                       After the first run the script renames it to _Swdlautorun.txt.", reset ? "  macray/              script and checksums" : "  macray/              script, checksums and your splash.canim", "", "In the car (engine running outdoors, or charger connected):", "  1. Insert the card into SD1. If autostart is active, the update begins by itself.", "     Otherwise: red menu -> Software update -> SD1 -> Standard -> \"macrayitsolutions\" [Y] -> Start.", "  2. The MMI restarts a few times. Do not remove the card. If you see", "     \"Version back documentation\" -> Cancel.", reset ? "  3. After that the MMI shows its original startup screens again." : "  3. After that your new startup animation plays.", "", "Log: <card>/Log/macray_install.txt (shows what happened, in German).", "Back to the original: in StartRay, download the package under \"Back to the original\".", "Use at your own risk. Only tested on an Audi A6 C7 (MIB2 High, MHI2_ER_AU57x_K3663).", ""].join("\r\n");
  function guide(files, reset) {
    const f = files.find((x) => x.name === "macray/LIESMICH.txt"), enc = new TextEncoder();
    if (lang === "en") { f.name = "macray/README.txt"; f.data = enc.encode(GUIDE(reset)); return; }
    let x = MACRAY_DATA.readme.replace(/Zurueck zum Original:.*\n/, "Zurueck zum Original: in StartRay unter \"Zurueck zum Original\" das Paket zum Zuruecksetzen herunterladen.\n");
    if (reset) x = x.replace("3. Danach laeuft die neue Startanimation.", "3. Danach zeigt das MMI wieder seine Original-Startbilder."); f.data = enc.encode(x);
  }
  // Reset: same package, but with mode.txt = uninstall and without an animation. The script then only deletes our own splash.canim.
  function resetFiles() {
    const files = MacrayBuilder.build(new Uint8Array(1000), { version: MacrayBuilder.defaultVersion() + 1 }).filter((f) => f.name !== "macray/splash.canim"), set = (n, d) => { const f = files.find((x) => x.name === n); if (!f) throw new Error(n); f.data = d; }, enc = (x) => new TextEncoder().encode(x);
    set("macray/mode.txt", enc("uninstall\n")); set("macray/allowed_trains.txt", enc((fwGood() ? fwList(true) : FW_ALL).join("\n") + "\n")); guide(files, true); return files;
  }
  function saveReset() { try { download(MiniZip.zip(resetFiles()), t("fnReset")); $("resetStatus").textContent = t("resetDone"); } catch (e) { console.error(e); $("resetStatus").textContent = t("err") + e.message; } }
  const saveAuto = () => guardFw() && job(async () => { if (!window.MacrayBuilder || !window.MACRAY_DATA) throw new Error("installer_data.js / macray_browser.js missing"); const files = MacrayBuilder.build(await makeFile()), list = files.find((f) => f.name === "macray/allowed_trains.txt"); if (!list) throw new Error("allowed_trains.txt"); list.data = new TextEncoder().encode(fwList().join("\n") + "\n"); guide(files, false); download(MiniZip.zip(files), t("fnAuto") + (!fwOther() ? "K3663" : fwText() ? fwText().split("_").slice(3).join("_") : t("fnAll")) + ".zip"); return t("savedAuto"); });

  // ---------- Headlight flash and support ----------
  const isPh = (m) => /YOURNAME|YOUR_LINK/i.test([m.url, m.iban].join(" "));
  const methods = () => (cfg.DONATE_METHODS || []).filter((m) => !isPh(m)), AMTS = cfg.DONATE_AMOUNTS || [3, 5, 10, 20]; let amount = AMTS[1] || 5, flashLayer = null, hupeRaf = 0, hupeTimer = 0;
  function drawHupe(a) { [[$("hupe"), 158, 118], [$("donCar"), 62, 300]].forEach(([c, y, h]) => { const g = c.getContext("2d"); g.globalAlpha = 1; g.drawImage(getHero(), 0, -y); if (a > 0 && flashLayer) { g.globalAlpha = Math.min(1, a); g.drawImage(flashLayer, 0, -y); g.globalAlpha = 1; } }); }
  function lazyHupe() { clearTimeout(hupeTimer); hupeTimer = setTimeout(() => { flashLayer = null; drawHupe(0); }, 250); }
  function honk(n) {   // flashes n times, as if the car said thank you
    if (!flashLayer) flashLayer = lights("high"); cancelAnimationFrame(hupeRaf); if (rm) { drawHupe(1); clearTimeout(hupeTimer); hupeTimer = setTimeout(() => drawHupe(0), 900); return; }
    let t0 = 0; const per = 430, step = (now) => { t0 = t0 || now; const ms = now - t0, k = ms % per; if (ms >= n * per) { drawHupe(0); return; } drawHupe(k < 70 ? k / 70 : k < 190 ? 1 : Math.max(0, 1 - (k - 190) / 170)); hupeRaf = requestAnimationFrame(step); }; hupeRaf = requestAnimationFrame(step);
  }
  function copyText(txt, btn) {
    const done = () => { btn.textContent = t("donCopied"); setTimeout(() => (btn.textContent = t("donCopy")), 1400); };
    const old = () => { const a = mk("textarea"); a.value = txt; btn.parentNode.appendChild(a); a.select(); let ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); if (ok) done(); };
    navigator.clipboard && window.isSecureContext ? navigator.clipboard.writeText(txt).then(done, old) : old();
  }
  function buildDonation(box) {
    box.innerHTML = ""; const list = methods(), host = box.closest("[data-don]"); document.querySelectorAll("[data-don]").forEach((e) => { if (e.tagName !== "DIALOG") e.hidden = !list.length; }); if (!list.length || !host) return;
    const amts = mk("div", "amts"), tier = mk("p", "tier"), own = mk("input", "donCustom"), via = mk("div", "via"), upd = [], note = mk("p", "hint", t("donNote")); amts.setAttribute("role", "group"); amts.setAttribute("aria-label", t("donPick"));
    own.type = "number"; own.min = 1; own.max = 500; own.step = 1; own.inputMode = "numeric"; own.placeholder = t("donCustom"); own.setAttribute("aria-label", t("donCustom"));
    const set = (v, typed, blink) => { amount = Math.min(500, Math.max(1, Math.round(Number(v) || 1))); amts.querySelectorAll("button").forEach((b) => b.setAttribute("aria-pressed", String(!typed && +b.dataset.v === amount))); if (!typed) own.value = ""; const d = (cfg.DONATE_TIERS || {})[amount]; tier.textContent = d ? d[lang] || d.de : ""; upd.forEach((f) => f()); if (blink) honk(Math.min(4, 1 + AMTS.filter((a) => a < amount).length)); };
    AMTS.forEach((a) => { const b = mk("button", "amt", lang === "en" ? "€" + a : a + " €"); b.type = "button"; b.dataset.v = a; b.onclick = () => set(a, false, true); amts.appendChild(b); });
    own.oninput = () => { if (own.value !== "") set(own.value, true); }; own.onchange = () => own.value !== "" && honk(2);
    const dev = list.some(isPh), hint = mk("p", "hint"); hint.setAttribute("role", "status");
    list.forEach((m) => {
      const label = (lang === "en" && m.labelEn) || m.label || m.id, ph = isPh(m);
      if (m.iban) {
        const b = mk("button", "donbtn", label), d = mk("div", "ibanBox"); b.type = "button"; d.hidden = true; b.setAttribute("aria-expanded", "false"); b.onclick = () => { if (ph) { hint.textContent = t("donDev"); return; } d.hidden = !d.hidden; b.setAttribute("aria-expanded", String(!d.hidden)); };
        const row = (k, v) => { const r = mk("div", "ibanRow"), c = mk("button", "copy", t("donCopy")); c.type = "button"; c.onclick = () => copyText(v, c); r.append(mk("span", null, k), mk("code", null, v), c); return r; };
        upd.push(() => { d.innerHTML = ""; d.append(row("IBAN", m.iban), ...(m.bic ? [row("BIC", m.bic)] : []), row(t("donHolder"), m.holder || ""), row(t("donRef"), (m.reference || "StartRay") + " " + amount + " EUR")); }); via.append(b, d); return;
      }
      const a = mk(ph ? "button" : "a", "donbtn"); a.dataset.name = label; const fixed = !String(m.url).includes("{amount}"); if (ph) { a.type = "button"; a.onclick = () => { hint.textContent = t("donDev"); }; } else { a.target = "_blank"; a.rel = "noopener noreferrer"; }
      upd.push(() => { a.textContent = fixed ? (m.id === "bmc" ? t("donCoffee") : via.firstChild === a ? t("donOn").replace("{method}", label) : label) : t("donWith").replace("{amount}", amount).replace("{method}", label); if (!ph) a.href = String(m.url).replace("{amount}", amount); }); via.appendChild(a);
    });
    const waehlbar = list.some((m) => m.iban || String(m.url).includes("{amount}")); [amts, tier, own].forEach((e) => (e.hidden = !waehlbar));   // without an amount in the link, it is chosen on the provider's page
    if (!waehlbar) { via.classList.add("solo"); via.addEventListener("pointerenter", () => honk(2)); note.textContent = t("donNoteOut").replace("{method}", via.firstChild.dataset.name); }
    box.append(amts, tier, own, via, note, hint); if (dev) hint.textContent = ""; set(amount);
  }
  function askDonation() { if (!methods().length) return; buildDonation($("donDlgBox")); setTimeout(() => { if (document.querySelector("dialog[open]")) return; $("donate").showModal(); drawHupe(0); honk(2); }, 700); }

  // ---------- List and reports ----------
  let compat = [];
  function renderCompat() { const tb = $("compat"), st = { ok: t("stOk"), partial: t("stPartial"), fail: t("stFail"), new: t("stNew") }; tb.innerHTML = ""; for (const c of [...compat, { model: t("fwRest57"), unit: "MIB2 High", firmware: "MHI2_…_AU57x_…", status: "new" }, { model: t("fwRest"), unit: "MIB2 High", firmware: "MHI2_…_AU…", status: "new" }]) { const tr = mk("tr"); [c.model, c.unit, c.firmware, st[c.status] || c.status].forEach((v) => tr.appendChild(mk("td", null, v))); tb.appendChild(tr); } }
  async function loadCompat() { try { compat = window.STARTRAY_COMPAT || await (await fetch("compat.json", { cache: "no-store" })).json(); } catch (e) { compat = []; } renderCompat(); }
  async function sendReport(ev) {
    ev.preventDefault(); const b = { model: $("rModel").value, year: $("rYear").value, firmware: $("rFw").value, result: $("rResult").value, comment: $("rComment").value, email: $("rEmail").value, website: $("rWeb").value };
    if (!cfg.REPORT_URL && cfg.GITHUB) {   // report as a GitHub issue, it is only submitted there
      const res = { ok: t("resOk"), partial: t("resPartial"), fail: t("resFail") }[b.result], txt = [[t("rModel"), b.model], [t("rYear"), b.year], [t("rFw"), b.firmware], [t("rResult"), res], [t("rComment"), b.comment]].map((x) => "**" + x[0] + ":** " + x[1]).join("\n");
      window.open("https://github.com/" + cfg.GITHUB + "/issues/new?title=" + encodeURIComponent("Test: " + b.model + ", " + b.firmware) + "&body=" + encodeURIComponent(txt), "_blank", "noopener"); $("repStatus").textContent = t("repGit"); return;
    }
    try { if (!cfg.REPORT_URL) throw new Error("no url"); const r = await fetch(cfg.REPORT_URL, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(b) }); const j = r.ok ? await r.json() : null; if (!j || !j.ok) throw new Error("http " + r.status); $("repStatus").textContent = t("repThanks"); $("repForm").reset(); setTimeout(() => $("report").close(), 1600); }
    catch (e) { $("repStatus").textContent = t(cfg.REPORT_URL ? "repErr" : "repMail"); const res = { ok: t("resOk"), partial: t("resPartial"), fail: t("resFail") }[b.result], txt = [[t("rModel"), b.model], [t("rYear"), b.year], [t("rFw"), b.firmware], [t("rResult"), res], [t("rComment"), b.comment]].map((x) => x.join(": ")).join("\n"); location.href = "mailto:" + (cfg.REPORT_EMAIL || "") + "?subject=" + encodeURIComponent("StartRay: " + t("repTitle")) + "&body=" + encodeURIComponent(txt); }
  }

  // ---------- Build the control panel ----------
  const nm = (f) => (lang === "en" && f.en) || f.name;
  function buildPaints() {
    const box = $("paints"); box.innerHTML = "";
    PAINTS.forEach(([c, de, en]) => { const b = mk("button", "chip"); b.type = "button"; b.style.setProperty("--c", c); b.dataset.c = c; const n = lang === "en" ? en : de; b.title = n; b.setAttribute("aria-label", n); b.onclick = () => setColor(c); box.appendChild(b); });
    const l = mk("label", "chip own"), i = mk("input"); i.type = "color"; i.id = "color"; i.value = S.color; i.setAttribute("aria-label", t("ownColor")); l.title = t("ownColor"); i.oninput = () => setColor(i.value); l.appendChild(i); box.appendChild(l); markPaint();
  }
  function markPaint() { let hit = false; document.querySelectorAll("#paints button").forEach((b) => { const on = b.dataset.c === S.color; hit = hit || on; b.setAttribute("aria-pressed", String(on)); }); const o = document.querySelector(".chip.own"); o.classList.toggle("on", !hit); o.style.setProperty("--c", S.color); }
  function setColor(c) { S.color = c; markPaint(); changed(); }
  const ICON = { none: "M5 5l14 14M19 5L5 19", upload: "M12 16V5M7.5 9.5 12 5l4.5 4.5M5 19h14" };
  function buildFlags() {
    const box = $("flags"), keys = Object.keys(Flags.DEFS).sort((a, b) => nm(Flags.DEFS[a]).localeCompare(nm(Flags.DEFS[b]), lang)); box.innerHTML = "";
    for (const k of ["none", "upload"].concat(keys)) {
      const b = mk("button", "flagbtn"), d = Flags.DEFS[k], name = d ? nm(d) : t(k === "none" ? "flagNone" : "flagUpload"); b.type = "button"; b.setAttribute("role", "option"); b.dataset.k = k; b.dataset.s = (d ? d.name + " " + d.en + " " + k : name).toLowerCase(); b.setAttribute("aria-selected", String(k === S.flag));
      if (d) b.appendChild(U.cv(132, 88, (g) => Flags.paint(g, k, 132, 88))); else { const i = mk("i"); i.innerHTML = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${ICON[k]}"/></svg>`; b.appendChild(i); }
      b.appendChild(mk("span", null, name)); b.onclick = () => setFlag(k); box.appendChild(b);
    }
    filterFlags();
  }
  function filterFlags() { const q = $("flagSearch").value.trim().toLowerCase(); document.querySelectorAll(".flagbtn").forEach((b) => (b.hidden = !!q && !b.dataset.s.includes(q))); }
  function setFlag(k) { S.flag = k; document.querySelectorAll(".flagbtn").forEach((b) => b.setAttribute("aria-selected", String(b.dataset.k === k))); $("uploadBox").hidden = k !== "upload"; changed(); if (k === "upload" && !uploaded) $("flagFile").click(); }
  function buildSeqs() {
    const box = $("seqs"); box.innerHTML = "";
    Object.keys(Anims.SEQ).forEach((k) => { const b = mk("button", "seq"), i = mk("img"); b.type = "button"; b.dataset.k = k; i.src = src("assets/seq/" + k + (k === "welcome" && lang === "de" ? "-de" : "") + ".jpg"); i.alt = ""; i.width = 240; i.height = 144; b.append(i, mk("span", null, t("sq_" + k)), mk("small", null, t("sd_" + k))); b.setAttribute("aria-pressed", String(k === S.sequence)); b.onclick = () => setSeq(k); box.appendChild(b); });
  }
  function setSeq(k) { S.sequence = k; document.querySelectorAll(".seq").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === k))); $("greetBox").hidden = k !== "welcome"; dirty = true; setTimeout(() => play(0), 20); }
  function plateLook() { const a = $("country").value.trim().toUpperCase(); $("plateBox").classList.toggle("at", a === "A"); }
  const HELLO = { de: "Willkommen", en: "Welcome" };
  function applyLang() {
    if (Object.values(HELLO).includes($("greet1").value) && $("greet1").value !== HELLO[lang]) { $("greet1").value = HELLO[lang]; dirty = true; }
    document.title = t("pageTitle");
    ["sline", "quattro"].forEach((k) => { document.querySelector(`input[name=badge][value=${k}]`).closest("label").hidden = !BADGES.includes(k); });
    document.querySelector("[data-legal=imprint]").hidden = !!window.STARTRAY_FILE && !cfg.OWNER_NAME;   // StartRay.html is a program on your own device, not a website
    $("openReport").hidden = !cfg.REPORT_URL && !cfg.REPORT_EMAIL && !cfg.GITHUB; const viaGit = !cfg.REPORT_URL && !!cfg.GITHUB; $("rEmailBox").hidden = viaGit; $("rPrivacy").textContent = t(viaGit ? "rGithub" : "rPrivacy"); fwUi();
    lampChoice();
    document.documentElement.lang = lang; document.querySelectorAll("[data-i18n]").forEach((e) => (e.textContent = t(e.dataset.i18n))); document.querySelectorAll("[data-i18n-aria]").forEach((e) => e.setAttribute("aria-label", t(e.dataset.i18nAria))); document.querySelectorAll("[data-i18n-ph]").forEach((e) => (e.placeholder = t(e.dataset.i18nPh)));
    document.querySelectorAll("[data-lang]").forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.lang === lang))); $("seek").setAttribute("aria-label", t("seek")); cvs.setAttribute("aria-label", t("play"));
    buildPaints(); buildFlags(); buildSeqs(); renderCompat(); buildDonation($("donBox")); ui();
  }

  // ---------- Start ----------
  async function init() {
    try { lang = localStorage.getItem("anim_lang"); } catch (e) {} if (!window.I18N[lang]) lang = (navigator.language || "de").startsWith("de") ? "de" : "en";
    $("year").textContent = "StartRay " + VER + ", © " + new Date().getFullYear();
    // dialogs first: imprint and report also work if an image is missing
    $("donNo").onclick = () => $("donate").close(); $("resetBtn").onclick = saveReset; document.querySelectorAll("input[name=fw]").forEach((r) => r.addEventListener("change", fwUi)); $("fwText").oninput = fwUi; $("openReport").onclick = () => { if (!$("rFw").value && fwOther() && fwGood()) $("rFw").value = fwText(); $("repStatus").textContent = ""; $("report").showModal(); }; $("repClose").onclick = () => $("report").close(); $("repForm").onsubmit = sendReport;
    document.querySelectorAll("[data-legal]").forEach((b) => (b.onclick = () => { $("legalBody").innerHTML = window.LEGAL[lang][b.dataset.legal](cfg); $("legal").showModal(); })); $("legalClose").onclick = () => $("legal").close();
    document.querySelectorAll("dialog").forEach((d) => d.addEventListener("click", (e) => { if (e.target === d) d.close(); }));
    document.querySelectorAll("[data-lang]").forEach((b) => (b.onclick = () => { lang = b.dataset.lang; try { localStorage.setItem("anim_lang", lang); } catch (e) {} applyLang(); }));
    // after a reload the browser restores old inputs: match selection and image
    document.querySelectorAll(".panel input[type=radio]").forEach((r) => { if (r.checked && r.name in S && r.name !== "grille") S[r.name] = r.value; });
    if (S.badge === "own") { S.badge = "none"; document.querySelector("input[name=badge][value=none]").checked = true; }   // the custom image is gone after a reload
    await Promise.all(BADGES.map(async (k) => { badgeImg[k] = await loadImg(src("assets/badge_" + k + ".png")).catch(() => null); }));
    Flags.setSprite(...(await Promise.all(["assets/emblems.webp", "assets/eagle_wide.webp"].map((f) => loadImg(src(f)).catch(() => null))))); applyLang(); loadCompat(); tintPage(); plateLook();
    await Promise.all(['600 40px Plate', '700 40px Saira', '500 40px Saira'].map((f) => document.fonts.load(f, "AÖŠ1").catch(() => {})));
    lampChoice(); try { await loadModel(); } catch (e) { if (S.model === "a6" && !xen()) throw e; S.headlights = "led"; S.model = "a6"; lampChoice(); await loadModel(); say(t("modelErr")); }
    document.querySelectorAll(".panel input[type=radio]:not([name=fw])").forEach((r) => (r.onchange = async () => {
      const n = r.name, was = { model: S.model, headlights: S.headlights }; S[n] = r.value;
      if (n === "model" || n === "headlights") { lampChoice(); try { await loadModel(); $("stageMsg").textContent = ""; } catch (e) { Object.assign(S, was); lampChoice(); $("stageMsg").textContent = t("modelErr"); return; } }
      if (n === "badge") { $("badgeBox").hidden = r.value !== "own"; if (r.value === "own" && !ownBadge) $("badgeFile").click(); }
      changed(n === "headlights" ? "light" : ["badge", "ringLook", "acc", "seats", "grille"].includes(n) ? "text" : "");
    }));
    ["country", "plateText"].forEach((id) => ($(id).oninput = () => { plateLook(); if (id === "country") { const c = $("country").value.trim().toUpperCase(); $("euStars").checked = EU.includes(c); } changed("text"); })); ["plateOn", "euStars"].forEach((id) => ($(id).onchange = () => changed("text")));
    ["greet1", "greet2"].forEach((id) => ($(id).onchange = () => { dirty = true; play(0); })); $("animStyle").onchange = () => { dirty = true; changed("light"); };
    $("flagSearch").oninput = filterFlags;
    $("flagFile").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f); try { uploaded = await loadImg(u); $("stageMsg").textContent = ""; changed(); } catch (x) { $("stageMsg").textContent = t("flagErr"); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); } };
    $("badgeFile").onchange = async (e) => { const f = e.target.files[0]; if (!f) return; const u = URL.createObjectURL(f); try { ownBadge = trim(await loadImg(u)); $("stageMsg").textContent = ""; changed("text"); } catch (x) { $("stageMsg").textContent = t("flagErr"); } finally { setTimeout(() => URL.revokeObjectURL(u), 1000); } };
    $("play").onclick = () => (playing ? pause() : play()); $("bigPlay").onclick = () => (playing ? pause() : play(0));
    $("seek").oninput = () => { playing = false; cancelAnimationFrame(raf); const L = buildLayers(); pos = $("seek").value / 1000 * total(); Anims.draw(ctx2, L, seq(), pos); ui(); };
    $("video").onclick = saveVideo; $("show").onclick = () => showMode(true); document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement && document.body.classList.contains("showtime")) showMode(false); }); document.addEventListener("keydown", (e) => { if (e.key === "Escape" && document.body.classList.contains("showtime")) showMode(false); }); $("stage").addEventListener("dblclick", () => document.body.classList.contains("showtime") && showMode(false));
    $("toSd").onclick = saveToSd; $("zip").onclick = saveZip; $("autoZip").onclick = saveAuto; $("toSd").hidden = !window.showDirectoryPicker;
    changed(); if (!rm && !/[?&]still/.test(location.search)) play(1250);
  }
  window.StartRay = { state: S, set: async (o) => { Object.assign(S, o); lampChoice(); await loadModel(); hero = null; dirty = true; tintPage(); }, loadModel, buildLayers, still, getHero, sheet: () => { hero = null; dirty = true; }, videoFrame, accent, total };   // for tests and tools
  init().catch((e) => { console.error(e); $("stageMsg").textContent = t("err") + e.message; });
})();

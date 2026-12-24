// flags.js - flags as drawing instructions.
// Basic idea: the colour areas cover the whole selected surface (entire car or bonnet only),
// coats of arms and symbols stay undistorted and sit on the bonnet ("focus").
// Emblems: assets/emblems.webp, derived from flag-icons (MIT, (c) 2013 Panayiotis Lipiridis), see docs/THIRD_PARTY.md
(function (root) {
  "use strict";
  // emblem in the sprite: [x, y, width, height, centreX, centreY, height relative to the flag]
  const EMB = { AL: [0, 0, 217, 232, 0.5, 0.5, 0.6167], XK: [220, 0, 255, 232, 0.5, 0.4954, 0.6892], ME: [478, 0, 201, 232, 0.4981, 0.5021, 0.6508], RS: [682, 0, 117, 232, 0.3519, 0.4587, 0.7558], HR: [802, 0, 176, 232, 0.5, 0.4471, 0.6225], SI: [981, 0, 207, 232, 0.2462, 0.3187, 0.3358], MD: [1191, 0, 232, 232, 0.4813, 0.4988, 0.6625], CY: [0, 235, 283, 232, 0.5038, 0.495, 0.6767], MT: [286, 235, 232, 232, 0.2528, 0.3346, 0.4608], ES: [521, 235, 231, 232, 0.3222, 0.5, 0.385], PT: [755, 235, 231, 232, 0.3997, 0.5004, 0.4542], SK: [989, 235, 186, 232, 0.3641, 0.5, 0.55], AD: [1178, 235, 215, 232, 0.5, 0.5, 0.4367], LI: [0, 470, 266, 232, 0.2772, 0.2362, 0.3042], SM: [269, 470, 242, 232, 0.4956, 0.4858, 0.5683], MX: [514, 470, 256, 232, 0.5, 0.5, 0.3067], EG: [773, 470, 172, 232, 0.5, 0.5, 0.3217], AR: [948, 470, 232, 232, 0.5, 0.5, 0.285], LB: [1183, 470, 255, 232, 0.5053, 0.5025, 0.5033], VN: [0, 705, 233, 232, 0.5053, 0.4642, 0.5667], KR: [236, 705, 298, 232, 0.4997, 0.5004, 0.8142], TN: [537, 705, 232, 232, 0.4991, 0.4988, 0.5058], DZ: [772, 705, 220, 232, 0.4903, 0.5, 0.505], MA: [995, 705, 244, 232, 0.5, 0.4846, 0.3042], PK: [1242, 705, 227, 232, 0.515, 0.5038, 0.4692], AZ: [0, 940, 308, 232, 0.5125, 0.5, 0.305], IN: [311, 940, 232, 232, 0.5, 0.5, 0.2717], IL: [546, 940, 230, 232, 0.4916, 0.4721, 0.4442], TR: [779, 940, 311, 232, 0.4644, 0.5, 0.505], CN: [1093, 940, 285, 232, 0.28, 0.2762, 0.4492], CA: [0, 1175, 215, 232, 0.5, 0.4888, 0.5858], CH: [218, 1175, 232, 232, 0.5, 0.5, 0.63], JP: [453, 1175, 232, 232, 0.5, 0.5, 0.6267], BR: [688, 1175, 340, 221, 0.5, 0.5, 0.8217] };
  const rect = (g, c, x, y, w, h) => { g.fillStyle = c; g.fillRect(x, y, w, h); };
  const poly = (g, c, pts) => { g.fillStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y))); g.closePath(); g.fill(); };
  const disc = (g, c, x, y, r) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); };
  const star = (g, cx, cy, r, c, n = 5, inner = 0.382, rot = -Math.PI / 2) => { g.fillStyle = c; g.beginPath(); for (let i = 0; i < n * 2; i++) { const a = rot + i * Math.PI / n, q = i % 2 ? r * inner : r; g.lineTo(cx + q * Math.cos(a), cy + q * Math.sin(a)); } g.closePath(); g.fill(); };
  // stripes: H horizontal, V vertical, optionally with weights
  const H = (cols, wt) => (g, w, h) => { const s = (wt || cols).reduce((a, b, i) => a + (wt ? wt[i] : 1), 0); let y = 0; cols.forEach((c, i) => { const d = h * (wt ? wt[i] : 1) / s; rect(g, c, 0, y, w, d + 1); y += d; }); };
  const V = (cols, wt) => (g, w, h) => { const s = (wt || cols).reduce((a, b, i) => a + (wt ? wt[i] : 1), 0); let x = 0; cols.forEach((c, i) => { const d = w * (wt ? wt[i] : 1) / s; rect(g, c, x, 0, d + 1, h); x += d; }); };
  const S = (c) => (g, w, h) => rect(g, c, 0, 0, w, h);
  // cross flags: the horizontal bar runs through the focus so that the cross stays visible on the car
  const nordic = (bg, cross, inner) => (g, w, h, f) => { const x = w * 0.36, t = f.s * 0.25, u = f.s * 0.125; rect(g, bg, 0, 0, w, h); rect(g, cross, 0, f.y - t / 2, w, t); rect(g, cross, x - t / 2, 0, t, h); if (inner) { rect(g, inner, 0, f.y - u / 2, w, u); rect(g, inner, x - u / 2, 0, u, h); } };
  function jack(g, w, h, f) {   // Union Jack with offset red bars
    const cx = f.x, cy = f.y, s = f.s, R = "#C8102E";
    rect(g, "#012169", 0, 0, w, h); g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip();
    const arms = [[0, 0, 1], [w, 0, 1], [w, h, 1], [0, h, 1]];
    for (const [x, y] of arms) { const l = Math.hypot(x - cx, y - cy) || 1, nx = -(y - cy) / l, ny = (x - cx) / l, a = s * 0.1, ex = cx + (x - cx) * 1.3, ey = cy + (y - cy) * 1.3;
      poly(g, "#fff", [[cx + nx * a, cy + ny * a], [ex + nx * a, ey + ny * a], [ex - nx * a, ey - ny * a], [cx - nx * a, cy - ny * a]]); }
    for (const [x, y] of arms) { const l = Math.hypot(x - cx, y - cy) || 1, nx = -(y - cy) / l, ny = (x - cx) / l, a = -s * 0.066, ex = cx + (x - cx) * 1.3, ey = cy + (y - cy) * 1.3;
      poly(g, R, [[cx, cy], [ex, ey], [ex + nx * a, ey + ny * a], [cx + nx * a, cy + ny * a]]); }
    rect(g, "#fff", cx - s / 6, 0, s / 3, h); rect(g, "#fff", 0, cy - s / 6, w, s / 3); rect(g, R, cx - s / 10, 0, s / 5, h); rect(g, R, 0, cy - s / 10, w, s / 5); g.restore();
  }
  // Kosovo on the car: the map lies across the bonnet and the six stars follow its rear edge. Outline derived from flag-icons, 1000 x 1000
  const KOSOVO = new Path2D("M465 0l-19 3 2 15-38-6-3 10-21 18-46 0-4 5 13 10-4 13 29 11-1 13 12 7 8 18-4 13-19 6 2 6 8 3-4 10 6 9-17 8-4 12-12 3-9-7-7 1-11 12-9 22-13-8-16 15 0 9-7 8 7 2 7 17 17 9-2 5-9 1-4 7-17 2-24 24-22-10-21 9-13-2-13 12-11-5-17 8-13 18-9 2 3 12-7-3-4 14-28 1-46-20-42 22-4 7 5 5-1 10-9 2 15 23 27 2 34 18-20 25 7 29-5 17 11 16 38 19 9 22 7 8-3 7 16 14 4 12-11 12 19 14 2 18-6 5 5 6 1 10 8 3 18-2 8 6 17-9 9 8-1 5 23 7 5 10 26 8 11 9 29 36 10 36 14 26-5 11 4 8-6 10 21 28 9 37 8 12-4 25-23 15 10 30 15 16 20-16 10 3 4 9 29-14 2-9 26-22-17-16 6-11-10-18 0-29 9-12-4-7 19-22 21-1 10-10 21 2 15-14 3-8 14-7 14 0 31-11 20-20 23-17 7-1 28 8 6 17 20 29-2 13 6 12 26 1 13-6 4-8 5 9 7-5-14-24 11-12-1-7 10-13 0-11 7-1 21-29 12-1 20 13 2-9-7-9 7-10-3-4 13 2 4-8 20 6 11 23 24-7 7-8-12-21-2-11-14 4-9-16 6-16-3-12 24 2 1-6 6-6 7 0 6 6 11-6 12-23-6-2 0-8-9-17 12-8 18-24 6-2 4-10 8 3-7-21 31-10-2-7 4-8-11-19 8-3 7-21 18-7-2-6-9-5-2-11-7-4-2-11-43 11-1 9-6 4-8-6-5-19-8 4-14-3-9-5 6-11-19-11-7 6-7-2-10 3-22-14-7 7-10-11-29 6-5-10 15-12-5-4 3-5-3-6 3-6 9-2-4-13 5-15 7-2 0-14-7-4-18 6-14-2-9-7 2-6-7-9-20-2-11 8-6-3-1-10-9-7-13-24 6-17-5-22-16-12-7 8 2 7-8 5-11-9 3-12-8-3-3-22-5-6 5-13-5-18-15 3-14-16-4 5 2 7-17 6-14-17-14-5-16 4-5 7-9 0-15-18-10 1-13-15-11 2-5-7-8 4-4-9 13-6-7-7 2-4 11-4 12 5-6-16z");
  function kosovo(g, w, f) {
    g.save(); g.translate(w / 2 - 150, f.y - 28); g.scale(0.3, 0.082); g.fillStyle = "#D0A650"; g.fill(KOSOVO); g.restore();   // 300 x 82
    for (let i = 0; i < 6; i++) { const q = i - 2.5; g.save(); g.translate(w / 2 + q * 89, f.y - 42 + q * q * 6.3); g.scale(1.2, 1); star(g, 0, 0, 13.5, "#fff"); g.restore(); }
  }
  const F = {};
  const add = (k, de, en, bg, emb, opt) => { F[k] = Object.assign({ name: de, en, bg, emb: emb ? EMB[k] : null }, opt || {}); };
  // --- Balkans / South-East Europe ---
  add("AL", "Albanien", "Albania", S("#E41E20"), 1, { wide: 430 });   // eagle stretched across the whole bonnet on the car
  add("XK", "Kosovo", "Kosovo", S("#244AA5"), 1, { car: kosovo });   // map and stars stretched across the whole bonnet on the car
  add("BA", "Bosnien und Herzegowina", "Bosnia and Herzegovina", (g, w, h) => { const X = (u) => u * w / 2; rect(g, "#002395", 0, 0, w, h); poly(g, "#FECB00", [[X(0.53), 0], [X(1.53), 0], [X(1.53), h]]);
    for (let i = 0; i < 9; i++) star(g, X(0.4 + i * 0.125), h * i * 0.125, h * 0.072, "#fff"); });
  add("MK", "Nordmazedonien", "North Macedonia", (g, w, h, f) => { rect(g, "#D20000", 0, 0, w, h); const { x, y, s } = f, Y = "#FFE600", a = w * 0.05, b = s * 0.1;
    for (const [p, q] of [[[0, 0], [a * 1.8, 0]], [[w, 0], [w - a * 1.8, 0]], [[0, h], [a * 1.8, h]], [[w, h], [w - a * 1.8, h]], [[0, y - b], [0, y + b]], [[w, y - b], [w, y + b]], [[x - a, 0], [x + a, 0]], [[x - a, h], [x + a, h]]]) poly(g, Y, [[x, y], p, q]);
    disc(g, "#D20000", x, y, s * 0.2); disc(g, Y, x, y, s * 0.16); });
  add("ME", "Montenegro", "Montenegro", (g, w, h) => { const b = h * 0.05; rect(g, "#D4AF37", 0, 0, w, h); rect(g, "#C40308", b, b, w - 2 * b, h - 2 * b); }, 1);
  add("RS", "Serbien", "Serbia", H(["#C6363C", "#0C4076", "#fff"]), 1);
  add("HR", "Kroatien", "Croatia", H(["#FF0000", "#fff", "#171796"]), 1);
  add("SI", "Slowenien", "Slovenia", H(["#fff", "#005DA4", "#ED1C24"]), 1);
  add("GR", "Griechenland", "Greece", (g, w, h) => { const s = h / 9, B = "#0D5EAF"; for (let i = 0; i < 9; i++) rect(g, i % 2 ? "#fff" : B, 0, i * s, w, s + 1); rect(g, B, 0, 0, s * 5, s * 5); rect(g, "#fff", s * 2, 0, s, s * 5); rect(g, "#fff", 0, s * 2, s * 5, s); });
  add("BG", "Bulgarien", "Bulgaria", H(["#fff", "#00966E", "#D62612"]));
  add("RO", "Rumänien", "Romania", V(["#002B7F", "#FCD116", "#CE1126"]));
  add("MD", "Moldau", "Moldova", V(["#003DA5", "#FFD200", "#CC092F"]), 1);
  add("TR", "Türkei", "Türkiye", S("#E30A17"), 1);
  add("CY", "Zypern", "Cyprus", S("#fff"), 1);
  add("MT", "Malta", "Malta", V(["#fff", "#CF142B"]), 1);
  // --- Western and Central Europe ---
  add("AT", "Österreich", "Austria", H(["#C8102E", "#fff", "#C8102E"]));
  add("DE", "Deutschland", "Germany", H(["#000", "#DD0000", "#FFCC00"]));
  add("CH", "Schweiz", "Switzerland", S("#DA291C"), 1);
  add("LI", "Liechtenstein", "Liechtenstein", H(["#002B7F", "#CE1126"]), 1);
  add("IT", "Italien", "Italy", V(["#008C45", "#F4F5F0", "#CD212A"]));
  add("SM", "San Marino", "San Marino", H(["#fff", "#5EB6E4"]), 1);
  add("FR", "Frankreich", "France", V(["#000091", "#fff", "#E1000F"]));
  add("ES", "Spanien", "Spain", H(["#AA151B", "#F1BF00", "#AA151B"], [1, 2, 1]), 1);
  add("AD", "Andorra", "Andorra", V(["#10069F", "#FEDD00", "#D50032"], [8, 9, 8]), 1);
  add("PT", "Portugal", "Portugal", V(["#046A38", "#DA291C"], [2, 3]), 1);
  add("NL", "Niederlande", "Netherlands", H(["#AE1C28", "#fff", "#21468B"]));
  add("BE", "Belgien", "Belgium", V(["#000", "#FDDA24", "#EF3340"]));
  add("LU", "Luxemburg", "Luxembourg", H(["#ED2939", "#fff", "#00A1DE"]));
  add("GB", "Vereinigtes Königreich", "United Kingdom", jack);
  add("IE", "Irland", "Ireland", V(["#169B62", "#fff", "#FF883E"]));
  add("PL", "Polen", "Poland", H(["#fff", "#DC143C"]));
  add("CZ", "Tschechien", "Czechia", (g, w, h) => { H(["#fff", "#D7141A"])(g, w, h); poly(g, "#11457E", [[0, 0], [w * 0.44, h / 2], [0, h]]); });
  add("SK", "Slowakei", "Slovakia", H(["#fff", "#0B4EA2", "#EE1C25"]), 1);
  add("HU", "Ungarn", "Hungary", H(["#CE2939", "#fff", "#477050"]));
  add("DK", "Dänemark", "Denmark", nordic("#C8102E", "#fff"));
  add("SE", "Schweden", "Sweden", nordic("#006AA7", "#FECC02"));
  add("NO", "Norwegen", "Norway", nordic("#BA0C2F", "#fff", "#00205B"));
  add("FI", "Finnland", "Finland", nordic("#fff", "#002F6C"));
  add("IS", "Island", "Iceland", nordic("#02529C", "#fff", "#DC1E35"));
  add("EE", "Estland", "Estonia", H(["#0072CE", "#000", "#fff"]));
  add("LV", "Lettland", "Latvia", H(["#9E3039", "#fff", "#9E3039"], [2, 1, 2]));
  add("LT", "Litauen", "Lithuania", H(["#FDB913", "#006A44", "#C1272D"]));
  add("UA", "Ukraine", "Ukraine", H(["#0057B7", "#FFD700"]));
  add("BY", "Belarus (ohne Ornament)", "Belarus (no ornament)", H(["#C8313E", "#4AA657"], [2, 1]));
  add("RU", "Russland", "Russia", H(["#fff", "#0039A6", "#D52B1E"]));
  add("GE", "Georgien", "Georgia", (g, w, h, f) => { const { x, y, s } = f, R = "#FF0000", t = s * 0.2, a = s * 0.05, b = s * 0.17; rect(g, "#fff", 0, 0, w, h); rect(g, R, x - t / 2, 0, t, h); rect(g, R, 0, y - t / 2, w, t);
    for (const i of [-1, 1]) for (const cy of [y - s * 0.3, y + s * 0.3]) for (const cx of [x + i * s * 0.42]) { rect(g, R, cx - a, cy - b, 2 * a, 2 * b); rect(g, R, cx - b, cy - a, 2 * b, 2 * a); } });
  add("AM", "Armenien", "Armenia", H(["#D90012", "#0033A0", "#F2A800"]));
  add("AZ", "Aserbaidschan", "Azerbaijan", H(["#00B5E2", "#EF3340", "#509E2F"]), 1, { under: "#EF3340" });
  add("EU", "Europa", "Europe", (g, w, h, f) => { rect(g, "#003399", 0, 0, w, h); for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; star(g, f.x + Math.sin(a) * f.s * 0.36, f.y - Math.cos(a) * f.s * 0.36, f.s * 0.062, "#FFCC00"); } });
  // --- Outside Europe ---
  add("US", "USA", "United States", (g, w, h) => { for (let i = 0; i < 13; i++) rect(g, i % 2 ? "#fff" : "#B22234", 0, i * h / 13, w, h / 13 + 1); const cw = w * 0.4, ch = h * 7 / 13; rect(g, "#3C3B6E", 0, 0, cw, ch);
    for (let r = 0; r < 9; r++) for (let c = 0; c < (r % 2 ? 5 : 6); c++) star(g, cw * (2 * c + 1 + (r % 2)) / 12, ch * (r + 1) / 10, h * 0.031, "#fff"); });
  add("CA", "Kanada", "Canada", V(["#D52B1E", "#fff", "#D52B1E"], [1, 2, 1]), 1);
  add("MX", "Mexiko", "Mexico", V(["#006847", "#fff", "#CE1126"]), 1);
  add("BR", "Brasilien", "Brazil", S("#009C3B"), 1);
  add("AR", "Argentinien", "Argentina", H(["#74ACDF", "#fff", "#74ACDF"]), 1);
  add("CO", "Kolumbien", "Colombia", H(["#FCD116", "#003893", "#CE1126"], [2, 1, 1]));
  add("PE", "Peru", "Peru", V(["#D91023", "#fff", "#D91023"]));
  add("JM", "Jamaika", "Jamaica", (g, w, h, f) => { const { x, y } = f, t = f.s * 0.12; rect(g, "#009B3A", 0, 0, w, h); poly(g, "#000", [[0, 0], [x, y], [0, h]]); poly(g, "#000", [[w, 0], [x, y], [w, h]]);
    for (const [a, b] of [[0, 0], [w, 0], [w, h], [0, h]]) { const l = Math.hypot(a - x, b - y), nx = -(b - y) / l * t, ny = (a - x) / l * t; poly(g, "#FED100", [[x + nx, y + ny], [a + nx, b + ny], [a - nx, b - ny], [x - nx, y - ny]]); } disc(g, "#FED100", x, y, t); });
  add("JP", "Japan", "Japan", S("#fff"), 1);
  add("KR", "Südkorea", "South Korea", S("#fff"), 1);
  add("CN", "China", "China", S("#EE1C25"), 1);
  add("VN", "Vietnam", "Vietnam", S("#DA251D"), 1);
  add("TH", "Thailand", "Thailand", H(["#A51931", "#F4F5F8", "#2D2A4A", "#F4F5F8", "#A51931"], [1, 1, 2, 1, 1]));
  add("ID", "Indonesien", "Indonesia", H(["#CE1126", "#fff"]));
  add("IN", "Indien", "India", H(["#FF9933", "#fff", "#138808"]), 1, { under: "#fff" });
  add("PK", "Pakistan", "Pakistan", V(["#fff", "#01411C"], [1, 3]), 1);
  add("AE", "Ver. Arabische Emirate", "United Arab Emirates", (g, w, h) => { H(["#00732F", "#fff", "#000"])(g, w, h); rect(g, "#FF0000", 0, 0, w * 0.25, h); });
  add("LB", "Libanon", "Lebanon", H(["#ED1C24", "#fff", "#ED1C24"], [1, 2, 1]), 1, { under: "#fff" });
  add("IL", "Israel", "Israel", (g, w, h) => { rect(g, "#fff", 0, 0, w, h); rect(g, "#0038B8", 0, h * 0.09, w, h * 0.16); rect(g, "#0038B8", 0, h * 0.75, w, h * 0.16); }, 1, { under: "#fff" });
  add("EG", "Ägypten", "Egypt", H(["#CE1126", "#fff", "#000"]), 1);
  add("MA", "Marokko", "Morocco", S("#C1272D"), 1);
  add("TN", "Tunesien", "Tunisia", S("#E70013"), 1);
  add("DZ", "Algerien", "Algeria", V(["#006233", "#fff"]), 1);
  add("NG", "Nigeria", "Nigeria", V(["#008751", "#fff", "#008751"]));
  add("AU", "Australien", "Australia", (g, w, h, f) => { rect(g, "#012169", 0, 0, w, h); const jw = f.car ? f.s * 2 : w / 2, jh = f.car ? f.s : h / 2; jack(g, jw, jh, { x: jw / 2, y: jh / 2, s: jh });
    star(g, jw / 2, jh + h * 0.25, h * 0.13, "#fff", 7, 0.45); const q = f.s * (f.car ? 0.72 : 0.62), ox = w * 0.75, oy = f.y; for (const [x, y, r] of [[0, 0.5, 0.11], [-0.3, -0.05, 0.11], [0, -0.5, 0.11], [0.27, -0.15, 0.11], [0.12, 0.1, 0.06]]) star(g, ox + x * q, oy + y * q, r * q, "#fff", r < 0.1 ? 5 : 7, 0.45); });

  let sprite = null, eagle = null;
  // Draws the flag at w x h. focus = { y, s } sets height and size of the emblem (bonnet); without focus: the real flag.
  function paint(g, key, w, h, focus) {
    const d = F[key]; if (!d) return; const e = d.emb;
    const f = focus ? { x: w / 2, y: focus.y, s: focus.s, car: true } : { x: w / 2, y: h / 2, s: h };
    g.save(); g.beginPath(); g.rect(0, 0, w, h); g.clip(); d.bg(g, w, h, f);
    if (focus && d.car) d.car(g, w, f);
    else if (focus && d.wide && eagle) { const ew = Math.min(d.wide, w * 0.8), eh = focus.s * 1.02; g.imageSmoothingQuality = "high"; g.drawImage(eagle, w / 2 - ew / 2, focus.y - eh / 2, ew, eh); }
    else if (e && sprite) {
      const eh = focus ? focus.s * (key === "BR" || key === "KR" ? 0.98 : 0.9) : h * e[6], ew = eh * e[2] / e[3], ex = w * e[4], ey = focus ? focus.y : h * e[5];
      if (focus && d.under) { const q = g.createRadialGradient(ex, ey, eh * 0.4, ex, ey, eh * 0.95), c = d.under; const n = parseInt(c.length === 4 ? c.slice(1).replace(/./g, "$&$&") : c.slice(1), 16), rgb = [n >> 16, (n >> 8) & 255, n & 255].join();
        q.addColorStop(0, `rgba(${rgb},1)`); q.addColorStop(0.55, `rgba(${rgb},1)`); q.addColorStop(0.56, `rgba(${rgb},0)`); g.fillStyle = q; g.fillRect(0, 0, w, h); }
      g.imageSmoothingQuality = "high"; g.drawImage(sprite, e[0], e[1], e[2], e[3], ex - ew / 2, ey - eh / 2, ew, eh);
    }
    g.restore();
  }
  root.Flags = { DEFS: F, paint, star, setSprite: (img, wide) => { sprite = img; eagle = wide || null; } };
})(window);

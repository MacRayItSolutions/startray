// canim.js - baut eine MIB2-High splash.canim (800x480) aus 6 RGBA-Ebenen
// Format: zlib( "ANIM1   " | w | h | codeLen | instrCount | code | 6 | pixelBytes | RGBA-Daten )
(function (root) {
  const W = 800, H = 480;
  const SIZES = [200 * 120 * 4, W * H * 4, W * H * 4, W * H * 4, W * H * 4, W * H * 4];
  // Uebersetzt einen Ablauf aus anims.js in den Bytecode des MMI. Benutzt nur Befehle, die auch im getesteten
  // Ablauf "classic" vorkommen; dafuer kommt Byte fuer Byte derselbe Code heraus wie bis v3.10.
  function compile(seq) {
    const words = []; let count = 0;
    const op = (...w) => { words.push(...w); count++; };
    const int = (v) => { op(0xa1, v | 0); op(0xe6); }, flt = (v) => { const f = new DataView(new ArrayBuffer(4)); f.setFloat32(0, v); op(0xa2, f.getUint32(0)); };
    const get = (n) => op(0xc9, n), set = (n) => op(0xcc, n), drop = () => op(0xa5);
    let off = 0;
    SIZES.forEach((sz, i) => { op(0x11, i, i ? W : 200, i ? H : 120, 4, off); set(i + 1); off += sz; });
    op(0xa1, 0); set(10); op(0xa1, 0); set(11);
    for (let i = 0; i < 6; i++) { get(i + 1); op(0xe1); op(0xe6); get(i + 1); op(0xe0); op(0xe6); get(11); op(0xe6); get(10); op(0xe6); get(i + 1); op(0x10); set(20 + i); }
    const curve = (slot, p) => { p.slice().reverse().forEach(flt); op(0x14); set(slot); };
    curve(30, [0, 0.9, 0.99, 1]);
    if (seq.steps.some((s) => s[5] === "lin")) curve(31, [0, 1 / 3, 2 / 3, 1]);
    op(0xe3);
    seq.init.forEach((l, i) => {
      int(l.y); int(l.x); get(20 + i); op(3); drop(); int(l.h); int(l.w); get(20 + i); op(4); drop();
      int(l.o); get(20 + i); op(6); drop(); int(0); get(20 + i); op(5); drop();
    });
    for (let i = 0; i < 6; i++) { get(20 + i); op(1); drop(); }
    const anims = seq.steps.filter((s) => s[0] !== "wait").length; let n = 0;
    if (!anims || seq.steps[seq.steps.length - 1][0] === "wait") throw new Error("Ablauf muss mit einer Bewegung enden");
    for (const s of seq.steps) {
      if (s[0] === "wait") { int(s[1]); op(0x0f); drop(); continue; }
      if (s[0] === "fade") { int(s[3]); int(s[2]); get(20 + s[1]); op(0x0a); }
      else { get(s[5] === "lin" ? 31 : 30); int(s[4]); int(s[3]); int(s[2]); get(20 + s[1]); op(0x19); }
      n++; set(n === anims ? 54 : 41 + (n - 1) % 13);   // nur Speicherplaetze, die der getestete Ablauf auch benutzt
    }
    get(54); op(0x0e); drop(); op(0xe4);
    const code = new Uint8Array(words.length * 4), dv = new DataView(code.buffer); words.forEach((w, i) => dv.setUint32(i * 4, w >>> 0, true));
    return { code, count };
  }
  // layers: 6 Ebenen als Uint8Array RGBA, die erste 200x120, alle anderen 800x480
  function buildRaw(layers, seq) {
    const sizes = SIZES;
    layers.forEach((l, i) => { if (l.length !== sizes[i]) throw new Error("Ebene " + i + " hat falsche Groesse"); });
    const { code, count } = compile(seq), pix = sizes.reduce((a, b) => a + b, 0);
    const out = new Uint8Array(24 + code.length + 8 + pix), dv = new DataView(out.buffer);
    out.set(new TextEncoder().encode("ANIM1   "), 0);
    dv.setUint32(8, W, true); dv.setUint32(12, H, true); dv.setUint32(16, code.length, true); dv.setUint32(20, count, true);
    out.set(code, 24); let p = 24 + code.length;
    dv.setUint32(p, 6, true); dv.setUint32(p + 4, pix, true); p += 8;
    for (const l of layers) { out.set(l, p); p += l.length; }
    return out;
  }
  async function compress(raw) {
    const cs = new CompressionStream("deflate"); // = zlib-Format
    const stream = new Blob([raw]).stream().pipeThrough(cs);
    return new Uint8Array(await new Response(stream).arrayBuffer());
  }
  async function build(layers, seq) { return compress(buildRaw(layers, seq)); }
  const api = { build, buildRaw, compile, W, H };
  if (typeof module !== "undefined") module.exports = api; else root.Canim = api;
})(this);

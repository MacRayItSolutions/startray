// macray_browser.js - baut das SD-Installationspaket (K3663) komplett im Browser.
// Logik 1:1 nach macray_pack.py; reine JS-Pruefsummen, laeuft auch ohne HTTPS.
(function (root) {
  "use strict";
  const enc = new TextEncoder();
  const bytes = (s) => enc.encode(s);
  const DEFAULT_TRAIN = "MHI2_ER_AU57x_K3663", NAME = "macray", RELEASE = "macrayitsolutions Startanimation V1";
  function sha1(u8) {
    const ml = u8.length, total = (((ml + 8) >>> 6) + 1) * 64, buf = new Uint8Array(total);
    buf.set(u8); buf[ml] = 0x80;
    const dv = new DataView(buf.buffer);
    dv.setUint32(total - 8, Math.floor(ml / 0x20000000) >>> 0, false); dv.setUint32(total - 4, (ml << 3) >>> 0, false);
    let h0 = 0x67452301, h1 = 0xEFCDAB89 | 0, h2 = 0x98BADCFE | 0, h3 = 0x10325476, h4 = 0xC3D2E1F0 | 0;
    const w = new Int32Array(80);
    for (let o = 0; o < total; o += 64) {
      for (let i = 0; i < 16; i++) w[i] = dv.getInt32(o + i * 4, false);
      for (let i = 16; i < 80; i++) { const x = w[i - 3] ^ w[i - 8] ^ w[i - 14] ^ w[i - 16]; w[i] = (x << 1) | (x >>> 31); }
      let a = h0, b = h1, c = h2, d = h3, e = h4;
      for (let i = 0; i < 80; i++) {
        let f, k;
        if (i < 20) { f = (b & c) | (~b & d); k = 0x5A827999; } else if (i < 40) { f = b ^ c ^ d; k = 0x6ED9EBA1; }
        else if (i < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC | 0; } else { f = b ^ c ^ d; k = 0xCA62C1D6 | 0; }
        const t = (((a << 5) | (a >>> 27)) + f + e + k + w[i]) | 0;
        e = d; d = c; c = (b << 30) | (b >>> 2); b = a; a = t;
      }
      h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0; h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
    }
    return [h0, h1, h2, h3, h4].map((x) => (x >>> 0).toString(16).padStart(8, "0")).join("");
  }
  const concat = (...a) => { const r = new Uint8Array(a.reduce((s, x) => s + x.length, 0)); let i = 0; for (const x of a) { r.set(x, i); i += x.length; } return r; };
  const b64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  function defaultVersion(d) {
    d = d || new Date();
    const days = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours(), d.getMinutes()) - Date.UTC(2026, 0, 1)) / 86400000);
    return Math.max(1, days * 100 + d.getHours() * 4 + Math.floor(d.getMinutes() / 15));
  }
  // opts: {version, nl (Zeilenende der Toolbox, Standard CRLF)}
  function build(canim, opts) {
    opts = opts || {};
    const D = root.MACRAY_DATA; if (!D) throw new Error("installer_data.js fehlt.");
    if (!(canim instanceof Uint8Array) || canim.length < 1000) throw new Error("Ungueltige splash.canim.");
    const header = b64(D.headerB64), nlS = opts.nl || "\r\n", version = opts.version || defaultVersion();
    const txt = new TextDecoder("latin1").decode(header);
    if (!txt.includes("[Signature]") || (txt.match(/^\[common\]\s*$/gm) || []).length !== 1) throw new Error("Signierter Kopf fehlt oder ist beschaedigt.");
    const fs = bytes(D.script);
    const entry = (name, data) => ["FileName = \"" + name + "\"", "FileSize = \"" + data.length + "\"", "CheckSum = \"" + sha1(data) + "\""].join(nlS) + nlS + nlS;
    const hashes = bytes(entry("finalScript.sh", fs));
    const ver = bytes("macrayitsolutions splash installer v1 build " + version + "\n");
    const kv = (k, v) => k + " = \"" + v + "\"";
    const own = ["[common]", kv("skipSaveTrainName", "true"), kv("vendor", "macrayitsolutions"), kv("skipCheckSignatureAndVariant", "true"),
      kv("region", "Europe"), kv("region2", "RoW"), kv("region3", "USA"), kv("region4", "Japan"), kv("region5", "China"), kv("region6", "Taiwan"),
      kv("variant", "FM?-*-*-*-*"), kv("release", RELEASE), kv("skipMetaCRC", "true"), kv("skipFileCopyCrc", "true"), kv("skipCheckVariant", "true"), kv("skipCheckRegion", "true"),
      kv("FinalScript", "./" + NAME + "/final/finalScript.sh"), kv("FinalScriptChecksum", sha1(fs)), kv("FinalScriptMaxTime", "60"), kv("FinalScriptName", "Final Script"), "",
      "[" + NAME + "\\final\\Dir]", kv("FileSize", String(hashes.length)), kv("CheckSum", sha1(hashes).toUpperCase()), "",
      "[" + NAME + "]", kv("VendorInfo", "macrayitsolutions"), kv("DeviceDescription", "macrayitsolutions Startanimation"), kv("DownloadGroup", NAME), "",
      "[" + NAME + "\\version\\0\\default\\File]", kv("checkUpdate", "true"), kv("CheckSumSize", "524288"), kv("CheckSum", sha1(ver.slice(0, 524288))), kv("FileSize", String(ver.length)),
      kv("Version", String(version)), kv("Source", "../../macray_version.txt"), kv("Destination", "/HBpersistence/SWDL/Log/service/macray"),
      kv("DisplayName", "macrayitsolutions Startanimation"), kv("DeleteDestinationDirBeforeCopy", "false"), kv("UpdateOnlyExisting", "false")];
    const meta = concat(header, bytes(own.join(nlS) + nlS));
    const files = [
      { name: "metainfo2.txt", data: meta }, { name: "Swdlautorun.txt", data: new Uint8Array(0) },
      { name: NAME + "/final/finalScript.sh", data: fs }, { name: NAME + "/final/hashes.txt", data: hashes },
      { name: NAME + "/version/macray_version.txt", data: ver }, { name: NAME + "/splash.canim", data: canim },
      { name: NAME + "/allowed_trains.txt", data: bytes(DEFAULT_TRAIN + "\n") }, { name: NAME + "/mode.txt", data: bytes("install\n") },
      { name: NAME + "/LIESMICH.txt", data: bytes(D.readme) }, { name: NAME + "/LICENSE-mib2-toolbox.txt", data: bytes(D.license) }];
    // Selbstpruefung (wie verify() in macray_pack.py)
    const bad = [];
    if (/\r/.test(D.script.replace(/\r\n/g, "\n"))) bad.push("finalScript.sh enthaelt CR.");
    if (!new TextDecoder("latin1").decode(meta).includes("FinalScriptChecksum = \"" + sha1(fs) + "\"")) bad.push("FinalScriptChecksum");
    if (!new TextDecoder("latin1").decode(meta).includes("CheckSum = \"" + sha1(hashes).toUpperCase() + "\"")) bad.push("hashes-Pruefsumme");
    for (let i = 0; i < header.length; i++) if (meta[i] !== header[i]) { bad.push("Kopf veraendert"); break; }
    if (bad.length) throw new Error("Selbstpruefung fehlgeschlagen: " + bad.join(", "));
    return files;
  }
  root.MacrayBuilder = { build, sha1, defaultVersion };
})(typeof window !== "undefined" ? window : globalThis);

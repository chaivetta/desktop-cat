// 🌐 Languages. The game is written in Turkish and English; every other language comes from a pack
// in src/lang/<id>.js, keyed by the English text. Anything a pack does not have falls back to English.
//   CatI18n.p({ tr, en })   a text (or a whole table of texts) that knows every language: o.de, o.ja …
//   CatI18n.tx`Hi ${name}`  one English sentence, said in the current language
//   CatI18n.locale()        "de-DE", "ja-JP" … for dates and numbers
(() => {
  const LANGS = [
    { id: "en", name: "English", loc: "en-GB", steam: "english" },
    { id: "tr", name: "Türkçe", loc: "tr-TR", steam: "turkish" },
    { id: "zh", name: "简体中文", loc: "zh-CN", steam: "schinese" },
    { id: "ja", name: "日本語", loc: "ja-JP", steam: "japanese" },
    { id: "ko", name: "한국어", loc: "ko-KR", steam: "koreana" },
    { id: "ru", name: "Русский", loc: "ru-RU", steam: "russian" },
    { id: "de", name: "Deutsch", loc: "de-DE", steam: "german" },
    { id: "fr", name: "Français", loc: "fr-FR", steam: "french" },
    { id: "es", name: "Español", loc: "es-ES", steam: "spanish" },
    { id: "pt", name: "Português (Brasil)", loc: "pt-BR", steam: "brazilian" },
  ];
  const IDS = LANGS.map((l) => l.id), OTHER = IDS.filter((l) => l !== "tr" && l !== "en");
  const PACK = {};                                   // PACK.de["Good morning"] = "Guten Morgen"
  const cur = () => (window.CatLife && IDS.includes(window.CatLife.lang) ? window.CatLife.lang : "en");

  // the language to start in: the player's Steam language, else the computer's
  function detect(list) {
    for (const raw of list) {
      if (!raw) continue; const s = String(raw).toLowerCase();
      const bySteam = LANGS.find((l) => l.steam === s); if (bySteam) return bySteam.id;
      const base = s.split(/[-_]/)[0]; if (IDS.includes(base)) return base;
    }
    return "en";
  }

  const fnCache = new Map();
  function fn(f, l, scope) {
    const src = PACK[l] && PACK[l]["ƒ" + f.toString()];
    if (!src) return f;
    const key = l + "\u0000" + src; let g = fnCache.get(key);
    if (!g) {
      try { g = new Function("STR", "Math", "L", `"use strict"; return (${src});`)(scope, Math, window.CatLife); }
      catch (e) { console.warn("i18n: bad text", l, e); g = f; }
      fnCache.set(key, g);
    }
    return g;
  }
  // a text, a list or a table, in language l (strings are looked up; everything else is kept)
  const built = new WeakMap();
  function conv(v, l, scope) {
    if (typeof v === "string") { const p = PACK[l]; return p && p[v] != null ? p[v] : v; }
    if (typeof v === "function") return fn(v, l, scope);
    if (!v || typeof v !== "object") return v;
    let m = built.get(v); if (!m) built.set(v, (m = {}));
    if (m[l]) return m[l];
    const out = Array.isArray(v) ? [] : {}; m[l] = out;
    for (const k of Object.keys(v)) out[k] = conv(v[k], l, scope);
    return out;
  }
  const ALL = [];                                     // every table, for tools/i18n (finding what to translate)
  function p(o) {
    if (!o || typeof o !== "object" || !("en" in o)) return o;
    ALL.push(o);
    for (const l of OTHER) if (!Object.prototype.hasOwnProperty.call(o, l))
      Object.defineProperty(o, l, { get() { return conv(o.en, l, o); }, configurable: true, enumerable: false });
    return o;
  }
  // one English sentence in the current language; with ${…} parts the pack has {0}, {1} … in their place
  function tx(s, ...vals) {
    const l = cur();
    if (typeof s === "string") return l === "tr" || l === "en" ? s : conv(s, l);
    const key = s.reduce((a, part, i) => a + (i ? `{${i - 1}}` : "") + part, "");
    const fill = (t) => t.replace(/\{(\d+)\}/g, (_, i) => vals[+i]);
    if (l === "en" || l === "tr" || !PACK[l] || PACK[l][key] == null) return fill(key);
    return fill(PACK[l][key]);
  }
  // a text built from parts ("Donut bed (pink)"): every pack builds it from its own template and parts
  const DERIVED = new Set();
  function derive(key, tmpl, parts) {
    DERIVED.add(key);
    for (const l of OTHER) {
      const p = PACK[l]; if (!p || p[key] != null || p[tmpl] == null) continue;
      p[key] = p[tmpl].replace(/\{(\d+)\}/g, (_, i) => { const x = parts[+i]; return x && typeof x === "object" ? (x[l] != null ? x[l] : x.en) : conv(String(x), l); });
    }
  }
  function pack(l, data) { PACK[l] = Object.assign(PACK[l] || {}, data); fnCache.clear(); }
  const locale = (l = cur()) => (LANGS.find((x) => x.id === l) || LANGS[0]).loc;
  const missing = (l) => (PACK[l] ? Object.keys(PACK[l]).length : 0);

  // Chinese, Japanese and Korean titles in a pixel font too (Fusion Pixel, OFL), each with its own glyph style
  function font(l = cur()) {
    const file = l === "ja" ? "jp" : l === "ko" ? "kr" : "sc";
    let st = document.getElementById("cjk-font");
    if (!st) { st = document.createElement("style"); st.id = "cjk-font"; document.head.appendChild(st); }
    const range = "U+2E80-2FDF, U+3000-30FF, U+3100-31FF, U+3400-4DBF, U+4E00-9FFF, U+AC00-D7AF, U+1100-11FF, U+F900-FAFF, U+FF00-FFEF";
    if (st.dataset.f === file) return; st.dataset.f = file;
    st.textContent = [500, 700].map((w) => `@font-face { font-family: "Pixelify Sans"; font-weight: ${w}; font-display: swap; src: url(fonts/fusion-pixel-12px-${file}.woff2) format("woff2"); unicode-range: ${range}; }`).join("\n");
  }

  window.CatI18n = { LANGS, IDS, OTHER, p, tx, t: tx, pack, locale, detect, cur, conv, missing, PACK, ALL, derive, DERIVED, font };
})();

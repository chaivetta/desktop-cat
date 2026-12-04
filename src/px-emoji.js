// 👾 Pixel emojis. Built by tools/pixel-emoji.py: do not edit the map by hand.
// Every emoji the game writes, on the page or on a canvas, is swapped for a 16x16 pixel sprite
// from px-emoji.png, so it looks the same on Windows, macOS and Linux and fits the pixel cats.
// Sprites: Twemoji (CC-BY 4.0), shrunk to pixel art.
(() => {
  const MAP = {"☀️": 0, "☁️": 1, "☄️": 2, "⚙️": 3, "⛈️": 4, "⛱️": 5, "✈️": 6, "❄️": 7, "⬆️": 8, "🌦️": 9, "🌧️": 10, "🌫️": 11, "🌶️": 12, "🍽️": 13, "🎙️": 14, "🎟️": 15, "🏔️": 16, "🏖️": 17, "🏙️": 18, "🏜️": 19, "🏝️": 20, "🏷️": 21, "🐿️": 22, "🕊️": 23, "🖥️": 24, "🖼️": 25, "🗓️": 26, "🗺️": 27, "🛋️": 28, "🛍️": 29, "🛏️": 30, "🛠️": 31, "🛡️": 32, "⏰": 33, "⏳": 34, "☕": 35, "⚡": 36, "⚪": 37, "⛄": 38, "✅": 39, "✨": 40, "❔": 41, "➖": 42, "⭐": 43, "🃏": 44, "🌀": 45, "🌅": 46, "🌈": 47, "🌌": 48, "🌍": 49, "🌐": 50, "🌕": 51, "🌙": 52, "🌟": 53, "🌭": 54, "🌮": 55, "🌯": 56, "🌱": 57, "🌲": 58, "🌳": 59, "🌴": 60, "🌷": 61, "🌸": 62, "🌹": 63, "🌻": 64, "🌽": 65, "🌾": 66, "🌿": 67, "🍀": 68, "🍂": 69, "🍆": 70, "🍈": 71, "🍌": 72, "🍓": 73, "🍕": 74, "🍖": 75, "🍗": 76, "🍚": 77, "🍛": 78, "🍜": 79, "🍟": 80, "🍠": 81, "🍣": 82, "🍦": 83, "🍨": 84, "🍩": 85, "🍫": 86, "🍬": 87, "🍰": 88, "🍱": 89, "🍲": 90, "🍳": 91, "🍶": 92, "🍼": 93, "🎀": 94, "🎁": 95, "🎂": 96, "🎃": 97, "🎉": 98, "🎋": 99, "🎒": 100, "🎓": 101, "🎡": 102, "🎣": 103, "🎤": 104, "🎩": 105, "🎪": 106, "🎮": 107, "🎯": 108, "🎲": 109, "🎾": 110, "🏁": 111, "🏅": 112, "🏆": 113, "🏊": 114, "🏐": 115, "🏠": 116, "🏡": 117, "🏥": 118, "🏨": 119, "🐇": 120, "🐈": 121, "🐎": 122, "🐚": 123, "🐟": 124, "🐠": 125, "🐢": 126, "🐣": 127, "🐦": 128, "🐭": 129, "🐱": 130, "🐸": 131, "🐾": 132, "👃": 133, "👆": 134, "👋": 135, "👑": 136, "👕": 137, "👗": 138, "👪": 139, "👻": 140, "👽": 141, "💅": 142, "💊": 143, "💌": 144, "💎": 145, "💔": 146, "💕": 147, "💖": 148, "💗": 149, "💙": 150, "💚": 151, "💛": 152, "💜": 153, "💞": 154, "💡": 155, "💤": 156, "💧": 157, "💨": 158, "💫": 159, "💭": 160, "💰": 161, "💻": 162, "💼": 163, "📅": 164, "📇": 165, "📈": 166, "📉": 167, "📍": 168, "📏": 169, "📖": 170, "📚": 171, "📜": 172, "📣": 173, "📦": 174, "📨": 175, "📷": 176, "📸": 177, "🔇": 178, "🔊": 179, "🔍": 180, "🔒": 181, "🔓": 182, "🔔": 183, "🔥": 184, "🔧": 185, "🔭": 186, "🔴": 187, "🔵": 188, "🗑": 189, "😇": 190, "😊": 191, "😌": 192, "😴": 193, "😸": 194, "😹": 195, "😻": 196, "😼": 197, "😾": 198, "😿": 199, "🙃": 200, "🙈": 201, "🙏": 202, "🚪": 203, "🛁": 204, "🛂": 205, "🛒": 206, "🛬": 207, "🛶": 208, "🛸": 209, "🟡": 210, "🟣": 211, "🤍": 212, "🤒": 213, "🤝": 214, "🤲": 215, "🥀": 216, "🥁": 217, "🥇": 218, "🥈": 219, "🥉": 220, "🥊": 221, "🥐": 222, "🥓": 223, "🥔": 224, "🥕": 225, "🥗": 226, "🥘": 227, "🥚": 228, "🥛": 229, "🥜": 230, "🥞": 231, "🥟": 232, "🥣": 233, "🥥": 234, "🥧": 235, "🥨": 236, "🥩": 237, "🥪": 238, "🥫": 239, "🥬": 240, "🥯": 241, "🥱": 242, "🦀": 243, "🦁": 244, "🦃": 245, "🦆": 246, "🦉": 247, "🦋": 248, "🦐": 249, "🦒": 250, "🦘": 251, "🦞": 252, "🧀": 253, "🧆": 254, "🧇": 255, "🧊": 256, "🧋": 257, "🧗": 258, "🧠": 259, "🧡": 260, "🧬": 261, "🧱": 262, "🧳": 263, "🧴": 264, "🧶": 265, "🧸": 266, "🧺": 267, "🧼": 268, "🩺": 269, "🪙": 270, "🪜": 271, "🪣": 272, "🪮": 273, "🪴": 274, "🪵": 275, "🪶": 276, "🫀": 277, "🫂": 278, "🫐": 279, "🫒": 280, "🫓": 281, "🫕": 282, "🫘": 283, "🫙": 284, "🫛": 285, "🫧": 286, "🫶": 287}, COLS = 32, ROWS = 9, S = 12;
  const keys = Object.keys(MAP).sort((a, b) => b.length - a.length);
  if (!keys.length) return;
  const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  // a bare emoji and the same one with U+FE0F after it are the same picture
  const RE = new RegExp(keys.map(esc).join("|") + "", "gu");
  const has = (s) => { RE.lastIndex = 0; return RE.test(s); };
  const sheet = new Image(); sheet.src = "px-emoji.png";
  const pos = (k) => { const i = MAP[k]; return [i % COLS, Math.floor(i / COLS)]; };

  // ---- the page: wrap each emoji in a sprite (the emoji stays inside, invisible, so text and copy still work)
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "INPUT", "OPTION", "SELECT", "TITLE", "CANVAS", "svg"]);
  const st = document.createElement("style");
  st.textContent = `.pxe{display:inline-block;--pxs:max(12px,min(round(nearest,1.1em,12px),round(down,1.3em,12px)));width:var(--pxs);height:var(--pxs);vertical-align:calc((1em - var(--pxs)) / 2 - .12em);overflow:hidden;color:transparent!important;-webkit-text-fill-color:transparent;text-shadow:none!important;line-height:var(--pxs);white-space:nowrap;
    background:url(px-emoji.png) no-repeat;background-size:${COLS * 100}% ${ROWS * 100}%;image-rendering:pixelated;font-style:normal;text-decoration:none;user-select:text}`;
  document.head.appendChild(st);
  function swapText(t) {
    const s = t.nodeValue; if (!s || !has(s)) return;
    const p = t.parentNode; if (!p || SKIP.has(p.nodeName) || p.classList && p.classList.contains("pxe") || p.isContentEditable) return;
    const f = document.createDocumentFragment(); let last = 0; RE.lastIndex = 0; let m;
    while ((m = RE.exec(s))) {
      if (m.index > last) f.appendChild(document.createTextNode(s.slice(last, m.index)));
      const i = document.createElement("i"), [cx, cy] = pos(m[0]);
      i.className = "pxe"; i.textContent = m[0]; i.setAttribute("aria-label", m[0]);
      i.style.backgroundPosition = `${COLS > 1 ? (cx / (COLS - 1)) * 100 : 0}% ${ROWS > 1 ? (cy / (ROWS - 1)) * 100 : 0}%`;
      f.appendChild(i); last = m.index + m[0].length;
    }
    if (last < s.length) f.appendChild(document.createTextNode(s.slice(last)));
    p.replaceChild(f, t);
  }
  function swap(n) {
    if (!n) return;
    if (n.nodeType === 3) return swapText(n);
    if (n.nodeType !== 1 || SKIP.has(n.nodeName) || n.classList.contains("pxe")) return;
    const w = document.createTreeWalker(n, NodeFilter.SHOW_TEXT), list = [];
    for (let t = w.nextNode(); t; t = w.nextNode()) if (has(t.nodeValue)) list.push(t);
    list.forEach(swapText);
  }
  const start = () => {
    swap(document.body);
    new MutationObserver((ms) => { for (const m of ms) { if (m.type === "characterData") swapText(m.target); else m.addedNodes.forEach(swap); } })
      .observe(document.body, { childList: true, subtree: true, characterData: true });
  };
  if (document.body) start(); else document.addEventListener("DOMContentLoaded", start);

  // ---- canvases: draw the sprite where the emoji would go
  const P = CanvasRenderingContext2D.prototype, fillT = P.fillText, strokeT = P.strokeText, measureT = P.measureText;
  const sizeOf = (g) => { const m = /(\d+(?:\.\d+)?)px/.exec(g.font); return m ? +m[1] : 10; };
  function parts(s) { const out = []; let last = 0, m; RE.lastIndex = 0; while ((m = RE.exec(s))) { if (m.index > last) out.push([0, s.slice(last, m.index)]); out.push([1, m[0]]); last = m.index + m[0].length; } if (last < s.length) out.push([0, s.slice(last)]); return out; }
  function layout(g, s) { const fs = sizeOf(g), ew = Math.max(12, Math.min(Math.round(fs * 1.1 / 12), Math.floor(fs * 1.3 / 12)) * 12), ps = parts(s); let w = 0; for (const p of ps) p[2] = p[0] ? ew : measureT.call(g, p[1]).width, w += p[2]; return { ps, w, ew, fs }; }
  function draw(g, s, x, y, stroke) {
    const { ps, w, ew, fs } = layout(g, s), al = g.textAlign, bl = g.textBaseline;
    let cx = al === "center" ? x - w / 2 : al === "right" || al === "end" ? x - w : x;
    const top = bl === "middle" ? y - ew / 2 : bl === "top" || bl === "hanging" ? y : bl === "bottom" || bl === "ideographic" ? y - ew : y - fs * 0.86;
    g.save(); g.textAlign = "left"; const sm = g.imageSmoothingEnabled; g.imageSmoothingEnabled = false;
    for (const [isE, t, pw] of ps) {
      if (!isE) (stroke ? strokeT : fillT).call(g, t, cx, y);
      else if (!stroke) { const [sx, sy] = pos(t); g.drawImage(sheet, sx * S, sy * S, S, S, Math.round(cx), Math.round(top), ew, ew); }
      cx += pw;
    }
    g.imageSmoothingEnabled = sm; g.restore();
  }
  P.fillText = function (s, x, y, mw) { if (typeof s !== "string" || !sheet.complete || !sheet.naturalWidth || !has(s)) return fillT.call(this, s, x, y, mw); draw(this, s, x, y, false); };
  P.strokeText = function (s, x, y, mw) { if (typeof s !== "string" || !sheet.complete || !sheet.naturalWidth || !has(s)) return strokeT.call(this, s, x, y, mw); draw(this, s, x, y, true); };
  P.measureText = function (s) {
    const m = measureT.call(this, s); if (typeof s !== "string" || !has(s)) return m;
    const w = layout(this, s).w;
    return new Proxy(m, { get: (o, k) => (k === "width" ? w : typeof o[k] === "function" ? o[k].bind(o) : o[k]) });
  };
  window.CatPixelEmoji = { has, sheet, map: MAP };
})();

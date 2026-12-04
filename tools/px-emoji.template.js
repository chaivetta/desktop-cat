// 👾 Pixel emojis. Built by tools/pixel-emoji.py: do not edit the map by hand.
// Every emoji the game writes, on the page or on a canvas, is swapped for a 16x16 pixel sprite
// from px-emoji.png, so it looks the same on Windows, macOS and Linux and fits the pixel cats.
// Sprites: Twemoji (CC-BY 4.0), shrunk to pixel art.
(() => {
  const MAP = /*MAP*/{}, COLS = /*COLS*/0, ROWS = /*ROWS*/0, S = /*S*/0;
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

// Steam capsule art, drawn with the game's own sprites. Injected into src/index.html by make.py once the game has booted.
// window.capsule(W, H, layout) -> a canvas. Everything is drawn on a small "pixel" canvas (P px per art pixel) and scaled up
// with no smoothing, so it stays crisp pixel art at every size.
(() => {
  const DC = window.DesktopCat;
  const BROWN = "#5b3a29", CREAM = "#fff7ec", PINK = "#ff9fb5", GOLD = "#ffd34d";

  // the world map, from the game's run-length mask (360×150, rows split by "|", base-36 runs alternating sea / land)
  function worldMask() {
    const rows = window.CatWorldMask.split("|").map((r) => { const out = []; let land = false; for (const n of r.split(".")) { const k = parseInt(n, 36); for (let i = 0; i < k; i++) out.push(land); land = !land; } return out; });
    return rows;
  }

  function sprite(coat, o = {}) {
    const c = document.createElement("canvas"); c.width = 48; c.height = 42;
    DC.portrait(c.getContext("2d"), coat, { scale: 1, dx: 0, ...o });
    return c;
  }
  function furn(kind, w, h) { const c = document.createElement("canvas"); c.width = w; c.height = h; DC.furnitureThumb(kind, c.getContext("2d")); return c; }
  const findFurn = (fam) => Object.keys(DC.FURN).find((k) => k === fam || k.startsWith(`x_${fam}_`));

  // pixel-font logo on its own tiny canvas: brown outline, warm gold fill, pink drop shadow
  function logo(text, px) {
    const pad = 4, m = document.createElement("canvas").getContext("2d");
    m.font = `700 ${px}px "Pixelify Sans"`; const tw = Math.ceil(m.measureText(text).width);
    const c = document.createElement("canvas"); c.width = tw + pad * 2 + 2; c.height = Math.ceil(px * 1.25) + pad * 2 + 2;
    const g = c.getContext("2d"); g.font = m.font; g.textBaseline = "top";
    const ink = (col, dx, dy) => { g.fillStyle = col; g.fillText(text, pad + dx, pad + dy); };
    ink(PINK, 2, 3); ink(PINK, 1, 3); ink(PINK, 2, 2);                                  // shadow
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1], [-1, -1], [1, 1], [-1, 1], [1, -1], [2, 2], [1, 2], [2, 1]]) ink(BROWN, dx, dy);
    const gr = g.createLinearGradient(0, pad, 0, pad + px); gr.addColorStop(0, "#fff3c4"); gr.addColorStop(0.55, GOLD); gr.addColorStop(1, "#ffab3d");
    ink(gr, 0, 0);
    // hard pixels only: snap the anti-aliased edges
    const d = g.getImageData(0, 0, c.width, c.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 110 ? 255 : 0; g.putImageData(d, 0, 0);
    return c;
  }

  function scene(g, w, h, L) {
    g.imageSmoothingEnabled = false;
    if (L.logoOnly) { const lg = logo("Pawsport", L.logo.px); g.drawImage(lg, Math.round((w - lg.width) / 2), Math.round((h - lg.height) / 2)); return; }   // transparent library logo
    // wall: warm cream with a soft vertical stripe, like the game's panels
    g.fillStyle = "#fde9d3"; g.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 12) { g.fillStyle = "#fbe0c4"; g.fillRect(x, 0, 6, h); }
    // the world map, pale, with a dotted flight route and pins
    const M = worldMask(), mw = L.map.w, mh = Math.round(mw * 150 / 360), mx = L.map.x, my = L.map.y;
    for (let y = 0; y < mh; y++) for (let x = 0; x < mw; x++) {
      const r = M[Math.floor(y * 150 / mh)]; if (r && r[Math.floor(x * 360 / mw)]) { g.fillStyle = (x + y) % 2 ? "#cfe7d6" : "#c5e1cd"; g.fillRect(mx + x, my + y, 1, 1); }
    }
    const pins = L.map.pins.map(([lon, lat]) => [mx + Math.round((lon + 180) / 360 * mw), my + Math.round((80 - lat) / 140 * mh)]);
    g.fillStyle = "#e9a3b4";
    for (let i = 0; i < pins.length - 1; i++) {
      const [ax, ay] = pins[i], [bx, by] = pins[i + 1], n = Math.hypot(bx - ax, by - ay) / 3;
      for (let k = 1; k < n; k += 2) { const t = k / n, x = ax + (bx - ax) * t, y = ay + (by - ay) * t - Math.sin(t * Math.PI) * Math.hypot(bx - ax, by - ay) * 0.18; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    }
    for (const [x, y] of pins) { g.fillStyle = BROWN; g.fillRect(x - 1, y - 3, 3, 3); g.fillRect(x, y, 1, 2); g.fillStyle = "#ff6f91"; g.fillRect(x, y - 2, 1, 1); }
    // floor
    const fy = L.floor; g.fillStyle = "#e3c39a"; g.fillRect(0, fy, w, h - fy); g.fillStyle = "#d4b088"; for (let x = 0; x < w; x += 16) g.fillRect(x, fy + 3, 9, 1);
    g.fillStyle = BROWN; g.fillRect(0, fy, w, 1); g.fillStyle = "#c89f75"; g.fillRect(0, fy + 1, w, 1);
    // props and cats standing on the floor
    for (const p of L.props || []) { const k = findFurn(p.k); if (!k) continue; const f = DC.FURN[k], c = furn(k, f.w + 4, f.h + 4); g.drawImage(c, p.x - Math.round(c.width / 2), fy - c.height + 3 + (p.dy || 0)); }
    for (const c of L.cats) {
      const s = sprite(c.coat, { pose: c.pose, acc: c.acc, t: c.t || 0.6, phase: c.phase || 0 }), k = c.k || 1;
      g.save(); if (c.flip) { g.translate(c.x * 2, 0); g.scale(-1, 1); }
      g.globalAlpha = 0.16; g.fillStyle = "#000"; g.fillRect(c.x - 9 * k, fy + (c.dy || 0) - 1, 18 * k, 2); g.globalAlpha = 1;
      g.drawImage(s, Math.round(c.x - 24 * k), Math.round(fy - 38 * k + (c.dy || 0)), 48 * k, 42 * k);
      g.restore();
    }
    // a little plane trailing a heart cloud
    if (L.plane) { const [x, y] = L.plane; g.fillStyle = BROWN; g.fillRect(x - 1, y - 1, 12, 5); g.fillStyle = "#fff"; g.fillRect(x, y, 10, 3); g.fillStyle = "#ff6f91"; g.fillRect(x + 3, y - 3, 3, 3); g.fillRect(x + 3, y + 3, 3, 2); g.fillStyle = "#8fd0ff"; g.fillRect(x + 7, y, 2, 1); }
    // the logo
    if (!L.logo) return;
    const lg = logo("Pawsport", L.logo.px);
    g.drawImage(lg, Math.round(L.logo.x - (L.logo.center ? lg.width / 2 : 0)), L.logo.y);
  }

  window.capsule = (W, H, L) => {
    const P = L.P, w = Math.ceil(W / P), h = Math.ceil(H / P);
    const small = document.createElement("canvas"); small.width = w; small.height = h; scene(small.getContext("2d"), w, h, L);
    const out = document.createElement("canvas"); out.width = W; out.height = H; const g = out.getContext("2d"); g.imageSmoothingEnabled = false;
    g.drawImage(small, 0, 0, w * P, h * P);
    return out;
  };
})();

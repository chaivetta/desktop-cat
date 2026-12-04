#!/usr/bin/env python3
"""Pixel emojis: every emoji the game uses, redrawn as a 16x16 pixel sprite.

Source art: Twemoji (CC-BY 4.0, (c) Twitter/X and contributors), from the
@twemoji/svg npm package. Each picture is rasterised big, cut into 12x12 chunky pixels,
given hard alpha edges and a darker outline, then packed into src/px-emoji.png.
src/px-emoji.js gets the list. Run again whenever a new emoji shows up:
    python3 tools/pixel-emoji.py [path/to/@twemoji/svg]
"""
import glob, io, json, os, re, subprocess, sys
import numpy as np
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SVG = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "node_modules/@twemoji/svg")
S, OVER, COLS = 12, 10, 32

# BMP symbols that are emoji by default (the rest, like ✓ ★ ♥ → ☰, stay as text unless they carry U+FE0F)
BMP_EMOJI = set("⌚⌛⏩⏪⏫⏬⏰⏳◽◾☔☕♈♉♊♋♌♍♎♏♐♑♒♓♿⚓⚡⚪⚫⚽⚾⛄⛅⛎⛔⛪⛲⛳⛵⛺⛽✅✊✋✨❌❎❓❔❕❗➕➖➗➰➿⬛⬜⭐⭕")
MOD = set("️⃣") | {chr(c) for c in range(0x1F3FB, 0x1F400)}

def segments(s):
    i, n = 0, len(s)
    while i < n:
        c = s[i]; j = i + 1
        if 0x1F1E6 <= ord(c) <= 0x1F1FF and j < n and 0x1F1E6 <= ord(s[j]) <= 0x1F1FF: j += 1
        while j < n:
            if s[j] in MOD: j += 1
            elif s[j] == "‍" and j + 1 < n: j += 2
            else: break
        yield s[i:j]; i = j

def is_emoji(seg):
    c = ord(seg[0])
    return "️" in seg or c >= 0x1F000 or seg[0] in BMP_EMOJI

def svg_for(seg):
    cps = [f"{ord(c):x}" for c in seg]
    for name in ("-".join(c for c in cps if c != "fe0f") if "200d" not in cps else "-".join(cps), "-".join(cps), "-".join(c for c in cps if c != "fe0f")):
        p = os.path.join(SVG, name + ".svg")
        if os.path.exists(p): return p

OUTLINE = (91, 58, 41)                                  # the game's dark brown line colour (#5b3a29)

def sprite(path, colours=5):
    """Crisp pixel art: render big, cut the picture into a few flat colours, then let each 16x16 cell
    take the colour most of it has (no blurry in-between pixels), and draw the game's brown outline."""
    png = subprocess.run(["rsvg-convert", "-w", str(S * OVER), "-h", str(S * OVER), path], capture_output=True, check=True).stdout
    big = Image.open(io.BytesIO(png)).convert("RGBA")
    a = np.asarray(big)[..., 3] > 127
    rgb = Image.new("RGB", big.size, (0, 0, 0)); rgb.paste(big.convert("RGB"), mask=Image.fromarray((a * 255).astype(np.uint8)))
    # a touch brighter and more saturated, like the rest of the game
    from PIL import ImageEnhance
    rgb = ImageEnhance.Color(rgb).enhance(1.15)
    pal = rgb.quantize(colors=colours + 1, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    idx = np.asarray(pal); cols = np.array(pal.getpalette()[: (colours + 1) * 3]).reshape(-1, 3)
    out = np.zeros((S, S, 4), np.uint8); on = np.zeros((S, S), bool)
    for y in range(S):
        for x in range(S):
            m = a[y * OVER:(y + 1) * OVER, x * OVER:(x + 1) * OVER]
            if m.mean() < 0.5: continue
            cell = idx[y * OVER:(y + 1) * OVER, x * OVER:(x + 1) * OVER][m]
            k = np.bincount(cell).argmax()
            out[y, x] = [*cols[k], 255]; on[y, x] = True
    pad = np.pad(on, 1)
    for y in range(S):
        for x in range(S):
            if not on[y, x] and (pad[y, x + 1] or pad[y + 2, x + 1] or pad[y + 1, x] or pad[y + 1, x + 2]):
                out[y, x] = [*OUTLINE, 255]
    return out

def main():
    text = ""
    for f in sorted(glob.glob(os.path.join(ROOT, "src", "**", "*.js"), recursive=True)) + glob.glob(os.path.join(ROOT, "src", "*.html")):
        if os.path.basename(f) == "px-emoji.js": continue
        text += open(f, encoding="utf8").read()
    found = []
    for seg in segments(text):
        if is_emoji(seg) and seg not in found and svg_for(seg): found.append(seg)
    # a written ⭐️ and a bare ⭐ are the same picture
    keys = sorted(set(found), key=lambda s: (-len(s), s))
    pics, index = [], {}
    for k in keys:
        p = svg_for(k)
        if p not in index: index[p] = len(pics); pics.append(sprite(p))
    rows = (len(pics) + COLS - 1) // COLS
    sheet = Image.new("RGBA", (COLS * S, rows * S), (0, 0, 0, 0))
    for i, im in enumerate(pics): sheet.paste(Image.fromarray(im), ((i % COLS) * S, (i // COLS) * S))
    sheet.save(os.path.join(ROOT, "src", "px-emoji.png"), optimize=True)
    m = {k: index[svg_for(k)] for k in keys}
    js = open(os.path.join(ROOT, "tools", "px-emoji.template.js"), encoding="utf8").read()
    js = js.replace("/*MAP*/{}", json.dumps(m, ensure_ascii=False)).replace("/*COLS*/0", str(COLS)).replace("/*ROWS*/0", str(rows)).replace("/*S*/0", str(S))
    open(os.path.join(ROOT, "src", "px-emoji.js"), "w", encoding="utf8").write(js)
    print(f"{len(m)} emojis, {len(pics)} pictures, sheet {COLS * S}x{rows * S}")

if __name__ == "__main__": main()

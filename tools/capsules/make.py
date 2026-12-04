# Renders the Steam capsules: python3 tools/capsules/make.py [names…]  -> tools/capsules/out/<name>.png
import sys, os, json
from playwright.sync_api import sync_playwright
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.dirname(os.path.dirname(HERE))
OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
from layouts import LAYOUTS
names = sys.argv[1:] or list(LAYOUTS)
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--allow-file-access-from-files"])
    pg = b.new_page(viewport={"width": 1200, "height": 800})
    pg.add_init_script("localStorage.clear()")
    pg.goto("file://" + os.path.join(ROOT, "src", "index.html")); pg.wait_for_timeout(2500)
    pg.add_script_tag(path=os.path.join(HERE, "art.js"))
    pg.evaluate("document.fonts.load('700 16px \"Pixelify Sans\"')"); pg.wait_for_timeout(400)
    for n in names:
        W, H, L = LAYOUTS[n]
        data = pg.evaluate(f"capsule({W},{H},{json.dumps(L)}).toDataURL('image/png')")
        import base64; open(os.path.join(OUT, n + ".png"), "wb").write(base64.b64decode(data.split(",")[1])); print(n, W, H)
    b.close()

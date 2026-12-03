# Languages

Pawsport speaks ten languages: English, Turkish, Simplified Chinese, Japanese, Korean, Russian, German, French, Spanish and Brazilian Portuguese.

## How it works

- The game is written in **Turkish and English**. Every text table in the code is a `{ tr, en }` pair (or a `{ tr: {...}, en: {...} }` table) wrapped in `CatI18n.p(...)`.
- Every other language lives in **`src/lang/<id>.js`**, one file per language, keyed by the **English text**:
  ```js
  CatI18n.pack("de", { "Good morning": "Guten Morgen", ... });
  ```
- A text with numbers or names in it is a small function in the code, like `(n) => \`Pet ${n} times\``. Its pack entry is keyed `ƒ` + the English function's source, and the value is the translated function: `"ƒ(n) => `Pet ${n} times`": "(n) => `${n}× streicheln`"`. If the English source changes, that entry stops matching and the game falls back to English until it is translated again.
- One-off sentences in the code use `CatI18n.t("...")` or the tagged template ``CatI18n.tx`Hi ${name}` ``; the pack key has `{0}`, `{1}` … where the `${…}` parts were.
- Texts built from parts (`"{0} flag rug"`, `"{0} plush"`, `"{0} ({1})"` …) are translated once as templates; `CatI18n.derive` builds the rest.
- **Anything a pack doesn't have is shown in English**, so a missing line never breaks the game. City and dish names that are the same in English are left out of the Latin-alphabet packs on purpose.
- The first language is the player's **Steam language** (`steam:lang` in `main.js`), else the computer's. The player can change it in ⚙️ Settings or on a cat's card. The tray menu has its own small table in `main.js`.
- Dates use `CatI18n.locale()` (`de-DE`, `ja-JP` …).

## Fonts

- Latin and Cyrillic: Pixelify Sans (titles) and Nunito (text), from `src/fonts`.
- Chinese, Japanese and Korean titles: **Fusion Pixel 12px** (OFL), loaded by `CatI18n.font()` with the right glyph style for each language. Body text falls back to the system's CJK font.

## Adding or changing a text

1. Write it in Turkish and English as usual (in a `CatI18n.p` table, or with `CatI18n.t` / `CatI18n.tx`).
2. See what's missing:
   ```bash
   node tools/i18n/static-keys.js
   python3 tools/i18n/missing.py
   ```
   `tools/i18n/en.json` then lists every English text (with its Turkish one and where it is used).
3. Add the new lines to each `src/lang/<id>.js`.

## Before launch

Machine-quality isn't enough for a paid game: have a native speaker read at least the Chinese, Japanese and Korean packs. Glossary used so far: coins 🪙, stars ⭐, paw points 🐾, **Paw Path** (zh 爪爪之路, ja 肉球ロード, ko 발바닥 길, ru Тропа лапок, de Pfotenpfad, fr Chemin des pattes, es Camino de patitas, pt Caminho das patinhas).

# Pawsport Arcade DLC — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the DLC infrastructure (loader, DLC tab in the menu, in-game runtime) and the first mini game, the plane ride, played on the desktop with the player's own cat.

**Architecture:** The main process scans `dlc/*/manifest.json`, asks Steam whether each pack is owned, and serves the list over IPC. The renderer loads owned packs' scripts, which call `PawsportDLC.register(...)`. A runtime puts a full-screen stage canvas over the world, borrows the chosen cat (`arcadeOff`), captures input and always gives the desktop back when the game ends, however it ends.

**Tech Stack:** Electron, plain JS (no bundler), canvas 2D, steamworks.js, Node `node:assert` for main-process tests, Python Playwright + Chrome for renderer tests (same pattern as the existing harness).

**Spec:** `docs/superpowers/specs/2026-12-04-dlc-arcade-design.md`

## Global Constraints

- Pack folder: `dlc/<pack>/manifest.json` = `{ "id": "arcade", "appId": 0, "version": 1, "games": ["plane","tower","bombs","runner","fishing"] }`. `appId` stays 0 until Steamworks gives one.
- Ownership: `!app.isPackaged` → owned; Steam running → `steam.apps.isDlcInstalled(appId)`; packaged without Steam → locked. Env `PAWSPORT_DLC_LOCKED=1` forces locked (for testing).
- `build.files` must not include `dlc/**` (the DLC ships as its own Steam depot).
- Rewards: no 15-minute cooldown in DLC games; coins capped at **150 per game per day**; XP uncapped. No entry fee.
- Saves under `L.extra.dlc[gameId]` (best score, collections, upgrades, `{ day, coins }` for the cap).
- Esc or the × button always ends the game. After any end (normal, Esc, thrown error) the stage is removed, `arcadeOff` cleared and click-through restored.
- Cats on a job, at the park, visiting, or too tired cannot be picked.
- All text through `CatI18n` in all 10 languages (en, tr, zh, ja, ko, ru, de, fr, es, pt).
- All-ages content only. Commits as `chaivetta`, no attribution lines, never commit `package-lock.json`.

## Review Focus

1. A game's `update`/`render` throws mid-round → the runtime ends the round, shows nothing broken, the desktop is clickable again and the cat is back.
2. No eligible cat (all at work/park, or too tired) → the picker says so instead of opening empty.
3. Window resized or display changes during a round → stage canvas resizes; the game reads `ctx.W/ctx.H` each frame.
4. Coin cap across midnight → the day key resets, coins count from 0 again.
5. `dlc/` folder missing, or a manifest with bad JSON → base game starts normally, the DLC tab shows the locked view, the error goes to the dev log.

---

### Task 1: Pack loader in the main process

**Files:**
- Create: `dlc-loader.js` (root, next to `main.js`)
- Modify: `main.js` (IPC `dlc:list`), `preload.js` (`dlcList`)
- Test: `tests/dlc-loader.test.js`

**Interfaces:**
- Produces: `listPacks(root: string, opts: { dev: boolean, steam: object|null, forceLocked: boolean }) => Array<{ id, version, appId, games: string[], owned: boolean, base: string /* file:// URL of the pack folder */ }>`; IPC `dlc:list` (sync) returns the same array; `window.deskcat.dlcList()`.

- [ ] **Step 1: Write the failing tests** — `node tests/dlc-loader.test.js` with `node:assert`, using temp folders:
  - `listPacks(tmp, {dev:true})` with one valid pack → one entry, `owned === true`, `games.length === 5`, `base` starts with `file://`.
  - `dev:false, steam:null` → `owned === false`.
  - `dev:false, steam:{ apps:{ isDlcInstalled: id => id === 42 } }`, appId 42 → owned; appId 7 → not owned.
  - `forceLocked:true, dev:true` → `owned === false`.
  - A folder with broken JSON next to a valid one → only the valid one returned, no throw.
  - `root` that doesn't exist → `[]`.
- [ ] **Step 2: Run** `node tests/dlc-loader.test.js` — expect failure (module missing).
- [ ] **Step 3: Implement `listPacks`.** Root in `main.js`: dev → `path.join(__dirname, "dlc")`; packaged → `path.join(path.dirname(app.getPath("exe")), "dlc")`. Wrap `isDlcInstalled` in try/catch (false on error). Log skipped manifests through the existing dev log.
- [ ] **Step 4: Run** the test — all pass. `npm start` still launches with and without a `dlc/` folder.
- [ ] **Step 5: Commit** `feat: DLC pack loader and dlc:list IPC`.

### Task 2: Renderer registry and script loading

**Files:**
- Create: `src/dlc.js`
- Modify: `src/index.html` (script tag after `i18n.js`, call `PawsportDLC.init()` after the world exists)
- Test: `tests/browser/t_dlc_registry.py`

**Interfaces:**
- Consumes: `deskcat.dlcList()` (Task 1). In a plain browser (no bridge) `init()` uses `window.__dlcListOverride` if set, else `[]`.
- Produces: `PawsportDLC.register(def)`, `PawsportDLC.init(): Promise<void>`, `PawsportDLC.packs(): Pack[]`, `PawsportDLC.games(): Array<{ id, pack, owned, loaded, failed, def|null }>`, `PawsportDLC.onChange(fn)`.
  `def = { id, pack, icon, name(): string, blurb(): string, start(ctx) => { update(dt), render(g), key?(e), pointer?(e), end?() } }`.

- [ ] **Step 1: Failing test** — page with `__dlcListOverride = [{ id:"arcade", owned:true, games:["plane"], base:"file:///…/dlc/arcade/" }]` and a fixture `tests/browser/fixtures/arcade/games/plane.js` that registers `{id:"plane"}`: after `init()`, `games()` has `plane` with `loaded:true`. A second fixture game that throws at load → `failed:true`, the other still `loaded`. A pack with `owned:false` → its games listed with `loaded:false` and no `<script>` added.
- [ ] **Step 2: Run** `python3 tests/browser/t_dlc_registry.py` — fails.
- [ ] **Step 3: Implement.** Load order per owned pack: `i18n.js` (if present) then `games/<id>.js`, each via a `<script>` tag awaiting `onload`/`onerror`; a script error marks only that game failed.
- [ ] **Step 4: Run** — passes; existing `t_reg.py` still `errors: []`.
- [ ] **Step 5: Commit** `feat: DLC registry and pack script loading`.

### Task 3: Game runtime (stage, borrowed cat, input, rewards)

**Files:**
- Create: `src/arcade-runtime.js`, `src/arcade.css`
- Modify: `src/cat.js` (`arcadeOff` treated like `jobOff`: no update, not drawn, not hit-testable; export `drawCatSprite`), `src/index.html` (`syncIgnore` uses `overCat || overUI || arcadeOn`)
- Test: `tests/browser/t_arcade_runtime.py`

**Interfaces:**
- Consumes: `PawsportDLC.games()` (Task 2); `window.CatLife` (`L`); `bridge.setIgnore`; `portrait()` in `cat.js`.
- Produces: `PawsportArcade.start(gameId: string, cat: Cat) => boolean`, `PawsportArcade.end(result?)`, `PawsportArcade.isOn: boolean`, `PawsportArcade.eligible(cat) => { ok: boolean, why?: "job"|"park"|"guest"|"tired" }`.
  ctx given to games: `{ cat, W, H, floor, scale, drawCat(g, x, y, { pose, phase, flip, k }), sound: { meow(), purr() }, sfx(name), reward({ coins, xp }) => coinsActuallyGiven, save(obj), load() => obj, achievement(id), end(result) }`.

- [ ] **Step 1: Failing tests** with a stub game registered in the page:
  - `start("stub", cat)` → `.arcade-stage` canvas exists, `cat.arcadeOff === true`, `isOn === true`, ignore flag false.
  - Press Escape → stage gone, `arcadeOff` falsy, `isOn` false, cat state `"happy"`.
  - Stub whose `update` throws on frame 3 → same clean-up as Esc, no page error escapes.
  - `reward({coins:100})` twice in one day → returns 100 then 50; with the day key changed to yesterday → 100 again.
  - `eligible` false with `why:"job"` for a cat with `profile.job`.
  - Resize the viewport mid-round → canvas size follows, `ctx.W` updated.
- [ ] **Step 2: Run** `python3 tests/browser/t_arcade_runtime.py` — fails.
- [ ] **Step 3: Implement.** Own RAF loop (book next frame first, try/catch the step, same as the world loop); on any end path run one `cleanup()`; world keeps running underneath; queue wishes/visitors while `isOn` (the existing toast/visitor code checks `PawsportArcade.isOn`). Tiredness: use the cat's existing need values; "too tired" threshold is the builder's call, keep it in one constant.
- [ ] **Step 4: Run** — passes; `t_reg.py` clean.
- [ ] **Step 5: Commit** `feat: arcade runtime with borrowed cat, rewards cap and safe clean-up`.

### Task 4: DLC tab in the menu, cat picker, locked view

**Files:**
- Create: `src/arcade.js` (panel, same API shape as other panels: `open, close, render, isOpen`)
- Modify: `src/hub.js` (group `["dlc", "🕹️", "DLC", "DLC", ["arcade"]]` before settings; page `["arcade", "🕹️", "Arcade", "Arcade"]`), `src/index.html` (panels map), `src/lang/*.js` (new strings), `main.js`/`preload.js` (`openStore(appId)` → `shell.openExternal("steam://store/" + appId)`)
- Test: `tests/browser/t_arcade_menu.py`

**Interfaces:**
- Consumes: `PawsportDLC.games()`, `PawsportArcade.start/eligible`.
- Produces: nothing new for later tasks.

- [ ] **Step 1: Failing tests:** hub shows the DLC group; owned pack → 5 cards, `plane` card has "Play", unbuilt games show "Soon"; `owned:false` → cards dimmed with lock and a store button; "Play" opens the picker listing only eligible cats; no eligible cat → message instead of an empty list; choosing a cat closes the menu and starts the game. Run the page in `tr` and `ja` and check no English fallback strings on the panel.
- [ ] **Step 2: Run** — fails.
- [ ] **Step 3: Implement** using the market panel's styles (`.mk-*`), best score from `L.extra.dlc[id].best`.
- [ ] **Step 4: Run** the new test plus `t_reg.py`, `t_jump.py`, `t_tour.py` (add `arcade` to its page list) — clean.
- [ ] **Step 5: Commit** `feat: DLC tab with game cards, cat picker and locked view`.

### Task 5: Pack files and the plane game

**Files:**
- Create: `dlc/arcade/manifest.json`, `dlc/arcade/i18n.js`, `dlc/arcade/games/plane.js`
- Test: `tests/browser/t_plane.py`

**Interfaces:**
- Consumes: `PawsportDLC.register`, the ctx from Task 3.

Game rules (from the spec): the cat boards a plane that flies in from the left; hold mouse button or Space → climb, release → sink; the world scrolls left; obstacles birds, clouds, kite strings; pickups fish (coins), magnet, shield, turbo; speed grows over time; one hit = crash unless shielded (shield is used up); score = distance; fish turn into coins through `ctx.reward`. Pixel style matching the game (brown `#5b3a29` outlines, warm colours). Spawning uses a seedable RNG (`ctx.rng` or a local mulberry32) so tests are deterministic.

- [ ] **Step 1: Failing tests** (seeded, stepping the game by calling its `update` directly with fixed `dt`):
  - Holding input for 1 s raises the plane; releasing lowers it; it never leaves `[0, ctx.H]`.
  - A forced collision without shield → `ctx.end` called with `{ score > 0 }`; with shield → shield gone, round continues.
  - Collecting 3 fish → `reward` called with 3 coins total.
  - Speed at t=60 s > speed at t=0.
  - New best saved via `ctx.save` and shown on the card afterwards.
- [ ] **Step 2: Run** `python3 tests/browser/t_plane.py` — fails.
- [ ] **Step 3: Implement** `plane.js` (one file; no globals besides the `register` call).
- [ ] **Step 4: Run** — passes. Then play it once in the real app on the Mac (`npm start`), take a screenshot, check the cat is drawn with its own coat and the desktop is clickable afterwards.
- [ ] **Step 5: Commit** `feat: Pawsport Arcade pack with the plane ride`.

### Task 6: Release notes for the depot

**Files:**
- Modify: `docs/STEAM.md` (DLC section: create DLC app, put its id in `manifest.json`, separate depot containing `dlc/arcade/`, install path next to the exe), `README.md` (one line on `dlc/` and `PAWSPORT_DLC_LOCKED`)

- [ ] **Step 1:** Write the section; confirm `package.json` `build.files` doesn't pick up `dlc/**` by running `npm run dist:steam` and listing the output for a `dlc` folder (expected: absent).
- [ ] **Step 2: Commit** `docs: how to ship the Arcade DLC depot`.

# Snow Friends — project notes for Claude

A PWA for a 4-year-old (tablet first, landscape and portrait). Three games in a winter world with real-time 3D:
**Spell** (English words, drag or tap letters into slots), **Match** (memory pairs), **Odd one** (odd one out).
Owner: Assaf (Hebrew/English). The child's screens are English and left-to-right; the parent area is Hebrew (RTL) by
default with an English switch. Repo: `aybc2025/snow-friends`, deployed to GitHub Pages at `/snow-friends/`.
The approved spec is `snow-friends-spec-v2.html` (delivered in chat; decisions are summarised here).

## Commands
- `npm install` — also enables the pre-commit secret scan (`prepare` sets `core.hooksPath=.githooks`)
- `npm run dev` / `npm run build` / `npm run preview` (preview serves at `http://127.0.0.1:4173/snow-friends/`)
- `npm test` — pure game logic (`tests/logic.test.mjs`)
- `npm run scan` — secret scan of staged files; `bash scripts/secret-scan.sh --all` scans everything
- `python3 -I icon-design/make_icons.py` — regenerate `public/icons/*.png` (8× supersampled)
- `node scripts/list-emoji.mjs | python3 -I icon-design/make_emoji.py` — regenerate `src/assets/emoji/*.png` from Noto Color Emoji
- E2E (Playwright + Chromium, run against `npm run preview`): `python3 -I tests/e2e/play.py 1024 768 3d` (also `768 1024 3d`, `1024 768 simple`),
  `tests/e2e/parent.py` (parent area, settings, offline), `tests/e2e/check_install.py <url>` (PWA installability)

## Decisions that are settled (do not re-litigate)
- Name "Snow Friends". Characters are **original**: Mira and Tali (sisters), a penguin and a snowman. No third-party characters or branding.
- Look of the sisters (set by Assaf): both have light skin and **plaits, no bun or puffs**. Mira: silver hair, two plaits, lilac coat, ice tiara. Tali: light-brown hair, one plait (viewer's right), dress with a black top and a blue skirt. The plaits hang from the body group (root beside the head), so they do not turn with the head.
- Real-time 3D with Three.js (not PNG sprites). Procedural stylised characters, no GLB files.
- Rewards are stars only. No sticker album. No text the child must read: labels are Spell / Match / Odd one.
- Spell: tile fits any free slot with the same letter (duplicates interchangeable). Tap tries the first free slot (wrong = flies there and slides back, silent). Hint after 6 s idle. Optional child-name word (≤ 8 letters, level matches length).
- Levels: sets of 5 rounds (set 1 → L1, 2 → L2, 3 → L3, then mixed). Parent can pin a level per game.
- Odd one (made harder at Assaf's request): most rounds are **three different things from one group + one that does not belong** (three winter things and a watermelon). Groups live in `src/data/oddSets.js`; every picture is in exactly one group so there is never a second right answer (no penguin or plane among the groups). L1: outsider from a far group; L2: from an easy-to-mix-up group (`NEAR`, e.g. a summer thing among winter things) 6 times in 10; L3: always a near group, plus 1 round in 4 of one different colour/shape/size. Winter is the group of three most often; the same group never comes twice in a row.
- Parent area opens with a 2 s hold on the gear (Home, top-start). Native `<dialog>`.
- No backend, no accounts, no network calls. All state is in `localStorage` under the `snow-friends:` prefix.

## Visual system (declared; every value lives in `src/styles/tokens.css`)
- **Palette**: dusk-900 `#171a40` · dusk-800 `#22265c` · dusk-700 `#323883` · snow `#f7f9ff` (edge `#c3cdee`) · coral `#ff7f8f` (edge `#d9506a`) · saffron `#ffd05a` (edge `#d9a21f`) · lilac `#b8a4ff` (edge `#8c76dd`) · mint `#72e3b5` (edge `#3fb88a`) · ink = dusk-900. Skin/hair tones are illustration-only.
- **Contrast**: ink/snow 15.9, snow/dusk-800 13.3, snow/dusk-700 9.8, ink/saffron 11.5, ink/mint 10.6, ink/coral 6.9. `snow-edge` on snow is 1.5: decoration only, never a form border or text. Hover/danger states must keep ≥ 4.5 for text.
- **Type**: Andika 700 for everything the child sees (letters, labels); Rubik 500/700 for the parent area (Hebrew + Latin). Both bundled with `@fontsource` (latin / hebrew subsets) so they work offline. Sizes are tokens (`--fs-*`); input text is `--fs-body` (≥ 16 px, no iOS zoom).
- **Spacing/radius**: 8 px scale (`--s1…--s8`); one radius strategy, large and uniform (`--r` 24 px, `--r-s` for small rectangles). Game sizes are design units: `--u` px (set from the viewport by `useOrientation`; landscape designed at 1024×768, portrait at 820 wide). Touch targets ≥ 48 px (`--tap`).
- **Elevation**: one level — a hard paper-cut ledge `0 var(--edge) 0 <edge colour>` under every surface; pressed = the ledge shrinks and the surface moves down. No blurred drop shadows in the DOM (the 3D layer has its own).
- **Motion**: ease-out `cubic-bezier(.23,1,.32,1)` for entering/feedback, ease-in-out `cubic-bezier(.77,0,.175,1)` for moves; press 120 ms, fly 300 ms, flip 380 ms; hold-to-open fills 2 s linear and releases in 200 ms. Never `transition: all`; animate transform/opacity (individual `translate`/`scale`/`rotate` for effects so they never fight a tile's own `transform`). Hover only inside `@media (hover:hover) and (pointer:fine)`. `prefers-reduced-motion` → Simple graphics on Auto.
- The parent area uses logical CSS properties only (no `left`/`right`). The tile layer in Spell is the one deliberate physical-position exception (child screens are always LTR).

## Architecture
- **DOM is the source of truth** for layout, input and accessibility. In 3D mode the DOM elements are transparent proxies (`[data-skin]`) and `src/stage/runtime.js` draws 3D meshes that mirror each element's rect every frame (`useProxy`, `data-fx-id` ids). `[data-keep]` children (ghost letters, speaker badge) stay visible. Focus rings always stay visible.
- **Engines vs effects**: game hooks (`useSpelling`, `useMemoryGame`, `useOddOne`) own the rules and only `emit()` events (`src/lib/events.js`). `FxBridge` (sound, speech, 3D reactions) and `FlatCharacters` (Simple mode) listen. Engines never import effects.
- **Graphics tiers** (`useGraphicsTier`): `high` / `low` / `simple`. No WebGL, a lost context, reduced motion (on Auto) or `graphics: 'simple'` → Simple (DOM/CSS skin + SVG friends; Three.js is never downloaded: it is a dynamic `import()` chunk). Auto starts high; a watchdog (45 warm-up frames, then 150 sampled; < 38 fps) steps down and remembers it (`perfTier`). `?gfx=simple|low|3d` forces a mode (troubleshooting and tests; `3d` also disables the step-down).
- **Spell tile board**: tiles live on one absolute layer, positioned by `--x/--y` (anchor = tray cell or slot rect, measured in `useLayoutEffect`) plus `--dx/--dy` (drag offset from `useDragTile`); a CSS transition on `transform` makes flights and slide-backs. Transitions stay off until two frames after (re)measuring (`data-live`) so tiles never fly in from the corner. Placed tiles stay mounted (so the 3D mesh is not recreated).
- Emoji pictures are pre-rendered Noto PNGs (`src/assets/emoji`, inlined by Vite) so they look the same everywhere and work offline.
- Updates: `registerType: 'prompt'`. The waiting service worker is applied when the child is back on the Home screen (`useUpdateOnHome`); the parent dialog shows "update now".

## PWA rules (do not break)
- Manifest `id` is `${BASE}app`, **different from** `start_url`/`scope` (`${BASE}`). Real PNG icons (192, 512, 512-maskable). If a user ever reports "already installed" with no app, change `id` to a new value in the same commit that fixes the cause.
- The origin `aybc2025.github.io` is shared with the owner's other apps: Workbox `cacheId` is `snow-friends` (caches are `snow-friends-*`), storage keys use `snow-friends:`, assets are relative to `BASE`. Never add a blanket "delete every other cache" step.
- Manifest `lang: he`, `dir: rtl` was part of the approved spec (parent default); the child UI itself is `lang="en" dir="ltr"` in `index.html`.

## Testing notes
- Headless Chromium (SwiftShader) is slow and its `requestAnimationFrame` clock is virtual; use `?gfx=3d` so the slow-device step-down never kicks in, and test one WebGL page at a time.
- A change counts as done only when `npm test`, `npm run build`, the e2e scripts and `check_install.py` all pass and the screens have been looked at in both orientations.

## Not verified from the build sandbox
- Android install (desktop Chromium installability passes), 3D frame rate on the real tablet, and which English TTS voices the tablet offers. The live site could not be reached from the sandbox.

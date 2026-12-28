# Build and Test Report

Date: 2026-12-28

## Environment

- Node: v24.14.1
- npm: 11.11.0
- PlayCanvas: 2.24.4 (existing package dependency)
- Vite: 6.4.6 (resolved from existing Vite 6 range)

## Commands and outcomes

- `npm install` — passed; installed the declared dependencies and updated the lockfile metadata.
- Initial `npm run build` before scene repairs — passed. Vite emitted the existing large-chunk advisory (about 2.97 MB minified PlayCanvas bundle).
- `npm run build` after scene, script and config repairs — passed; 1,398 modules transformed and production files emitted. The same large-chunk advisory remains.
- `npm run dev -- --host 127.0.0.1` inside the sandbox — blocked with `listen EPERM`.
- The same dev command with approved elevated execution — passed; Vite served `http://127.0.0.1:5173/`. A later restart selected `http://127.0.0.1:5174/` because port 5173 was still occupied.
- HTTP preview check — `curl -I` to `http://127.0.0.1:5174/` returned HTTP 200; the scene-referenced GLB URL returned HTTP 200 and 1,331,720 bytes. This checks serving only.
- Browser preview — not visually verified. The available browser bridge returned “browser access host is unavailable.” No claim is made about rendered appearance, camera switching, movement, or browser console cleanliness.

- Final scene build after adding authored stadium primitives and batsman startup camera — passed on 2026-12-28; Vite emitted a 74.63 kB scene JSON.
- Live scene response from port 5174 — HTTP 200; parsed response contained 48 entities, including 20 procedural stadium detail entities. Parsed camera state showed PlayerCamera enabled, OverviewCamera disabled, and Player at [0, 0, -18].

## Remaining validation

Open the local URL in a browser with WebGL/WebGPU support, check the console, verify the stadium framing, press V to switch camera modes, click the canvas to lock the pointer, use WASD and mouse look, and press Escape to release pointer lock. The runtime movement and legacy-script compatibility remain unverified until that check can run.


## Phase 2 environment work (2026-12-28)

- Added the procedural stadium builder as a PlayCanvas legacy script and connected its script asset to the exported config and Root entity.
- `node --check` on stadiumBuilder and firstPersonMovement — passed.
- PlayCanvas normal-generation API smoke check — passed.
- Final `npm run build` — passed; Vite bundled the stadium builder and revised scene.
- Local Vite app and builder script endpoints — HTTP 200.
- Browser rendering/console — not verified; browser host unavailable. Phase 2 remains in progress.

## Playable game modules (2026-12-28)

- `npm test` — passed, 9 scoring tests.
- `node --input-type=module -e "await import('./src/game/GameRuntime.js')"` — passed.
- `node --check` on the stadium builder, controller, actor factory, ball simulation, fielding AI, HUD and audio manager — passed.
- Final `npm run build` — passed; Vite emitted a standalone `GameRuntime` chunk, stadium builder chunk, scene and engine bundle.
- Vite HTTP checks — `/`, `/src/main.mjs`, `/src/game/GameRuntime.js`, `/src/game/gameConfig.js` and the original GLB all returned HTTP 200.
- Browser render and console — not inspected. The browser access host remains unavailable, so all game controls and visual acceptance still require manual browser verification.

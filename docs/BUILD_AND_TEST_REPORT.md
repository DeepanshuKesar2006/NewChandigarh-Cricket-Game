# Build and Test Report

Date: 2026-12-29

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

## Crowd and publishing update (2026-12-29)

- Backed up the edited stadium builder and docs under `backups/2026-12-29/` before changes.
- `npm test` — passed; all 9 existing scoring tests passed.
- `node --check src/scripts/stadiumBuilder.js` — passed after adding batched crowd meshes.
- `node --input-type=module -e "await import('./src/game/GameRuntime.js')"` — passed.
- `npm run build` — passed; 1,407 modules transformed. Vite still reports the existing 3.03 MB minified engine chunk advisory.
- `npm run preview -- --host 127.0.0.1` — sandbox launch was blocked by `listen EPERM`; an approved elevated preview server started at `http://127.0.0.1:4173/`.
- Elevated HTTP checks — preview page, emitted scene JSON and stadium builder JavaScript each returned HTTP 200.
- Browser rendering and console — not visually inspected; browser access remains unavailable. HTTP 200 confirms serving only and does not verify that the stadium/crowd render correctly or that game controls work.

## Bowling direction, running and team selection (2026-12-29)

- Backed up the existing cricket runtime, rules, HUD, actor factory, config and tests in `backups/2026-12-29/` before the gameplay changes.
- Fixed deliveries to begin from the opposite end, travel toward the current striker, and test only that striker's wicket. End-of-over changes reverse delivery direction.
- Added automatic procedural between-wicket running. Two batter actors move between the wickets with arm/leg swing; completed crossings are scored and rotate the striker.
- Added a team/player picker for India, Australia, seven other international teams and all ten IPL franchises. Users choose two opening batters and an opening bowler for each side. Roster names are featured arcade pools, not claims about current squads.
- `npm test` — passed, 12 tests including both bowling directions, team list and two-innings player lineups.
- `node --input-type=module -e "await import('./src/game/GameRuntime.js')"` and syntax checks for changed game modules — passed.
- `npm run build` — passed; 1,408 modules transformed. Existing ~3.03 MB minified engine bundle warning remains.
- `npm run dev -- --host 127.0.0.1` — sandbox blocked listener with `EPERM`; elevated Vite started at `http://127.0.0.1:5175/`. Dev page, runtime module and roster module returned HTTP 200.
- Browser screenshot/console — unavailable; Chrome computer-use permission was not granted. Visual movement, camera framing and in-browser behavior remain unverified.
- Created `NewChandigarh_Cricket_Vite_Source.zip` with the source, assets, tests and docs, excluding generated dependencies/build/backups. `unzip -t` reported no errors. This is a Vite source archive, not a cloud Editor export archive.
- Prepared a manual Editor port kit, passed `node --check` on its `.mjs` assets, and imported its bootstrap in Node. Both the full source archive and `NewChandigarh_PlayCanvas_Editor_Script_Port.zip` passed `unzip -t`; neither was imported into a cloud project.

## Boundary and victory presentation (2026-12-29)

- Added dedicated F/G timed boundary controls. The four shot uses a low trajectory; the six shot uses a lofted trajectory. Both bypass fielder pickup so the requested boundary attempt can reach the rope.
- Added a physics-step test using the same integration code as BallSimulation: four bounces before the oval and six clears it, from either striker end.
- Added transient confetti and FOUR/SIX callouts for boundary events. The match-complete card identifies the winning team, displays both innings' scores and the result margin, and triggers a longer confetti party.
- `npm test` — passed, 14 tests. Syntax checks and local Editor-port bootstrap import — passed. `npm run build` — passed; the PlayCanvas engine chunk warning remains.
- Browser visual/console verification remains unavailable. Confetti and the final overlay are code/build checked but not visually inspected in this session.

## Stadium daylight, bowling targets and second innings (2026-12-30)

- Added a procedurally generated daytime sky and cloud texture, stronger ambient and pitch fill light, visible stepped seating and stair treads, pavilion name signage, landscaped access roads, parking, trees, low-rise buildings and distant ridges.
- Increased ambient response on player materials to brighten the batsman view under the stadium roof.
- Bowling now offers pace choices from 90 to 162 km/h, line, length presets and a 2–16 m pitch spot slider. The marker and delivery trajectory use the selected spot.
- The second innings begins after a four-second break, or immediately with the Bowl now button or Space.
- `npm test` — passed, 16 tests, including target pitch validation from both ends at multiple speeds.
- `npm run build` — passed, 1,408 modules transformed. Vite continues to report its existing large PlayCanvas engine chunk advisory.
- `node --check src/scripts/stadiumBuilder.js` and Node ESM import of `GameRuntime.js` — passed.
- Browser rendering and browser console could not be inspected because the browser access host is unavailable. The new sky texture, lighting and stadium detail are build checked but not visually verified.
- The updated dev server is running at `http://127.0.0.1:5177/`. HTTP checks for `/`, `/src/scripts/stadiumBuilder.js` and `/src/game/GameRuntime.js` returned 200 on 2026-12-30.

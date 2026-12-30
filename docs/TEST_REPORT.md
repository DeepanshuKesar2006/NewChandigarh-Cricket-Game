# Test Report

Date: 2026-12-30

## Automated checks

- `npm test` — passed: 16 tests covering scoring, extras, strike rotation, a non-striker run-out after an odd crossing, selected pitch spots at both ends and at express pace, selected team lineups across innings, boundary trajectories and the international/IPL teams.
- `node --input-type=module -e "await import('./src/game/GameRuntime.js')"` — passed; ESM runtime dependency graph imports in Node.
- `npm run build` — passed; Vite bundled the PlayCanvas application, stadium builder and game runtime module. The PlayCanvas bundle still exceeds Vite's default chunk warning threshold; no warning was suppressed.
- Earlier `node --check` checks for `stadiumBuilder.js` and `firstPersonMovement.js` passed.
- After adding crowd silhouettes, gameplay updates and boundary celebrations, `node --check` and `npm run build` passed (1,408 modules transformed; existing large-chunk warning remains).
- After adding called runs, run-out scoring, fielder throws, ball-follow and umpire cameras, and actor detail, `npm test` passed (15 tests) and `npm run build` passed (1,408 modules transformed; Vite's existing large-chunk warning remains).
- After adding the stadium surroundings and sky, brighter lighting, bowling pitch targeting, express pace and automatic second-innings transition, `npm test` passed (16 tests), `npm run build` passed (1,408 modules transformed), and `node --check src/scripts/stadiumBuilder.js` passed.
- The generated sky and pavilion sign use browser Canvas textures at runtime. This path is included in the production bundle but remains unverified in a visual browser session.

## Preview checks

- The Vite page and game script endpoints have returned HTTP 200.
- The production preview page, emitted scene JSON, and stadium builder JavaScript each returned HTTP 200 on 2026-12-29.
- The updated Vite development page, `GameRuntime.js`, and `teams.js` each returned HTTP 200 at `http://127.0.0.1:5177/` on 2026-12-29.
- The updated stadium script endpoint also returned HTTP 200. The source ZIP passed `unzip -t` with no errors.
- Editor-port `.mjs` assets passed syntax checks and its bootstrap imported under Node; the Editor port still needs manual cloud scene setup and launch verification. Both generated ZIP archives passed `unzip -t`.
- Browser rendering, game controls and console were not inspected because the browser access host is unavailable. The following remain unverified: stadium runtime builder success in a browser, menu, camera view, batting timing, bounce, fielding, score updates and audio playback.
- On 2026-12-30, the updated Vite server started at `http://127.0.0.1:5177/` (port 5175 was occupied). The page and `src/game/GameRuntime.js` endpoints returned HTTP 200. This confirms serving only, not visual rendering or game input.

## Manual browser test

1. Open `http://127.0.0.1:5177/` and reload.
2. Select India vs Australia (or an IPL team), select two openers and one opening bowler for each side, then start a one-over match.
3. Verify the delivery comes from the far end toward the striker; a wicket on the bowler's end must not be called bowled.
4. Choose line, length and pace. Press Space or click Bowl, then time J/K; A/D aims the shot.
5. After contact, tap R or click Call run for each desired crossing. Verify both runners move in the sideline view, only completed crossings score, and odd runs change striker. Let a fielder pick up and throw while a crossing is underway to check the run-out path.
6. Press C for umpire view and V to return to batting/overview modes. Check the ball tracker while a hit travels.
7. Try timed F/G shots and confirm they reach the rope for FOUR/SIX with confetti. Test wide/no-ball, wicket, innings break, pause/resume, winner/margin card, victory confetti and browser console. Inspect the crowd/stands visually.

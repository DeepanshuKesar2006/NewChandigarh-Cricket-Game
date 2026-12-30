# Test Report

Date: 2026-12-29

## Automated checks

- `npm test` — passed: 14 tests covering scoring, extras, strike rotation, selected team lineups across innings, delivery direction from both ends, both boundary-shot trajectories and the available international/IPL teams.
- `node --input-type=module -e "await import('./src/game/GameRuntime.js')"` — passed; ESM runtime dependency graph imports in Node.
- `npm run build` — passed; Vite bundled the PlayCanvas application, stadium builder and game runtime module. The PlayCanvas bundle still exceeds Vite's default chunk warning threshold; no warning was suppressed.
- Earlier `node --check` checks for `stadiumBuilder.js` and `firstPersonMovement.js` passed.
- After adding crowd silhouettes, gameplay updates and boundary celebrations, `node --check` and `npm run build` passed (1,408 modules transformed; existing large-chunk warning remains).

## Preview checks

- The Vite page and game script endpoints have returned HTTP 200.
- The production preview page, emitted scene JSON, and stadium builder JavaScript each returned HTTP 200 on 2026-12-29.
- The updated Vite development page, `GameRuntime.js`, and `teams.js` each returned HTTP 200 at `http://127.0.0.1:5175/` on 2026-12-29.
- The updated stadium script endpoint also returned HTTP 200. The source ZIP passed `unzip -t` with no errors.
- Editor-port `.mjs` assets passed syntax checks and its bootstrap imported under Node; the Editor port still needs manual cloud scene setup and launch verification. Both generated ZIP archives passed `unzip -t`.
- Browser rendering, game controls and console were not inspected because the browser access host is unavailable. The following remain unverified: stadium runtime builder success in a browser, menu, camera view, batting timing, bounce, fielding, score updates and audio playback.

## Manual browser test

1. Open `http://127.0.0.1:5175/` and reload.
2. Select India vs Australia (or an IPL team), select two openers and one opening bowler for each side, then start a one-over match.
3. Verify the delivery comes from the far end toward the striker; a wicket on the bowler's end must not be called bowled.
4. Choose line, length and pace. Press Space or click Bowl, then time J/K; A/D aims the shot.
5. Switch to overview with V and watch both players run between wickets. Check completed runs, striker names and the next delivery direction after the over.
6. Try the timed F and G shots and confirm they reach the rope for FOUR/SIX with the confetti. Test wide/no-ball, fielder pickup, wicket, innings break, pause/resume, the winner/margin card, victory confetti and browser console. Inspect the crowd/stands visually.

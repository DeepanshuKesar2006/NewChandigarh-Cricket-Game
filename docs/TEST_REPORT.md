# Test Report

Date: 2026-12-28

## Automated checks

- `npm test` — passed: 9 tests for dot ball, one/two/three runs, four/six, legal ball/over display, wide, bye, no-ball, wicket/duplicate resolution, and second-innings target/result.
- `node --input-type=module -e "await import('./src/game/GameRuntime.js')"` — passed; ESM runtime dependency graph imports in Node.
- `npm run build` — passed; Vite bundled the PlayCanvas application, stadium builder and game runtime module. The PlayCanvas bundle still exceeds Vite's default chunk warning threshold; no warning was suppressed.
- Earlier `node --check` checks for `stadiumBuilder.js` and `firstPersonMovement.js` passed.

## Preview checks

- The Vite page and game script endpoints have returned HTTP 200.
- Browser rendering, game controls and console were not inspected because the browser access host is unavailable. The following remain unverified: stadium runtime builder success in a browser, menu, camera view, batting timing, bounce, fielding, score updates and audio playback.

## Manual browser test

1. Open `http://127.0.0.1:5173/` and reload.
2. Click **Start Match**, choose one over, then start.
3. Choose line, length and pace. Press Space or click Bowl.
4. Try J/K when the ball reaches the batter; A/D changes shot side.
5. Try Wide off/leg and the No-ball checkbox. Check the score, over history and fielder response.
6. Use V for overview, Shift to run, and Escape to pause. Check browser console for the first red error if anything fails.

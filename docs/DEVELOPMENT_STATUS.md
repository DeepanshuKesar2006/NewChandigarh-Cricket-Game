# Development Status

Updated: 2026-12-30
Current work: playable cricket game prototype, phases 2–8

## Implemented

- **Phase 2 stadium:** procedural New Chandigarh-inspired oval ground, mow bands, curved tier seating with color blocks and aisles, low-poly crowd, boundary rope/markers, central pitch and markings, wickets, pavilion/glazing/roof, sightscreens, team areas, and four floodlight towers with spot lights. Source GLB is retained unchanged.
- **Phase 3 player:** existing first-person controller is gated by the match menu and has WASD, Shift run, pointer-lock mouse look, clamped pitch, Escape pause path, ground-height and oval boundary constraint. A small on-screen help panel is provided.
- **Phase 4 cricket objects and players:** procedural seam ball, bat, two wicket sets, two opening batters, bowler, wicketkeeper and eight fielding placeholders. The menu selects international or IPL teams, two openers and an opening bowler for each side. Team colors are applied to the player models. Batter figures remain low-poly placeholders, not real likenesses.
- **Phase 5 delivery loop:** selectable pace/line/length, space to bowl, J timed drive, K power shot, F timed boundary four, G timed boundary six, A/D shot direction, gravity, bounce, rolling friction, contact timing, bowled/miss/wide/no-ball/four/six outcomes. Bowling is directional, targets the striker's wicket only, and changes ends after each over.
- **Boundary and result presentation:** timed F/G trajectories have physics coverage from either end; a four bounces before the rope and a six clears it. Boundary hits trigger confetti; the final card shows both innings and the winner's wicket/run margin with victory confetti.
- **Running and strike:** after bat contact the user calls runs with R or a HUD button (up to three). Both batter actors animate between the wickets; only completed crossings score, and odd runs rotate striker.
- **Phase 6 fielding:** the nearest of eight fielders tracks a struck ball, catches it when airborne, or picks it up after a bounce. On pickup, the fielder throws to the striker's wicket; a runner caught mid-crossing can be run out. Fielders return home for the next ball.
- **Cameras and match atmosphere:** hits switch to a ball-following elevated sideline view with a direction tracker; C toggles an umpire view. Procedural low-poly umpires stand at the wicket. Batter protection details were added to the models.
- **Stadium presentation and bowling:** generated daytime sky, soft clouds, brighter ambient and pitch fill lighting, clearer stepped seats, pavilion signage, access roads, parking, tree belts, low-rise buildings and distant ridges. Bowling selects 90–162 km/h, line and pitch spot with a visible target. The second innings starts after a four-second break or immediately by button/Space.
- **Phase 7 scoring:** two innings, configurable overs, wickets, score/overs, selected opening-player and bowler names, batter and bowler figures, extras, strike rotation, target and winner/tie output. Sixteen Node tests cover scoring, run-outs, pitch target, lineups, delivery direction and boundaries.
- **Phase 8 foundation:** start/practice selection, pause/resume/restart, responsive HUD, volume/mute controls, and original synthesized bat/bounce/wicket/boundary effects.
- **Stadium presentation update:** added low-poly, static crowd silhouettes across the seating tiers. The silhouettes are grouped into three merged meshes to avoid hundreds of individual scene entities.

## Not complete

- The new scene/runtime has not been visually inspected in a browser in this session because the browser access host is unavailable. No screenshot or clean-console claim is recorded.
- The game is not a complete Laws of Cricket simulation: LBW, hit wicket, stumping, overthrows, free hits, bowling changes, field restrictions, DRS and other edge cases are not implemented. The crowd is static, and player/umpire actors are procedural low-poly models rather than realistic rigged people. Team player lists are featured name pools, not official current squads.
- The stadium is an approximation, not an exact official replica.
- The Vite export has not been imported into a PlayCanvas cloud Editor project. Cloud publishing still requires an Editor project and an authenticated PlayCanvas session.
- `NewChandigarh_Cricket_Vite_Source.zip` is a verified source archive. It contains the Vite project and original assets but is not a PlayCanvas Editor export archive.
- `playcanvas-editor-port/` contains ESM-compatible game modules and a wrapper for a manual Editor port. Its scripts pass local syntax/import checks; the scene setup and cloud Editor behavior are not verified.

## Checks

- `npm test` — 16 tests passed, including non-striker run-out replacement, selected pitch targets at normal and express pace from both ends, lineups, team options and four/six physics.
- `node --check` — stadium builder and first-person controller passed in the Phase 2 checks. The current ES module runtime also imports in Node.
- `npm run build` — passed; Vite emits a GameRuntime chunk, stadium builder chunk, scene and engine bundle. The default large-chunk advisory remains.
- Crowd update build/test status: see `docs/BUILD_AND_TEST_REPORT.md`; browser visuals remain unverified in this session.
- Updated game test status: 16 automated tests pass and the production build completes; Vite serves the latest app on port 5177. Browser visual testing could not be completed because the browser access host is unavailable.
- Local Vite app and script endpoints have returned HTTP 200. This does not verify rendering or browser input.
- On 2026-12-30, restarted Vite on port 5177. HTTP checks for `/`, `/src/scripts/stadiumBuilder.js` and `/src/game/GameRuntime.js` returned 200; browser rendering remains unverified.

## Next exact task

Open the running Vite preview and test: select India vs Australia, change both teams' openers and bowlers, start a 1-over match, verify the ball travels from the far wicket to the striker, hit a shot, watch runners cross and verify odd-run strike rotation, complete the over and check the camera/bowling end switch, then test wide/no-ball, fielder pickup, pause/resume and browser console. Visual/runtime testing remains unverified because the browser UI bridge is unavailable.

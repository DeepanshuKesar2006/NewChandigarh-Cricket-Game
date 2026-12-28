# Development Status

Updated: 2026-12-28
Current work: playable cricket game prototype, phases 2–8

## Implemented

- **Phase 2 stadium:** procedural New Chandigarh-inspired oval ground, mow bands, curved tier seating with color blocks and aisles, boundary rope/markers, central pitch and markings, wickets, pavilion/glazing/roof, sightscreens, team areas, four floodlight towers/panels. Grouped into 14 material mesh groups. Source GLB is retained unchanged.
- **Phase 3 player:** existing first-person controller is gated by the match menu and has WASD, Shift run, pointer-lock mouse look, clamped pitch, Escape pause path, ground-height and oval boundary constraint. A small on-screen help panel is provided.
- **Phase 4 cricket objects and players:** procedural seam ball, bat, two wicket sets, batter, bowler, wicketkeeper and eight fielding placeholders. Batter is shown in overview and represented by a first-person bat in batting view.
- **Phase 5 delivery loop:** selectable pace/line/length, space to bowl, J timed drive, K power shot, A/D shot direction, gravity, bounce, rolling friction, contact timing, bowled/miss/wide/no-ball/four/six outcomes. This is a deterministic arcade simulation, not a full rigid-body cricket model.
- **Phase 6 fielding:** the nearest of eight fielders tracks a struck ball, catches it when airborne, or picks it up after a bounce. Fielders return home for the next ball. Throwing and run-outs are not implemented.
- **Phase 7 scoring:** two innings, configurable overs, wickets, score/overs, batter and bowler figures, extras, strike rotation, target and winner/tie output. Nine Node tests cover scoring.
- **Phase 8 foundation:** start/practice selection, pause/resume/restart, responsive HUD, volume/mute controls, and original synthesized bat/bounce/wicket/boundary effects.

## Not complete

- The new scene/runtime has not been visually inspected in a browser in this session because the browser access host is unavailable. No screenshot or clean-console claim is recorded.
- Match mechanics still use distance-based run estimates; batters do not physically run between wickets. There is no run-out, hit-wicket, bowler rotation, toss/team selection, fielder throw, crowd ambience, quality settings, performance measurement, or deployment verification.
- Placeholder cricketers are procedural shapes without rigged animations. The stadium is an approximation, not an exact official replica.

## Checks

- `npm test` — 9 scoring tests passed.
- `node --check` — stadium builder and first-person controller passed in the Phase 2 checks. The current ES module runtime also imports in Node.
- `npm run build` — passed; Vite emits a GameRuntime chunk, stadium builder chunk, scene and engine bundle. The default large-chunk advisory remains.
- Local Vite app and script endpoints have returned HTTP 200. This does not verify rendering or browser input.

## Next exact task

Open the running Vite preview in Chrome and test: start a 1-over match, bowl a good length delivery, attempt a J drive and K power shot at the ball, try a wide/no-ball, verify fielder chase/catch/pickup, complete an over and innings, pause/resume, and inspect the browser console. Fix any runtime errors before adding batting runs and run-outs or expanding rules.

# Changelog

## 2026-12-30

- Expanded the stadium with generated daytime sky, soft clouds, brighter pitch and ambient fill, separate seat treads and backs, broad concrete stairs, pavilion name sign, landscaped access loop, parking, trees, low-rise buildings and distant ridges.
- Brightened actor material ambient response to make the batsman view easier to read.
- Added a visible 2–16 m pitch marker, delivery targeting at the chosen spot and bowling pace selections up to 162 km/h.
- Changed the innings break to start the second innings automatically after four seconds, with a Bowl now button and Space shortcut.
- Added pitch-target trajectory tests for both ends and multiple speeds. All 16 Node tests and the Vite build passed.
- Replaced automatic run selection with a per-crossing Call run control and fixed striker rotation to follow completed crossings.
- Added throw-to-wicket/run-out resolution, a sideline ball-follow view, an umpire camera, and an approximate direction tracker.
- Ran all 15 Node tests and the production build; both passed. Refreshed the Vite source and Editor script-port ZIPs and checked their compressed data.
- Restarted Vite on port 5177; the page and runtime module returned HTTP 200. Browser rendering remains unverified.

## 2026-12-29

- Backed up the stadium builder, README and project status/publishing documents in `backups/2026-12-29/`.
- Added three batched low-poly crowd color groups across the seating tiers to make the stadium feel active while keeping the crowd static and low-cost.
- Rewrote the publishing guide with the PlayCanvas Free plan, Editor import/publish steps, and the distinction between this Vite app and a PlayCanvas Editor archive. No cloud project or build was published.
- Fixed delivery direction so a ball from the far end checks only the striker's wicket; delivery direction now reverses when an over ends.
- Added two opening batter actors with simple run-cycle limb motion. Runners cross between wickets during a struck ball; completed runs update scoring and strike.
- Added international and all ten IPL team choices with selectable openers and opening bowler for each team. These are featured arcade name pools, not current official squad claims.
- Added tests for both bowling ends, team pool availability, and lineups carrying over to innings two.
- Added aimed spot lights to the four floodlight towers and refreshed `NewChandigarh_Cricket_Vite_Source.zip`; the ZIP integrity check passed.
- Prepared `playcanvas-editor-port/` with `.mjs` versions of the game modules, an Editor script wrapper, the existing Classic scripts, original GLB, and manual scene setup notes.
- Packaged the manual Editor script port separately as `NewChandigarh_PlayCanvas_Editor_Script_Port.zip` and checked both generated ZIPs for archive errors.
- Added timed F/G four and six shot controls with boundary-reaching trajectories, confetti celebrations for fours/sixes, and a winner card showing both innings and the victory margin with a longer party effect.
- Added physics-step tests proving four/six boundary outcomes from either bowling end.
- Replaced automatic running with explicit R/Call run input, capped at three attempts; completed crossings alone add runs and odd totals update the striker.
- Added a sideline ball-follow camera, direction tracker, C-toggle umpire camera, low-poly umpires and protective details on batter models.
- Added visible ground pickup and throw-to-wicket flow plus run-out scoring. Updated the rules guide to list remaining unimplemented Laws honestly.
- Validated 15 Node tests and the Vite production build. Browser rendering still has not been visually verified in this environment.

## 2026-12-27

- Backed up the scene JSON, app config, movement script and README in `backups/2026-12-27/` before edits. No Git repository was present.
- Removed the scene instance's duplicate 0.01 scale and rotated it to map the GLB's Z-up geometry into PlayCanvas Y-up.
- Removed Player script and Camera responsibilities from the stadium mesh entity; retained its Render component and asset reference.
- Attached the existing first-person controller to the root Player, linked PlayerCamera, and added a real OverviewCamera.
- Added V camera switching, an overview-first start state, and a simple horizontal stadium boundary / ground-height constraint to first-person movement.
- Enabled legacy scripts in the app configuration and bootstrap to match the existing `pc.createScript` controller.
- Updated the referenced default render material to matte green. The original GLB and duplicate GLB were not modified.
- Added asset and build/test reports. Browser visual verification is still blocked by the browser bridge.

## 2026-12-28

- Added independent PlayCanvas primitive geometry for the oval outfield, pitch, creases, wickets, stepped seating, pavilion, roof and floodlight towers.
- Started the Player at the batting crease facing toward the bowler and made first person the active startup camera. V switches to the overview.
- Re-backed up the scene, config and controller in `backups/2026-12-28/`.

## 2026-12-28 — Phase 2

- Added modular procedural stadium meshes and materials for a complete oval cricket venue.
- Added pitch and boundary views plus retained the whole-stadium overview.
- Added development status, asset credits and phase test documentation. Phase 2 remains pending browser visual/console verification.

## 2026-12-28 — Playable cricket prototype

- Added modular ESM game runtime, actor factory, ball simulation, nearest-fielder AI, HUD, synthesized sound effects and pure cricket scoring rules.
- Added batting/bowling controls, line/length/pace selectors, wide/no-ball options, boundary/catch/bowled outcomes, two innings, target and result display, practice mode and pause/restart.
- Added nine Node scoring tests and a test command.
- Browser runtime and visual checks remain unverified because the browser access host is unavailable.

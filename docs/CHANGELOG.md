# Changelog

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

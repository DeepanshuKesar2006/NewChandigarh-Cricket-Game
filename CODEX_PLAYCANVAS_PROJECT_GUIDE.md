# Codex IDE — New Chandigarh Cricket Game (PlayCanvas Export)

This is the project-specific instruction file for the **actual PlayCanvas export ZIP** named `New Chandigarh Cricket Game.zip`.

Read this file before changing the project. Work in the extracted project folder opened in VS Code.

## Confirmed project facts (inspected from the uploaded ZIP)

This ZIP is a PlayCanvas NPM + Vite export, not just a model download.

- `package.json` uses `playcanvas` version `2.24.4` and Vite `^6.4.0`.
- Commands in the original `README.md`:
  - `npm install`
  - `npm run dev`
  - `npm run build`
  - `npm run preview`
- Main entry point: `src/main.mjs`.
- Scene: `src/data/scenes/untitled.json`.
- App config: `src/data/config.json`.
- Movement script: `src/scripts/firstPersonMovement.js`.
- Stadium GLB: `public/assets/NewChandigarh_Stadium_Blockout.obj/NewChandigarh_Stadium_Blockout.glb`.
- There is also a duplicate GLB under `public/assets/Skybox/NewChandigarh_Stadium_Blockout.obj/`.
- The scene contains a stadium Template instance and a render asset.
- The GLB parses as glTF 2.0. It contains one mesh with one primitive, 50,403 positions/vertices and 60,564 indices (20,188 triangles). It has no material entries or textures in the GLB itself; the exported scene references a generated `defaultMat`.
- GLB position accessor bounds before its internal root scale are approximately:
  - X: -15,298.68 to 15,300
  - Y: -12,099.74 to 14,400
  - Z: 0 to 9,225
- The GLB's top-level `RootNode` has scale `[0.01, 0.01, 0.01]`.
- In `untitled.json`, the scene's `NewChandigarh_Stadium_Blockout` Template entity also has scale `[0.01, 0.01, 0.01]`. This appears to apply a second 0.01 scale. Investigate the effective world scale and fix it deliberately; do not guess. Likely remove one of these duplicate scale factors, then frame the camera using measured world bounds.
- The imported stadium's child entity is named `player`. This child has the stadium Render component (`asset: 324154370`) **and** the first-person Script component **and** an enabled Camera component. It is nested under the stadium Template hierarchy. This is a clear scene hierarchy mistake: the stadium mesh, player controller and active camera are combined in one entity inside the stadium.
- A separate root-level `Player` exists with a child `PlayerCamera`, but `PlayerCamera`'s Camera component is disabled.
- A root-level `TestCamera` exists at position `[0,25,45]`, rotation `[-25,0,0]`, but it has **no Camera component**.
- The movement script's `camera` attribute is `null` in the scene data.
- Root-level `Box` and `Plane` are default starter objects and may be inappropriate, but preserve until their role is understood.

These facts explain likely reasons for the incorrect view: the stadium is scaled twice, the active camera is attached to the stadium mesh child, the intended PlayerCamera is disabled, and TestCamera is not actually a camera. The model itself is real geometry, but it is a **single-mesh blockout**, not a complete detailed stadium. Do not claim that it already contains proper seating, pitch markings, grass materials or separate stadium components.

## Mission

Act as senior PlayCanvas developer, 3D technical artist, debugger and QA engineer. Make the existing project work locally and repair it. Do not merely provide suggestions.

### Safety and autonomy rules

- Inspect before editing.
- Create a backup / Git checkpoint before scene or asset modifications.
- Never delete the original GLB, source files or scene.
- Do not run destructive cleanup commands.
- Do not expose credentials, tokens or private information.
- Do not invent cloud access or claim to have edited the PlayCanvas cloud project. This ZIP is a local export. Changes made locally must be re-imported/synced by the user if they want them reflected in the cloud Editor.
- Do not incur paid costs.
- Use only assets with licences compatible with the game; record attribution.
- Make safe local changes, run checks, fix errors and repeat.

## Stage 1 — Get the local project running

1. Inspect the workspace and verify it contains `package.json`, `src/main.mjs`, `src/data/config.json`, `src/data/scenes/untitled.json` and the GLB.
2. Check Node and npm versions (`node --version`, `npm --version`).
3. Install dependencies with `npm install` if `node_modules` is absent.
4. Run `npm run build`; fix build errors.
5. Run `npm run dev -- --host 127.0.0.1` and report the local URL (normally Vite prints it).
6. If browser preview tools are available, open the URL and inspect the actual rendered result and browser console. If not available, say visual verification was not possible; do not claim it was tested.
7. Keep the project on the existing PlayCanvas 2.24.4 engine and Vite architecture. Do not migrate frameworks.

## Stage 2 — Repair the scene hierarchy and camera (highest priority)

Inspect the full scene JSON and make a backup first.

Target hierarchy:

```text
Root
├── Light
├── Stadium
│   └── (stadium model/template hierarchy only)
├── Player
│   └── PlayerCamera
└── OverviewCamera
```

Required repairs:

1. The stadium model/template must contain only stadium geometry and stadium-specific children. Remove the `player` script and camera components from the stadium mesh entity. Preserve its Render component and model asset reference.
2. Create/repair a root-level `Player` entity, independent of the stadium.
3. Put `PlayerCamera` under `Player`, with local position near eye height (initially y=1.6, then adjust after measuring ground level).
4. Enable the Camera component on `PlayerCamera` for first-person mode.
5. Attach the `firstPersonMovement` script to `Player`, not to the stadium mesh.
6. Set the script's `camera` entity attribute to `PlayerCamera`; it must not remain null.
7. Create a root-level `OverviewCamera` with an actual Camera component. It must be a real camera, not just an entity transform.
8. Add a reliable way to switch between overview and first-person camera, or at minimum document which one is active for each test. Avoid unintentionally leaving two cameras active with the same priority.
9. Do not leave the player at the exact model origin if the model occupies that location. Place it at a sensible ground-level starting point after measuring the stadium bounds.
10. The current TestCamera entity has no Camera component. Either turn it into OverviewCamera by adding the component and setting its view, or remove it only after backup and confirming it is unused.

### Scale and model bounds

The GLB has an internal root scale of 0.01, and the scene Template instance also has scale 0.01. Verify how PlayCanvas combines them. Avoid double scaling. Use the model's actual transformed bounds to determine the correct scale and camera distance.

The raw vertex bounds are about 30,599 × 26,500 × 9,225 units before the GLB's internal 0.01 scale, so the internal scaled dimensions are approximately 306 × 265 × 92 world units. If the scene applies another 0.01, the final dimensions shrink to approximately 3.06 × 2.65 × 0.92 units. Confirm in runtime rather than relying only on these arithmetic estimates.

Set camera near/far clip planes based on the final model dimensions. Ensure the overview camera aims at the actual model centre.

## Stage 3 — Diagnose and improve the stadium geometry

The current GLB contains one mesh primitive and a default material; it has no embedded texture or material entries. It is a procedural blockout, not a finished architectural model.

Inspect the source OBJ and MTL if present. Determine whether the current curved bowl, thin poles and pavilion-like pieces are the complete contents of the source geometry. Do not confuse a bounding box wireframe in the Editor selection view with the actual runtime mesh; test the model in the running app.

Create `docs/ASSET_REPORT.md` with:
- Exact files and sizes.
- GLB validity and glTF version.
- Mesh/primitive/vertex/index/triangle counts.
- Accessor bounds and transformed world bounds.
- Materials and textures found.
- Existing scene transforms and effective scale.
- Findings about missing stadium geometry.
- Exact repairs performed and remaining limitations.

If the source mesh is incomplete, add separate original procedural geometry rather than pretending materials will create missing geometry. Build a recognizable stylized cricket stadium with:
- oval green outfield,
- central cricket pitch,
- pitch crease lines and stumps,
- boundary perimeter,
- multiple seating tiers,
- pavilion / main stand,
- roof elements where appropriate,
- floodlight towers.

Use separate meshes and materials for grass, pitch, boundary, stands, pavilion, roof and lights. Keep the style cohesive and optimize repeated details. Clearly describe it as a New Chandigarh-inspired approximation, not an exact official replica.

## Stage 4 — Rendering and lighting

- Make sure the stadium is visible in the runtime, not only the Editor selection outline.
- Set useful material colours and roughness.
- Use adequate ambient and directional lighting.
- Verify back-face culling / normals if surfaces disappear from some angles.
- Set a suitable background/sky.
- Ensure the ground is not hidden below the model or overlapping the outfield.
- Avoid relying on the default white material for the entire scene.

## Stage 5 — First playable walkthrough

Before cricket gameplay, deliver:
- visible complete stadium blockout,
- overview camera,
- separate first-person Player and PlayerCamera,
- WASD movement,
- mouse look / pointer lock,
- Escape to release pointer lock,
- sensible starting position,
- ground collision or a reliable simple ground constraint,
- no fatal browser-console errors.

Check that the movement script API style is compatible with the current legacy-script configuration. Do not mix legacy `pc.createScript()` and ES module script patterns.

## Stage 6 — Later gameplay (only after walkthrough passes)

Develop separately:
1. cricket ball, bat, stumps and bails;
2. ball physics: gravity, bounce, friction and collision;
3. bowling delivery system;
4. batting swing, timing and shot direction;
5. fielding and catching;
6. runs, wickets, overs, extras and innings;
7. scoreboard, menus, pause and match settings;
8. sound, polish, performance and publishing.

## Test loop

After every meaningful change:
- run `npm run build`;
- run the dev server;
- inspect terminal errors;
- inspect browser console;
- visually inspect stadium/camera if possible;
- fix regressions and re-run;
- record commands and outcomes in `docs/BUILD_AND_TEST_REPORT.md`.

Do not suppress warnings globally or delete tests to get a green build.

## Maintain these documents

- `README.md`: exact beginner-friendly run instructions.
- `docs/ASSET_REPORT.md`: model inspection and findings.
- `docs/BUILD_AND_TEST_REPORT.md`: commands, results, errors and fixes.
- `docs/CHANGELOG.md`: files and features changed.
- `docs/NEXT_STEPS.md`: remaining tasks and manual PlayCanvas cloud Editor steps.

## Definition of done for the current repair

- [ ] Local project installs and builds.
- [ ] GLB is verified and its real bounds documented.
- [ ] Double scaling is resolved.
- [ ] Stadium mesh no longer contains the Player script/camera.
- [ ] Player and PlayerCamera are separate from stadium.
- [ ] OverviewCamera has an actual Camera component and frames the stadium.
- [ ] Stadium is visibly rendered with suitable materials and lighting.
- [ ] Missing geometry is added if the source blockout lacks it.
- [ ] First-person walkthrough works or remaining blocker is precisely documented.
- [ ] Tests and visual verification are reported honestly.

## Start now

Read this file, inspect the entire project, make a backup, and begin Stage 1. Then follow Stages 2–5. Work directly in the files. Do not stop after writing a plan. If a task requires an unavailable cloud action, explain the exact manual Editor step and continue with all local work that is possible.

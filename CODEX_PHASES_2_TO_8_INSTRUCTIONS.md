# Codex Development Instructions — New Chandigarh Cricket Game
## Phases 2–8: Stadium Environment, Exploration, Cricket Gameplay, AI, Match System and Release

This is the implementation brief for Codex working inside the existing downloaded PlayCanvas project in VS Code.

**Primary instruction:** Work directly in the opened project, inspect the existing implementation before changing it, build and test each phase, fix errors, and continue to the next phase only when the current phase meets its acceptance criteria.

The project is a browser-based 3D cricket game inspired by the Maharaja Yadavindra Singh International Cricket Stadium at New Chandigarh / Mullanpur. It is an original game environment, not an official or exact architectural replica.

---

# A. How to work

## A1. Begin by understanding the existing project

The uploaded project ZIP was inspected and contains these relevant paths:

```text
README.md
index.html
package.json
vite.config.js
public/
  assets/
    NewChandigarh_Stadium_Blockout.mtl
    NewChandigarh_Stadium_Blockout.obj/
      NewChandigarh_Stadium_Blockout.glb
    Skybox/
      sky.png
      sky_negx.png
      sky_negy.png
      sky_negz.png
      sky_posx.png
      sky_posy.png
      sky_posz.png
src/
  main.mjs
  bootstrap/
    loading.js
    modules.js
    settings.js
    start.js
  data/
    config.json
    scenes/
      untitled.json
  scripts/
    firstPersonMovement.js
```

This is an exported PlayCanvas Engine/Vite project. Preserve the existing engine version, bootstrap system, scene format and coding style unless there is a clear technical reason to change them.

Before coding:
1. Read `README.md`, `package.json`, `vite.config.js`, `index.html`, `src/main.mjs`, all bootstrap files, the scene JSON and existing scripts.
2. Identify the exact PlayCanvas Engine version and how the scene and scripts are loaded.
3. Run the existing project and record current errors before changes.
4. Inspect the actual GLB and scene hierarchy. Do not infer the model's scale or orientation from its filename.
5. Make a Git commit or a timestamped backup before substantial changes. Do not overwrite the only copy of original assets.
6. Create `docs/DEVELOPMENT_STATUS.md` and track phase status, tests and blockers.

## A2. Autonomy and safety

Work autonomously on local files wherever possible. Create and edit code, build assets, run commands, inspect errors and fix them.

Do not:
- Delete original models, scenes, scripts or project configuration without a backup.
- Replace the project with a different engine or a generic demo.
- invent asset IDs, API keys, PlayCanvas cloud access or external service credentials.
- claim that a PlayCanvas cloud project has been published or modified unless you actually performed and verified that action.
- use paid APIs, paid hosting or paid GPU services without asking first.
- use copyrighted stadium logos, team marks, player likenesses, photos, models, textures or audio without permission and a compatible licence.
- hide errors by disabling tests or suppressing all warnings.
- mark a phase complete unless its acceptance tests pass.

Use original procedural geometry and placeholder models where necessary. Clearly label placeholders. Maintain a `docs/ASSET_CREDITS.md` file with source, creator, licence and attribution requirements for every external asset.

## A3. Engineering principles

- Keep gameplay code modular; avoid one giant script.
- Use the APIs supported by the PlayCanvas version already installed.
- Do not mix legacy `pc.createScript` and modern ES module patterns casually.
- Use delta time for movement and physics updates.
- Use a consistent unit scale. Define and document approximate world units (for example, 1 unit = 1 metre) after measuring the stadium.
- Keep the stadium, player, ball, bat, wickets and cameras as separate entities.
- Use a single authoritative match-state system.
- Separate presentation/UI from game rules.
- Use deterministic, testable functions for scoring and match rules.
- Provide keyboard and mouse controls, plus a basic on-screen control hint.
- Make the game usable on a laptop browser and avoid unnecessarily expensive rendering.
- Add useful error messages and guard against missing assets/components.
- Do not leave console errors, broken references or unused temporary test cameras in the final scene.

## A4. Required workflow for every phase

For each phase:
1. Inspect the relevant existing files and assets.
2. Write a short implementation plan.
3. Implement the feature in the project.
4. Run lint/type checks/build/tests that exist.
5. Run the local game and inspect the browser console.
6. Visually inspect the result if browser preview or screenshots are available.
7. Fix regressions and repeat checks.
8. Update `docs/DEVELOPMENT_STATUS.md`, `docs/CHANGELOG.md` and `README.md`.
9. Report files changed, commands run, tests passed/failed, visual verification status and remaining user actions.

If a browser/Editor interaction is not available to Codex, do not pretend it was tested. State exactly what the user must click or verify.

---

# B. Phase 2 — Stadium environment

## Goal

Turn the existing stadium blockout into a recognizable, attractive, navigable New Chandigarh-inspired cricket stadium.

Do not assume that the current GLB contains all required geometry. The supplied model was previously reported as a single mesh with approximately 50,403 vertices and 20,188 triangles, and its PlayCanvas preview appeared incomplete. Reinspect the actual file and confirm those numbers rather than relying on this note.

## B1. Stadium layout

Create a coherent cricket venue containing:

1. Oval outfield: large green playing surface, visibly oval.
2. Cricket pitch: rectangular central strip with appropriate colour and dimensions.
3. Pitch markings: batting/bowling creases and return creases at both ends.
4. Wickets: three stumps and two bails at each end.
5. Boundary: visible boundary rope/marker around the field.
6. Seating bowl: continuous curved/oval stands around the ground.
7. Seating tiers: at least lower and upper tiers, with aisles and distinct colour blocks.
8. Pavilion/main stand: a recognizable main building with entrance/facade, windows or structural divisions.
9. Roof: optional roof canopy around appropriate sections; avoid a single thin floating curve.
10. Floodlights: four or more towers placed plausibly around the stadium, with visible lamp panels.
11. Sightscreens: white screens behind both bowler ends.
12. Dugouts and team areas: simple benches/covered areas near the boundary.
13. Perimeter and concourse: enough structure to make the venue feel complete.
14. Crowd: add later as low-cost instanced spectators or static crowd textures; do not create hundreds of independent animated entities at this stage.

## B2. Geometry and materials

- Use separate mesh/entity groups for grass, pitch, boundary, stands, pavilion, roof, floodlights, sightscreens and wickets.
- Use a sensible material palette: multiple grass greens, pitch brown/tan, white markings, blue/red or other grounded seating colours, neutral concrete/metal and glass.
- Use roughness/metalness values appropriate to each material.
- Check normals, face winding, UVs and bounding boxes.
- Avoid z-fighting by offsetting markings slightly above the pitch.
- Add ambient/environment lighting and one main directional light.
- Use shadows selectively; prioritize frame rate.
- Use procedural geometry for missing parts if the original GLB is incomplete. Keep generated components in separate files or functions so they can be refined.
- Preserve the original GLB unchanged and document any transformed copy.
- Do not present a stylized blockout as an exact replica.

## B3. Stadium cameras and navigation landmarks

Create:
- A stadium overview camera that frames the entire venue.
- A pitch-level camera facing the wickets.
- A boundary-level camera.
- A first-person player camera (used in Phase 3).

Add named landmarks/objects in the hierarchy so they are easy to find.

## Phase 2 acceptance criteria

- [ ] Stadium is visibly recognizable as a cricket stadium, not a bounding box or isolated curved fragment.
- [ ] Green outfield, central pitch, markings and wickets are visible.
- [ ] Seating bowl and pavilion are present.
- [ ] Floodlights and boundary are present.
- [ ] Materials are visibly differentiated and lighting is usable.
- [ ] Overview camera frames the whole stadium.
- [ ] No missing asset errors or fatal console errors.
- [ ] Performance is acceptable on an Apple Silicon MacBook Air in a modern browser.
- [ ] Screenshots and a brief asset report are saved in `docs/`.

Do not begin Phase 3 until these criteria pass, except for basic camera work needed to inspect Phase 2.

---

# C. Phase 3 — First-person exploration

## Goal

Let the user explore the stadium as a first-person character.

## C1. Player hierarchy

Keep the hierarchy logically separated:

```text
Root
├── Stadium
│   ├── Outfield
│   ├── Pitch
│   ├── Stands
│   ├── Pavilion
│   ├── Floodlights
│   └── Boundary
├── Player
│   ├── PlayerCamera
│   └── PlayerVisual (optional body model)
├── BallSpawn
├── MatchCamera (later)
└── Lighting
```

The Player must not be a child of the Stadium.

## C2. Controls

Implement:
- W/A/S/D: walk.
- Shift: run.
- Mouse: look around.
- Escape: release pointer lock.
- Click/tap game canvas: request pointer lock where supported.
- Space: jump only if jump is implemented safely; otherwise reserve it and document the control.
- Optional arrow-key support.

Requirements:
- Mouse sensitivity setting.
- Movement speed and run multiplier settings.
- Clamp vertical camera rotation so the player cannot flip upside down.
- Use delta time so movement speed is consistent across frame rates.
- Prevent movement when a menu or text input has focus.
- Show a small control-help overlay on first launch.

## C3. Collision and ground handling

- Add a stable ground collider.
- Keep the player above the ground.
- Prevent walking through major stadium walls, pavilion and solid barriers.
- Use simple capsule/collider proxies for the player.
- Use simple collision geometry for large structures; do not use every decorative seat as a physics collider.
- Add collision layers/groups if supported by the current physics setup.
- Prevent tunnelling where practical.
- Add a reset/recovery if the player falls below the world.
- Provide a spawn point inside the stadium.

## Phase 3 acceptance criteria

- [ ] Player spawns at a visible, sensible location.
- [ ] WASD walking works.
- [ ] Shift running works.
- [ ] Mouse look works after clicking the canvas.
- [ ] Escape releases pointer lock.
- [ ] Camera pitch is clamped.
- [ ] Player stays on the ground.
- [ ] Player cannot pass through major collision structures.
- [ ] Player and stadium are separate in the hierarchy.
- [ ] No console errors during a short walkthrough.

---

# D. Phase 4 — Cricket objects and player models

## Goal

Add the physical objects required for cricket and prepare a clear match scene.

## D1. Cricket objects

Create or import:
- Cricket ball with realistic proportions and a visible seam.
- Cricket bat with blade, handle and grip.
- Three stumps and two bails per wicket set.
- Crease markings.
- Pitch markers and optional practice cones.
- Boundary rope and boundary markers.
- Optional protective equipment and player accessories.

Use original or properly licensed models. If no licensed player model is available, create a simple stylized placeholder player with a clear silhouette.

## D2. Player models

Create:
- Batter.
- Bowler.
- Wicketkeeper.
- Fielders (initially use one reusable model/rig).

Use a consistent scale and origin/pivot:
- Player feet at ground level.
- Character forward direction documented.
- Bat pivot located near the hands.
- Ball origin at its centre.

If animated models are unavailable, use simple procedural placeholder animations, but keep the animation system replaceable.

## D3. Scene setup

Create a practice scene and match scene, or use separate scene states if the current project architecture makes that more appropriate.

Ensure all objects have:
- Clear names.
- Correct transforms.
- Materials.
- Collision setup where needed.
- Documented asset source/licence.

## Phase 4 acceptance criteria

- [ ] Ball, bat and wickets appear at the correct scale.
- [ ] Crease markings align with the pitch.
- [ ] Batter, bowler and wicketkeeper placeholders/models are visible.
- [ ] Pivots and forward directions are consistent.
- [ ] Objects can be selected and inspected in the project.
- [ ] No missing model/material references.

---

# E. Phase 5 — Batting, bowling and ball physics

## Goal

Implement a playable delivery and batting interaction.

Build this in small testable steps. Start with a practice mode and one batter/bowler before adding full match play.

## E1. Ball physics

Implement:
- Position and velocity.
- Gravity.
- Ground bounce.
- Energy loss on bounce.
- Friction/rolling deceleration.
- Collision with bat, stumps, ground and boundary.
- Safe reset to the ball spawn.
- Ball state: held, delivered, in-flight, bouncing, dead.

Prefer the PlayCanvas physics system if it is already installed and compatible. Otherwise implement a small, deterministic ball simulation and explain its limitations. Do not create two competing physics systems for the same ball.

Make physics parameters configurable:
- Ball mass (if rigid-body physics is used).
- Gravity.
- Bounce restitution.
- Linear damping/friction.
- Maximum speed.
- Delivery speed range.

## E2. Bowling

Implement a simple bowling state machine:
1. Bowler ready.
2. Run-up (optional first version).
3. Delivery.
4. Ball in flight.
5. Ball reaches batter / passes / hits stumps.
6. Delivery complete.

Controls:
- Choose line (left/centre/right).
- Choose length (short/good/full).
- Choose speed.
- Deliver using a keyboard key or UI button.

Start with a predictable arcade-style delivery, then improve variation. Do not claim realistic swing/spin until it is implemented and tested.

## E3. Batting

Implement:
- Bat swing input.
- Bat swing timing and animation.
- Bat-ball contact detection.
- Shot direction based on bat orientation and timing.
- Shot power.
- Defensive shot and attacking shot.
- Basic shot categories such as straight, leg-side and off-side.

Contact should be based on actual overlap/collision or a well-defined hit volume, not a random score event.

Use a configurable timing window:
- Early.
- Good.
- Late.
- Miss.

Display feedback for shot timing.

## E4. Delivery outcomes

Detect:
- Dot ball.
- Runs from the ball.
- Boundary four.
- Boundary six.
- Bowled.
- Hit wicket if implemented.
- No-ball and wide only after their rules are implemented.
- Ball dead / end of delivery.

Do not award runs twice. Each delivery must be resolved exactly once.

## Phase 5 acceptance criteria

- [ ] Bowler can deliver a ball.
- [ ] Ball follows a consistent trajectory.
- [ ] Ball bounces and rolls.
- [ ] Batter can swing.
- [ ] Contact changes ball direction/speed.
- [ ] Misses and hits are distinguishable.
- [ ] Stumps can be hit and a wicket outcome is detected.
- [ ] Boundary outcomes work.
- [ ] Delivery resolves exactly once.
- [ ] Physics settings are configurable and documented.

---

# F. Phase 6 — Fielding and AI

## Goal

Add fielders that respond to the ball and participate in a delivery.

## F1. Field positions

Create configurable field positions:
- Wicketkeeper.
- Slips (optional).
- Point.
- Cover.
- Mid-off.
- Mid-on.
- Square leg.
- Fine leg.
- Long-off / long-on.
- Deep field positions.

Start with a small number of fielders and expand once performance is stable.

## F2. AI behaviour

Implement a simple finite-state machine for each fielder:
- Idle / Ready.
- Track ball.
- Move to interception point.
- Pick up ball.
- Catch ball.
- Throw to target.
- Return to position.

Requirements:
- Predict an approximate landing/interception point.
- Choose the nearest suitable fielder.
- Avoid multiple fielders all chasing the same ball unless intentional.
- Use speed limits and acceleration.
- Prevent fielders from leaving the playable ground.
- Add a fallback if the ball goes outside the field.
- Use deterministic decisions where possible for repeatable tests.

## F3. Catching and throwing

- Detect catch opportunity based on ball proximity and height.
- Distinguish clean catch from ground pickup.
- Throw toward stumps or wicketkeeper.
- Use a simple run-out test based on ball arrival and batter position.
- Add animations or clear visual feedback for catch, pickup and throw.

## Phase 6 acceptance criteria

- [ ] Fielders start in configured positions.
- [ ] Nearest appropriate fielder responds to the ball.
- [ ] Fielders track and intercept the ball.
- [ ] Ground pickup and catching are distinguishable.
- [ ] Fielders can return/throw the ball.
- [ ] Run-out test works in a controlled test.
- [ ] AI does not cause major frame-rate drops.
- [ ] No fielder gets permanently stuck or leaves the playable area.

---

# G. Phase 7 — Match system and cricket rules

## Goal

Create a reliable match state and scorecard. The match system must be independent from rendering and animation.

## G1. Match configuration

Support:
- Team names.
- Player names/numbers.
- Number of overs.
- Number of wickets.
- Innings count.
- Toss choice and result (can initially be simplified).
- Batting and bowling team.
- Difficulty or arcade settings.

Use placeholder teams/players until real licensed content is supplied.

## G2. Score model

Track:
- Total runs.
- Wickets.
- Overs and legal balls.
- Batter runs and balls faced.
- Bowler overs, maidens if implemented, runs and wickets.
- Extras: wides, no-balls, byes and leg-byes when supported.
- Fours and sixes.
- Strike rotation.
- Current striker and non-striker.
- Current bowler.
- Fall of wickets if implemented.
- Target and required run rate in second innings.

Important:
- Overs must be displayed as completed overs and balls, e.g. 4.3, not decimal 4.3.
- Legal balls and total deliveries are different when wides/no-balls exist.
- A wicket or run must not be counted more than once.
- Strike rotation must follow the actual runs and over completion.
- End-of-over bowler change must be handled.
- Innings end on overs limit, wickets limit or other applicable rule.
- Keep the rules implementation documented and unit-tested.

## G3. Match state machine

Use explicit states, for example:
- MainMenu.
- TeamSelection.
- Toss.
- PreDelivery.
- DeliveryInProgress.
- DeliveryResult.
- OverBreak.
- InningsBreak.
- MatchComplete.
- Paused.

Prevent input that is invalid for the current state.

## G4. Scoreboard

Display:
- Team and score (runs/wickets).
- Overs.
- Striker and non-striker.
- Current bowler.
- Last delivery result.
- Current over ball history.
- Target and required runs in second innings.
- Match result.

Make it readable and responsive at laptop screen sizes.

## G5. Tests

Write unit tests for scoring logic independent of the 3D scene. Test:
- Dot ball.
- One, two and three runs.
- Four and six.
- Legal delivery and over completion.
- Wicket.
- Wide and no-ball if implemented.
- Strike rotation.
- Innings end.
- Second innings target/result.
- Duplicate delivery resolution prevention.

## Phase 7 acceptance criteria

- [ ] Match can start from configuration.
- [ ] Score updates correctly after each resolved delivery.
- [ ] Overs/balls are displayed correctly.
- [ ] Wickets and innings transitions work.
- [ ] Strike rotation is correct.
- [ ] Scoreboard updates without reloading the scene.
- [ ] Unit tests cover the implemented scoring rules.
- [ ] Match result is calculated correctly for tested scenarios.

---

# H. Phase 8 — Final game, menus, audio, optimization and publishing

## Goal

Turn the working prototype into a polished browser game that can be shared.

## H1. Menus and UX

Create:
- Main menu.
- Play / Practice selection.
- Team selection.
- Match settings.
- Toss screen if supported.
- Pause menu.
- Resume / restart / exit controls.
- Settings panel.
- Loading screen.
- Match result screen.
- Credits and asset licences.

Controls and buttons must work, not just look decorative.

## H2. Audio

Add appropriately licensed or original:
- Bat-ball impact.
- Ball bounce.
- Stumps hit.
- Crowd ambience.
- Boundary/crowd reaction.
- Menu sounds.
- Optional commentary later.

Provide:
- Master volume.
- Music volume.
- Effects volume.
- Mute toggle.

Do not use commercial broadcast commentary, music or sound recordings without permission.

## H3. Visual polish

Improve:
- Lighting and shadow quality.
- Materials.
- Stadium signage using original generic text/artwork.
- Player animations.
- Ball trails only if useful and inexpensive.
- Scoreboard visual design.
- Crowd ambience and low-cost spectator representation.
- Day/night or weather only if core performance is stable.

## H4. Performance

Target a stable playable frame rate on an Apple Silicon MacBook Air in Chrome.

Measure before optimizing. Inspect:
- Frame rate.
- Draw calls.
- Triangle count.
- Texture memory.
- Scene load time.
- JavaScript errors.
- Long tasks / frame spikes.

Optimize:
- Repeated seats/lights/crowd with instancing or merged geometry.
- Distant stands with lower detail.
- Texture sizes and compression.
- Shadow casters and shadow resolution.
- Object count and update loops.
- Unnecessary per-frame allocations.
- Physics bodies and collision complexity.

Add quality settings:
- Low.
- Medium.
- High.

Low quality should disable expensive shadows and reduce decorative detail without removing gameplay-critical objects.

## H5. Publishing

Prepare a production build using the project's actual scripts.

- Verify the build output.
- Test the built version locally.
- Confirm all assets load from relative paths.
- Check browser console and network failures.
- Document how to deploy to PlayCanvas Hosting or another static host.
- Do not publish automatically unless the user has authorized the relevant account action.
- Do not expose private credentials in source code.

## Phase 8 acceptance criteria

- [ ] Main menu and navigation work.
- [ ] Practice and match entry work.
- [ ] Pause/resume/restart work.
- [ ] Audio works and volume controls work.
- [ ] Credits/licences are included.
- [ ] Performance has been measured and optimized.
- [ ] Production build succeeds.
- [ ] Built game runs without fatal errors.
- [ ] Deployment instructions are documented.
- [ ] User has a clear, tested publishing procedure.

---

# I. Suggested code architecture

Adapt this to the existing project; do not force a large refactor if the current structure already has a clean equivalent.

```text
src/
  main.mjs
  bootstrap/
  core/
    GameApp.js
    EventBus.js
    InputManager.js
    AssetManager.js
  stadium/
    StadiumBuilder.js
    StadiumMaterials.js
    StadiumCameras.js
  player/
    PlayerController.js
    PlayerCollision.js
    PlayerCamera.js
  cricket/
    BallController.js
    BatController.js
    WicketController.js
    BowlingController.js
    BattingController.js
    DeliveryResolver.js
  fielding/
    FieldManager.js
    FielderAI.js
    CatchSystem.js
    ThrowSystem.js
  match/
    MatchManager.js
    MatchState.js
    CricketRules.js
    Scorecard.js
  ui/
    MainMenu.js
    MatchHUD.js
    PauseMenu.js
    MatchResult.js
  audio/
    AudioManager.js
  config/
    gameConfig.js
tests/
docs/
  DEVELOPMENT_STATUS.md
  CHANGELOG.md
  ASSET_CREDITS.md
  TEST_REPORT.md
  PUBLISHING.md
```

Use a central event/state system only where it helps. Avoid unnecessary abstraction.

---

# J. Final Codex task sequence

Work through these tasks in order. Do not try to implement all phases in one giant untested change.

## Task 1 — Baseline and Phase 2
- Inspect current project and run it.
- Record baseline errors.
- Inspect stadium GLB, scene and camera.
- Build the complete stadium environment.
- Verify overview camera and materials.
- Pass Phase 2 acceptance criteria.

## Task 2 — Phase 3
- Implement player hierarchy, movement, run, mouse look and collision.
- Test all controls and recovery.
- Pass Phase 3 acceptance criteria.

## Task 3 — Phase 4
- Add cricket objects and placeholder player models.
- Verify scale, pivots, materials and collisions.
- Pass Phase 4 acceptance criteria.

## Task 4 — Phase 5
- Implement ball physics and delivery state.
- Implement bowling.
- Implement batting and contact.
- Implement delivery outcome resolution.
- Pass Phase 5 acceptance criteria.

## Task 5 — Phase 6
- Add field positions and fielder AI.
- Implement tracking, interception, pickup, catching and throwing.
- Pass Phase 6 acceptance criteria.

## Task 6 — Phase 7
- Implement match state machine, rules, scorecard and HUD.
- Add unit tests for scoring.
- Pass Phase 7 acceptance criteria.

## Task 7 — Phase 8
- Menus, audio, visual polish, optimization and production build.
- Document publishing steps.
- Pass Phase 8 acceptance criteria.

At the end of each task, update `docs/DEVELOPMENT_STATUS.md` with:
- Current phase.
- Completed features.
- Files changed.
- Commands executed.
- Build/test results.
- Visual verification status.
- Known bugs.
- Next exact task.

---

# K. Master prompt to execute this brief

You are the senior developer responsible for completing this game. Read this entire document and inspect the existing repository before making changes.

Work directly in the opened VS Code workspace. Do not just provide recommendations or snippets. Implement the project phase by phase, run it, inspect errors, fix them and retest. Preserve existing working code and source assets. Make backups before risky changes.

Start with Task 1 and continue through later tasks as far as the available time, context, files and tools permit. Do not claim a phase is complete unless its acceptance criteria pass. If a manual PlayCanvas Editor or account action is required, provide exact beginner-friendly instructions and continue with all independent local work.

At the end of each work session, provide a concise report of what changed, what passed, what remains, and the exact next action. Prioritize a stable playable game over adding many unfinished features.

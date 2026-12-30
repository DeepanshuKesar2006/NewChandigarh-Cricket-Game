# New Chandigarh Cricket Game

This project was exported from [PlayCanvas](https://playcanvas.com), a web-first game engine and collaborative visual editor for building interactive 3D applications, games, and experiences.

This NPM + Vite export is designed for local development. Edit the project files, run the app with Vite, and create a production build when ready.

## Local Development

Install dependencies:

```bash
npm install
```

Start the local development server:

```bash
npm run dev
```

Run the rules tests and create a production build:

```bash
npm test
npm run build
```

Preview the production build locally:

```bash
npm run preview
```

## Project Structure

- `src/main.mjs` bootstraps the PlayCanvas application.
- `src/bootstrap/` contains the generated startup code.
- `src/scripts/` contains editable project script assets when present.
- `src/data/` contains generated app config and scene data.
- `public/` contains runtime assets and static files.

## Learn More

- [PlayCanvas User Manual](https://developer.playcanvas.com/user-manual/)
- [PlayCanvas API Reference](https://api.playcanvas.com/)
- [PlayCanvas Forum](https://forum.playcanvas.com/)
- [PlayCanvas GitHub](https://github.com/playcanvas)

## Controls

The scene starts at the batting crease in first-person mode, facing toward the bowler. Press **V** to switch to the overview camera or back to batsman view. In first-person mode, click the canvas to capture the mouse, use **WASD** to move and the mouse to look. Press **Escape** to release the pointer. Movement is constrained to a simple circular 105 m boundary at ground level.

## Project repair notes

The stadium source GLB is kept unchanged. The local scene now uses its internal 0.01 scale once and rotates its Z-up geometry into the engine's Y-up space. See [docs/ASSET_REPORT.md](docs/ASSET_REPORT.md) for measured bounds and limitations, and [docs/BUILD_AND_TEST_REPORT.md](docs/BUILD_AND_TEST_REPORT.md) for the build and preview verification status.

## Stadium environment

The scene includes an original New Chandigarh-inspired procedural stadium environment: a curved tier bowl with aisles and color blocks, low-poly crowd silhouettes, oval outfield, cricket pitch and wickets, boundary, pavilion, sightscreens, team areas and four floodlights. The supplied GLB is preserved as a separate optional blockout. Asset source and verification limits are documented in `docs/ASSET_REPORT.md`, `docs/ASSET_CREDITS.md` and `docs/TEST_REPORT.md`.

## Cricket match prototype

Start Match for a short two-innings match, or Practice for a long batting session. Before starting, choose two teams and each side's two openers and opening bowler. The picker includes international teams such as India and Australia and all ten IPL franchises; these are featured arcade name pools, not official current squads. Set bowling line and length, use the pitch spot slider to place a visible target from 2 to 16 metres before the striker, and choose pace from 90 to 162 km/h. Then press **Space** or click **Bowl**. Press **J** for a drive, **K** for a power shot, **F** for a timed four attempt, or **G** for a timed six attempt as the ball reaches the striker; hold **A** or **D** while swinging to aim across the field. After contact, press **R** or **Call run** once for each run you want to attempt, up to three. Runs only score after both batters complete a crossing; odd totals change strike. A hit switches to a sideline ball-follow camera, then shows the fielder running, pickup and throw. **V** switches between batsman and overview cameras; **C** toggles umpire view. Boundary hits trigger confetti and a FOUR/SIX celebration. The second innings starts automatically after a four-second break, or immediately with **Bowl second innings now**. **Escape** opens pause. Sound effects are synthesized locally; use the volume slider or Mute checkbox.

The current rules and limits are in [docs/CRICKET_RULES.md](docs/CRICKET_RULES.md). See [docs/DEVELOPMENT_STATUS.md](docs/DEVELOPMENT_STATUS.md) and [docs/TEST_REPORT.md](docs/TEST_REPORT.md) for implementation and verification status. This remains an arcade prototype: several Laws are not implemented, the player models are procedural low-poly figures, and browser visuals have not been verified in this session.

## PlayCanvas online publishing

This is a Vite export, so local source edits do not automatically appear in a PlayCanvas cloud project. Follow [docs/PUBLISHING.md](docs/PUBLISHING.md) for the Editor import and free hosting steps, plus the distinction between an Editor project archive and the Vite project ZIP.

For a manual Editor port, [`playcanvas-editor-port/README.md`](playcanvas-editor-port/README.md) describes the prepared ESM script assets and exact scene hierarchy to create. It still needs an Editor project and cloud launch test.

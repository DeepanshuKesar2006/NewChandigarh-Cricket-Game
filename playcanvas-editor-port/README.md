# PlayCanvas Editor Script Port

This folder contains the updated game modules as PlayCanvas Editor script assets, plus the two existing Classic scripts and original stadium GLB. It is a manual port kit, not a Dashboard project export. PlayCanvas Editor supports both Classic `.js` and ESM `.mjs` script assets.

## Import the code assets

1. Open the PlayCanvas Editor for a new or existing project.
2. In the Asset Panel, create a folder named `scripts`, and inside it create a folder named `game`.
3. Drag every `.mjs` file from this folder's `scripts/game/` directory into the Editor's `scripts/game` asset folder. Keep all game modules together so their relative imports continue to resolve.
4. Drag `scripts/CricketGame.mjs` into the Editor's `scripts` asset folder.
5. Drag `scripts/stadiumBuilder.js` and `scripts/firstPersonMovement.js` into the Editor's `scripts` asset folder as Classic scripts.
6. Optional: drag `assets/NewChandigarh_Stadium_Blockout.glb` into the Asset Panel to preserve the original source asset. The procedural stadium builder does not need this GLB to build the playable stadium.

## Build the scene hierarchy

In the Hierarchy, make a root-level entity called `GameRoot`, then create these entities and components:

```text
Root
├── GameRoot
│   ├── Script: stadiumBuilder (Classic)
│   └── Script: cricketGame (ESM)
├── Light
├── Player
│   ├── PlayerCamera
└── OverviewCamera
```

Set up the items as follows:

- **Light:** Directional light, white, intensity about 1.5, shadows enabled if performance allows; rotate it down toward the pitch.
- **Player:** position `[0, 0, -7.6]`, rotation `[0, 180, 0]`. Add a Script component and attach Classic script `firstPersonMovement`. Set its `camera` attribute to `PlayerCamera`, `moveSpeed` to `7`, and `lookSpeed` to `0.25`.
- **PlayerCamera:** child of Player, local position `[0, 1.6, 0]`, Camera component enabled, FOV `45`, near clip `0.1`, far clip `500`.
- **OverviewCamera:** root-level, position `[0, 185, 320]`, rotation `[-27, 0, 0]`, Camera component enabled initially, FOV `48`, far clip `1200`. The game runtime switches cameras at match start and with V.
- **GameRoot:** add a Script component. Attach Classic `stadiumBuilder` and ESM `cricketGame`. Keep the original GLB separate; do not replace it with procedural geometry.

The stadium builder may create the `PitchCamera` and `BoundaryCamera` automatically. It positions the overview camera when the scene starts.

## Launch and publish

1. Save the scene and use **Launch**.
2. Check that the game menu appears, then select teams and openers, start a match, bowl, bat, and switch to overview with V.
3. Check the browser Console for script import or scene setup errors.
4. Open **Publish / Download → Publish**, publish a build, wait for its check mark, and test the build link before setting it as primary.

This manual port still requires creating the Editor project and scene. The source project's `src/data/scenes/untitled.json` is not itself a Dashboard import archive. See `../docs/PUBLISHING.md` for the verified archive and free hosting workflow.

# PlayCanvas import and publishing

## This folder is a Vite source project

This workspace is a PlayCanvas Engine 2.24.4 + Vite application. `npm run build` writes its static browser build to `dist/`. It is not a cloud Editor project and a Vite source ZIP is not the same file as a PlayCanvas Editor project export archive.

Dashboard **Import project** is documented for an exported Editor project's `.zip`. The Dashboard creates that archive from an Editor project with **Project menu → Export**. It is the compatible whole-project archive for importing to another PlayCanvas Editor project. The source folder in this workspace contains `package.json`, `vite.config.js`, `src/`, and `public/`; don't expect a ZIP made from those files to restore a cloud Editor project with one click.

## Make a portable ZIP of this local Vite project

This ZIP is a source backup and can be unzipped and run with Vite. It is useful to keep or send with the project source, but it is **not the PlayCanvas Editor export archive** described above.

From Terminal on macOS:

1. Open Terminal.
2. Move to this folder (quote the full path):

   ```bash
   cd "/Users/deepanshukesar/Desktop/NewChandigarh_Codex_Ready"
   ```

3. Create the archive, including the Vite files, game scripts, scene/config, assets, tests, and docs:

   ```bash
   zip -r NewChandigarh_Cricket_Vite_Source.zip README.md .gitignore package.json package-lock.json vite.config.js index.html CODEX_PLAYCANVAS_PROJECT_GUIDE.md CODEX_PHASES_2_TO_8_INSTRUCTIONS.md src public tests docs playcanvas-editor-port
   ```

4. In Finder, the ZIP is in this folder. Double-click it to extract and check the project files are present.
5. In the extracted folder, run `npm install`, then `npm test`, `npm run build`, and `npm run dev -- --host 127.0.0.1`.

The command deliberately leaves out `node_modules`, `dist/`, `.git/`, and local backup copies. Dependencies are recreated from `package-lock.json`; production output is recreated by `npm run build`. The original stadium GLB is still included under `public/assets/` and remains unchanged.

## Manual Editor port kit for the updated game

The workspace also contains [`playcanvas-editor-port/`](../playcanvas-editor-port/), with the game modules converted to `.mjs` script assets, an Editor bootstrap script, the existing Classic scripts and a copy of the original GLB. PlayCanvas documents `.mjs` Editor scripts and relative module imports; the full scene still needs to be created and its script components attached manually.

1. Create a blank Editor project.
2. In the Asset Panel, create `scripts/game`.
3. Drag all files from `playcanvas-editor-port/scripts/game/` into that folder, preserving the folder and filenames.
4. Drag `playcanvas-editor-port/scripts/CricketGame.mjs`, `stadiumBuilder.js`, and `firstPersonMovement.js` into the Editor's `scripts` folder.
5. Follow [`playcanvas-editor-port/README.md`](../playcanvas-editor-port/README.md) to create the `GameRoot`, Player, camera, and light entities and attach the ESM and Classic scripts.
6. Launch and test the Editor project before publishing. This manual port kit is not a native Dashboard export archive and has not been tested in an authenticated cloud Editor session.

## Create a PlayCanvas Editor archive, then import it

This flow requires an existing cloud Editor project. It does not convert this Vite source folder into an Editor project.

1. Sign in at [playcanvas.com/editor](https://playcanvas.com/editor) and open the Project Dashboard.
2. Open the menu (⋮) on the Editor project you want to export and choose **Export**.
3. Wait for the Dashboard to finish exporting, then save the downloaded `.zip` file. This is the Editor archive.
4. In the Dashboard sidebar, choose **Import project** and select that downloaded Editor `.zip`.
5. Wait for the import to finish, choose **Open project**, and inspect any reported import adjustments.
6. Launch the imported project and test its scene and scripts before publishing.

The current game has not been ported into a cloud Editor project. To put these latest Vite game changes into PlayCanvas Hosting, the Vite scene, stadium builder, ESM game runtime, styles, assets and player logic must first be represented in an Editor project. No authenticated PlayCanvas Editor session is connected here, so no cloud project has been created or changed.

## Publish from a PlayCanvas Editor project

The Free plan is currently listed at $0/month with free app hosting and unlimited public projects; public project source is visible to others. Check the current [PlayCanvas plans](https://playcanvas.com/plans) page before publishing.

1. In the Editor, choose **Launch** and test the actual Editor project. Check the browser console.
2. Choose **Publish / Download** in the toolbar to open the Builds panel.
3. Choose **Publish**, enter a build title or optional description/version/release notes, then choose **Publish** at the bottom.
4. Wait for the build status to show a check mark.
5. Open that build's link and test it. The project link always opens the primary build; the first published build becomes primary automatically.
6. For a later build, test its specific build link first, then use the Builds panel to set it as the primary build.
7. Open the primary `playcanv.as` link in a private browser tab and on another device. Test loading, camera, player selection, bowling direction, timed batting, between-wicket running, fielding, score, pause and console/network errors.
8. Share the public project link after those checks.

Official guides: [Project Dashboard import](https://developer.playcanvas.com/user-manual/editor/projects/dashboard/), [Backup and Export](https://developer.playcanvas.com/user-manual/editor/projects/backup-and-export/), and [PlayCanvas Hosting](https://developer.playcanvas.com/user-manual/editor/publishing/playcanvas-hosting/).

## Run and preview this Vite build

```bash
npm install
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

Vite prints the preview URL. HTTP checks confirm that files are served; open the URL in a browser and inspect rendering and console to verify the actual game. The current preview in this session is `http://127.0.0.1:5175/`. Static hosts can deploy the `dist/` output, but that route does not publish through PlayCanvas Hosting.

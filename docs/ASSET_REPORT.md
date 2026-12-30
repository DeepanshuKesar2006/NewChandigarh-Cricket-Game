# Stadium Asset Report

Inspection date: 2026-12-28

## Files

| File | Bytes | Notes |
| --- | ---: | --- |
| `public/assets/NewChandigarh_Stadium_Blockout.obj/NewChandigarh_Stadium_Blockout.glb` | 1,331,720 | Scene-referenced stadium GLB; preserved unchanged |
| `public/assets/Skybox/NewChandigarh_Stadium_Blockout.obj/NewChandigarh_Stadium_Blockout.glb` | 1,331,720 | Duplicate export copy; preserved unchanged |
| `public/assets/NewChandigarh_Stadium_Blockout.mtl` | 1,399 | MTL lists named stadium material definitions |
| `public/assets/Skybox/NewChandigarh_Stadium_Blockout.mtl` | 1,399 | Duplicate MTL copy |

## GLB inspection

The scene-referenced file has a valid GLB v2 container and declares glTF 2.0 (generator: PlayCanvas Converter v1.2.0). It contains one scene, three nodes, one mesh, and one primitive. The POSITION accessor has 50,403 vertices; the index accessor has 60,564 indices, or 20,188 triangles. The file embeds no glTF materials or textures. The MTL names grass, pitch, boundary, seating, roof, pavilion, metal and light materials, but those definitions are not represented in the GLB's one material-less primitive. No source OBJ is present in this workspace, so the original per-material geometry split cannot be recovered here.

Raw POSITION bounds before the GLB node transform are X [-15,298.67773, 15,300], Y [-12,099.73926, 14,400], Z [0, 9,225]. The GLB `RootNode` applies scale [0.01, 0.01, 0.01], giving bounds X [-152.9868, 153], Y [-120.9974, 144], Z [0, 92.25] in its source Z-up coordinates.

## Scene transforms and repairs

The scene instance previously added a second [0.01, 0.01, 0.01] scale. Its scale is now [1, 1, 1], retaining the GLB's 0.01 conversion once. The scene instance rotates [-90, 0, 0] degrees to map source Z-up height onto PlayCanvas Y-up. In the resulting world coordinates the measured axis-aligned bounds are approximately X [-152.99, 153], Y [0, 92.25], Z [-144, 121]. The approximate stadium centre is (0, 46.1, -11.5); its maximum horizontal radius from origin is about 210 m (corner bound), with the mesh's XY footprint still an oval stadium blockout.

The scene `player` entity is now named `StadiumMesh` and contains only its Render component. The independent root-level Player owns the legacy `firstPersonMovement` script, which references PlayerCamera. PlayerCamera is under Player at eye height 1.6 m. The root-level `TestCamera` was renamed `OverviewCamera` and now has a Camera component. Overview is initially active; V switches between overview and first person.

The imported Render material is matte green, but the source remains one primitive. To make the batsman scene legible independently of that imported mesh, original PlayCanvas primitives have now been added for an oval outfield, cricket pitch and creases, wickets, four stepped stand runs, pavilion and roof, and four floodlight towers. These are a stylized New Chandigarh-inspired blockout, not an exact replica. Their rendering in a browser has not been visually verified because the browser bridge is unavailable. The original stadium mesh remains in the scene and both source GLBs are unchanged.

## Limitations

Visual runtime inspection could not be completed: the Vite server started at `http://127.0.0.1:5173/`, but the available browser bridge returned “browser access host is unavailable.” Build success confirms bundling only; it does not establish that the model is correctly framed or that the legacy script runs without browser errors. Do not treat this milestone as visually verified.


## Phase 2 procedural environment (2026-12-28)

`src/scripts/stadiumBuilder.js` now builds the authored stadium as grouped runtime meshes: oval outfield with mow bands; central pitch, creases and wickets; continuous oval boundary rope; lower and upper curved seating tiers with alternating blocks and eight radial aisles; concourse; pavilion facade, glazing and canopy; sightscreens; team areas; and four floodlight towers with lamp panels. Materials are independently assigned by mesh group. The builder uses 14 render mesh groups rather than hundreds of standalone render entities. The supplied GLB is preserved and the builder can optionally show its original blockout, disabled by default while the complete authored geometry is inspected. See `docs/TEST_REPORT.md` for the actual verification status.

## Stadium presentation update (2026-12-30)

The stadium builder now creates a canvas-textured blue daytime sky with light cloud wisps and warm sun glow, a pale distant horizon, brighter ambient and pitch fill lighting, and higher-contrast materials. Seating is split into flat seat treads, visible risers, backs and broad aisle steps. The pavilion carries a generated sign naming Maharaja Yadavindra Singh International Cricket Stadium and New Chandigarh. Outer geometry adds an access loop, lane markings, landscaped trees, parking, low-rise civic blocks and distant green ridges. These elements are original procedural approximations. They have passed syntax and production build checks but have not been visually inspected in a browser.

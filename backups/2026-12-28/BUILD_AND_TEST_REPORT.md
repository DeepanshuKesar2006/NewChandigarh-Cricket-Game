# Build and Test Report

Date: 2026-12-27

## Environment

- Node: v24.14.1
- npm: 11.11.0
- PlayCanvas: 2.24.4 (existing package dependency)
- Vite: 6.4.6 (resolved from existing Vite 6 range)

## Commands and outcomes

- `npm install` — passed; installed the declared dependencies and updated the lockfile metadata.
- Initial `npm run build` before scene repairs — passed. Vite emitted the existing large-chunk advisory (about 2.97 MB minified PlayCanvas bundle).
- `npm run build` after scene, script and config repairs — passed; 1,398 modules transformed and production files emitted. The same large-chunk advisory remains.
- `npm run dev -- --host 127.0.0.1` inside the sandbox — blocked with `listen EPERM`.
- The same dev command with approved elevated execution — passed; Vite served `http://127.0.0.1:5173/`. A later restart selected `http://127.0.0.1:5174/` because port 5173 was still occupied.
- HTTP preview check — `curl -I` to `http://127.0.0.1:5174/` returned HTTP 200; the scene-referenced GLB URL returned HTTP 200 and 1,331,720 bytes. This checks serving only.
- Browser preview — not visually verified. The available browser bridge returned “browser access host is unavailable.” No claim is made about rendered appearance, camera switching, movement, or browser console cleanliness.

## Remaining validation

Open the local URL in a browser with WebGL/WebGPU support, check the console, verify the stadium framing, press V to switch camera modes, click the canvas to lock the pointer, use WASD and mouse look, and press Escape to release pointer lock. The runtime movement and legacy-script compatibility remain unverified until that check can run.

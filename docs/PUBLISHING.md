# Local build and publishing preparation

This is a PlayCanvas Engine + Vite export. Build it locally with:

```bash
npm install
npm test
npm run build
npm run preview -- --host 127.0.0.1
```

The production files are written to `dist/` and use Vite's relative base setting. Before deploying to a static host, open the preview URL in a browser and check that the scene, GLB and runtime chunks load without console or network errors. Configure the host to serve `index.html` for the game route. No hosting account, cloud Editor project or publishing action has been used. See `docs/ASSET_CREDITS.md` for the current asset provenance.

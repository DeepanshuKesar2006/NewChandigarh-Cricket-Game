# Next Steps

## Browser gameplay verification

The development server is available at `http://127.0.0.1:5175/` in the current session. The computer-use browser bridge does not have permission to inspect Chrome, so visual layout, console output, camera motion and the visible run animation are not claimed as browser-tested.

1. Open the URL above in Chrome and reload.
2. On the start screen, choose India and Australia (or an IPL side), then select both teams' two openers and opening bowler.
3. Start a one-over match. Confirm that the ball leaves the bowler's end and targets the striker's wicket. A miss can bowl only the striker's wicket; the first/other wicket must not cause a wicket event.
4. Bowl and time a J or K shot. In overview (V), verify that both batters sprint between the wickets. Let a fielder collect the ball and check the completed run count and striker names. A settled ball should allow its target run count to finish.
5. Complete six legal balls and verify the striker ends and delivery direction switch for the next over.
6. Test a wide, no-ball, boundary, wicket, innings break, target and result. Inspect DevTools Console and Network for errors.
7. If anything fails, copy the first console error and steps to reproduce into this file, then fix and retest.

## PlayCanvas online project/archive

The local app is an Engine + Vite source project. A zip made from this folder is useful as a source backup, but it is not the Editor export archive accepted by the Dashboard's **Import project** flow. See `docs/PUBLISHING.md` for the exact archive distinction and step-by-step import/publish instructions.

To make a compatible Editor archive, open the cloud Editor project in the Dashboard, use its project menu **Export**, and then import that downloaded archive with **Import project**. To carry this Vite build into PlayCanvas Hosting, first port its scene, ESM game runtime, stadium builder and assets into a cloud Editor project; no cloud Editor session is connected here.

## Remaining gameplay and release work

- Add run-out/stumping decisions and fielder throws to the wicketkeeper.
- Improve rigged player models, bowling run-up, swing, catches and crowd animations.
- Add a toss, fuller XI selection and current squad data only after the roster source/date is defined.
- Add a quality selector and measure frame rate, draw calls and load time on target devices.
- Verify production preview and browser controls, then publish from the Editor Builds panel.

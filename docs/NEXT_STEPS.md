# Next Steps

## Browser gameplay verification

The local development server port can change when earlier Vite processes occupy the preferred port. Browser UI access is currently unavailable, so visual layout, console output, camera motion and the visible run animation are not claimed as browser-tested.

1. Open the URL above in Chrome and reload.
2. On the start screen, choose India and Australia (or an IPL side), then select both teams' two openers and opening bowler.
3. Start a one-over match. Confirm that the ball leaves the bowler's end and targets the striker's wicket. A miss can bowl only the striker's wicket; the first/other wicket must not cause a wicket event.
4. Set a delivery pace from 90 to 162 km/h, choose line and length, and adjust the pitch marker from 2 to 16 m before the striker. Bowl and time a J or K shot. The game should switch to the elevated sideline camera. Tap R or click Call run for each intended crossing; verify both batters sprint, only completed crossings score, and odd totals change strike. Check that the fielder runs after the ball, picks it up and throws, including a run-out if the throw arrives during a called run.
5. Bowl again and time F / **Go for 4** and G / **Go for 6** at contact. Verify the ball reaches the rope and the matching confetti title appears.
6. Complete six legal balls and verify the striker ends and delivery direction switch for the next over.
7. Complete a match. Check that the result identifies the winning team, margin by wickets or runs, both innings' scores, and victory confetti.
8. Test a wide, no-ball, wicket, innings break and target. Inspect DevTools Console and Network for errors.
8. Press C to check the umpire camera and V to switch back to first-person/overview. Check the ball direction tracker and pitch marker.
9. Complete the first innings. Confirm the second innings starts after the countdown or by the Bowl now button/Space, and that the selected bowler from the new fielding team is active.
10. If anything fails, copy the first console error and steps to reproduce into this file, then fix and retest.

## PlayCanvas online project/archive

The local app is an Engine + Vite source project. A zip made from this folder is useful as a source backup, but it is not the Editor export archive accepted by the Dashboard's **Import project** flow. See `docs/PUBLISHING.md` for the exact archive distinction and step-by-step import/publish instructions.

To make a compatible Editor archive, open the cloud Editor project in the Dashboard, use its project menu **Export**, and then import that downloaded archive with **Import project**. To carry this Vite build into PlayCanvas Hosting, first port its scene, ESM game runtime, stadium builder and assets into a cloud Editor project; no cloud Editor session is connected here.

## Remaining gameplay and release work

- Add stumping and remaining dismissal/rules edge cases, including LBW, overthrows and free hits.
- Replace low-poly actors with rigged player models and improve bowling run-up, swing, catches and crowd animations.
- Add a toss, fuller XI selection and current squad data only after the roster source/date is defined.
- Add a quality selector and measure frame rate, draw calls and load time on target devices.
- Verify production preview and browser controls, then publish from the Editor Builds panel.

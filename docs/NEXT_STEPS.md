# Next Steps

## Verify the playable game in Chrome

The browser bridge was unavailable during this work, so the runtime still needs a real browser test. Open `http://127.0.0.1:5173/`, reload, and:

1. Start a one-over match.
2. Choose a delivery line, length and pace; press Space or Bowl.
3. Try J/K swings at the actual ball timing, use A/D for shot side, and verify fielders respond.
4. Test wide-off, wide-leg and the no-ball checkbox. Check runs, extras, over history, wicket, innings break and match result.
5. Check V camera switching, Shift run, Escape pause/resume, volume/mute, plus browser console and Network errors.

Record any first red console error in `docs/TEST_REPORT.md` before fixing it. Save visual captures in `docs/screenshots/` once browser access is available.

## Remaining game work

- Add manual batter running and run-out/stumping decisions.
- Add hit-wicket, bye/leg-bye collision outcomes, bowler rotation and fuller scorecard history.
- Add team selection/toss and a second batter model.
- Improve placeholder player silhouettes and add low-cost procedural run-up, swing, catch and throw animation.
- Let fielders throw to the keeper/stumps and return to positions.
- Add a quality selector, measure frame rate/draw calls/load time on target hardware, and optimize based on measurements.
- Verify sound playback in the browser; consider a crowd ambience layer.
- Test `npm run preview` production output and verify static deployment paths before publishing.

## Cloud Editor

Local files only have been changed. To synchronize them to a PlayCanvas cloud Editor project, import or sync the local scene/config/scripts there yourself. No cloud Editor or hosting account was accessed.

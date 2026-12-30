# Cricket rules implemented in the current prototype

The game uses a small testable score module in `src/game/CricketRules.js`.

- An innings ends when the over limit or wicket limit is reached, or a second-innings target is passed.
- Legal deliveries advance the ball count. Wides and no-balls add an extra run and do not consume a legal ball.
- Byes and leg-byes are team extras; they do not add bowler runs. The current game does not yet generate them from play.
- Batter runs, fours, sixes, balls faced, bowler runs/wickets, innings totals and current-over history are tracked.
- Odd completed runs rotate strike. Strike and ends change again after six legal balls; the bowler's delivery direction reverses for the new over.
- After bat contact, the player calls each attempted run with **R** or the **Call run** button (up to three). Both batter actors visibly sprint, and only completed wicket-to-wicket crossings count. Odd completed totals rotate the strike; the over-end change is then applied.
- Every delivery uses an ID and can be resolved only once.
- After innings one, teams switch and the target is first-innings runs plus one. The second innings produces win, tie or loss text.
- Boundary classification is arcade style: the ball crossing the oval after a bounce is four, and crossing without a bounce is six.
- The timed F key / **Go for 4** button launches a low boundary attempt; the G key / **Go for 6** button launches a lofted attempt. If contact is made, the ball follows a trajectory to the boundary and the crossing is scored by bounce state.
- Bowling pace is selectable from 90 to 162 km/h. The selected line and a 2–16 m pitch spot set the ball's calculated horizontal and vertical delivery velocity. A marker shows the intended bounce point before the ball is released. Yorker, full, good and short selections set common pitch-spot presets.
- The second innings starts automatically after a four-second break. The break also has an immediate bowling button and Space shortcut. The selected opening bowler for the team that now fields is displayed and the user can set line, length, pitch spot and pace.
- Boundary crossings show a brief on-screen confetti celebration. Match completion shows both innings' scorelines and a winner-by-wickets/runs result with a longer victory confetti effect.
- A fielder chases the ball. A catch dismisses the striker. After a ground pickup the fielder visibly throws toward the striker's wicket; if a called crossing is still in progress at the throw, a run out is recorded against the runner nearest that wicket. Run outs do not count as bowler wickets.
- Press **C** to toggle a fixed umpire camera. A hit switches from batsman view to a high sideline camera that follows the ball and shows the run attempt, fielding and throw. The HUD names the ball's approximate direction and whether it is in flight or being thrown.
- The stadium uses a locally generated blue daytime sky texture, soft cloud streaks, pale horizon haze, a brighter ambient fill, visible tier seat backs, broad concrete stair treads, a named pavilion sign, landscaped roads, parking, trees, distant low-rise buildings and green ridges.

This is an arcade ruleset, not a complete Laws of Cricket implementation. It currently models basic legal-ball counting, wides/no-balls, bat runs, odd-run strike rotation, over-end rotation, catches, bowled wickets, run outs, innings targets and match results. It does not yet implement LBW, hit wicket, stumping, obstruction, timed out, retired hurt, overthrows, boundary overthrows, automatic byes/leg-byes, free hits, bowler-change limits, fielding restrictions, DRS or full umpire signals. Player figures and dismissal rules are simplified in some edge cases. The actors are procedural low-poly models rather than realistic rigged athletes, and the crowd is a static low-poly group.

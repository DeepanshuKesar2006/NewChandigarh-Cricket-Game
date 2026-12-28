# Cricket rules implemented in the current prototype

The game uses a small testable score module in `src/game/CricketRules.js`.

- An innings ends when the over limit or wicket limit is reached, or a second-innings target is passed.
- Legal deliveries advance the ball count. Wides and no-balls add an extra run and do not consume a legal ball.
- Byes and leg-byes are team extras; they do not add bowler runs. The current game does not yet generate them from play.
- Batter runs, fours, sixes, balls faced, bowler runs/wickets, innings totals and current-over history are tracked.
- Odd completed runs rotate strike. Strike changes again after six legal balls.
- Every delivery uses an ID and can be resolved only once.
- After innings one, teams switch and the target is first-innings runs plus one. The second innings produces win, tie or loss text.
- Boundary classification is arcade style: the ball crossing the oval after a bounce is four, and crossing without a bounce is six.
- A nearest fielder can intercept. Catches and ground pickups are represented; run counts are estimated from ball travel distance.

This is a playable arcade ruleset, not a complete Laws of Cricket simulation. Run-outs, hit wicket, leg-byes/byes generated from collisions, bowler changes, maidens, strike change on wicket edge cases, player substitutions and detailed scorecards are not implemented.

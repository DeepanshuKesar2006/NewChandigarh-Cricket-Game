import test from 'node:test';
import assert from 'node:assert/strict';
import { createInnings, recordDelivery, oversText, createMatch, recordMatchDelivery, startSecondInnings } from '../src/game/CricketRules.js';
import { deliveryPath, deliveryVelocity, pitchTarget, shotVelocity, simulateBallStep, isBeyondBoundary } from '../src/game/BallSimulation.js';
import { BALL_PHYSICS } from '../src/game/gameConfig.js';
import { GAME_TEAMS } from '../src/game/teams.js';

test('dot ball advances legal balls without changing score', () => {
    const result = recordDelivery(createInnings(), { deliveryId: 'd1', runs: 0 });
    assert.equal(result.innings.runs, 0);
    assert.equal(result.innings.legalBalls, 1);
    assert.equal(result.innings.striker.balls + result.innings.nonStriker.balls, 1);
});

test('one, two and three runs update batter and rotate strike on odd totals', () => {
    let innings = createInnings();
    innings = recordDelivery(innings, { deliveryId: 'd1', runs: 1 }).innings;
    assert.equal(innings.striker.name, 'B. Batter');
    innings = recordDelivery(innings, { deliveryId: 'd2', runs: 2 }).innings;
    assert.equal(innings.striker.name, 'B. Batter');
    innings = recordDelivery(innings, { deliveryId: 'd3', runs: 3 }).innings;
    assert.equal(innings.striker.name, 'A. Batter');
    assert.equal(innings.runs, 6);
});

test('four and six count batter boundaries', () => {
    let innings = createInnings();
    innings = recordDelivery(innings, { deliveryId: 'd1', runs: 4 }).innings;
    innings = recordDelivery(innings, { deliveryId: 'd2', runs: 6 }).innings;
    assert.equal(innings.striker.runs, 10);
    assert.equal(innings.striker.fours, 1);
    assert.equal(innings.striker.sixes, 1);
});

test('over display is completed overs and balls, not decimal arithmetic', () => {
    assert.equal(oversText(0), '0.0');
    assert.equal(oversText(5), '0.5');
    assert.equal(oversText(6), '1.0');
    let innings = createInnings({ overs: 1 });
    for (let i = 0; i < 6; i++) innings = recordDelivery(innings, { deliveryId: `d${i}`, runs: 0 }).innings;
    assert.equal(innings.completed, true);
    assert.equal(innings.legalBalls, 6);
    assert.equal(innings.striker.name, 'B. Batter');
});

test('wide adds one extra and does not consume a legal ball', () => {
    const result = recordDelivery(createInnings(), { deliveryId: 'wide-1', extraType: 'wide', extraRuns: 1 });
    assert.equal(result.innings.runs, 2);
    assert.equal(result.innings.legalBalls, 0);
    assert.equal(result.innings.striker.balls, 0);
});

test('byes are team extras and still count as a ball faced', () => {
    const result = recordDelivery(createInnings(), { deliveryId: 'bye-1', extraType: 'bye', extraRuns: 1 });
    assert.equal(result.innings.runs, 1);
    assert.equal(result.innings.bowler.runs, 0);
    assert.equal(result.innings.striker.balls + result.innings.nonStriker.balls, 1);
    assert.equal(result.innings.striker.runs, 0);
});

test('no-ball scores an extra, batter runs, and a ball faced but no legal ball', () => {
    const result = recordDelivery(createInnings(), { deliveryId: 'nb-1', extraType: 'no-ball', runs: 2 });
    assert.equal(result.innings.runs, 3);
    assert.equal(result.innings.striker.runs, 2);
    assert.equal(result.innings.striker.balls, 1);
    assert.equal(result.innings.legalBalls, 0);
});

test('wicket updates once and duplicate delivery IDs are rejected', () => {
    const initial = createInnings();
    const first = recordDelivery(initial, { deliveryId: 'd1', wicket: true });
    const duplicate = recordDelivery(first.innings, { deliveryId: 'd1', wicket: true });
    assert.equal(first.innings.wickets, 1);
    assert.equal(first.innings.striker.name, 'C. Batter');
    assert.equal(duplicate.accepted, false);
    assert.equal(duplicate.innings.wickets, 1);
});

test('run out can dismiss the non-striker after an odd completed run', () => {
    let innings = createInnings();
    innings = recordDelivery(innings, { deliveryId: 'crossed', runs: 1 }).innings;
    assert.equal(innings.striker.name, 'B. Batter');
    const result = recordDelivery(innings, { deliveryId: 'runout', runs: 1, wicket: true, dismissalType: 'run-out', dismissedPlayerName: 'A. Batter' });
    assert.equal(result.innings.wickets, 1);
    assert.equal(result.innings.striker.name, 'C. Batter');
    assert.equal(result.innings.nonStriker.name, 'B. Batter');
    assert.equal(result.innings.dismissed[0].name, 'A. Batter');
    assert.equal(result.innings.bowler.wickets, 0);
});

test('second innings target and match result work', () => {
    let match = createMatch({ teamA: 'North XI', teamB: 'South XI', overs: 1, maxWickets: 3 });
    for (let i = 0; i < 6; i++) match = recordMatchDelivery(match, { deliveryId: `first-${i}`, runs: i === 0 ? 4 : 0 }).match;
    assert.equal(match.innings.completed, true);
    match = startSecondInnings(match);
    assert.equal(match.innings.target, 5);
    assert.equal(match.battingTeam, 'South XI');
    match = recordMatchDelivery(match, { deliveryId: 'second-1', runs: 4 }).match;
    assert.equal(match.complete, false);
    match = recordMatchDelivery(match, { deliveryId: 'second-2', runs: 1 }).match;
    assert.equal(match.complete, true);
    assert.match(match.result, /South XI won/);
});

test('selected opening players and bowler carry into their team innings', () => {
    const lineups = {
        India: { openers: ['Rohit Sharma', 'Virat Kohli'], bowler: 'Jasprit Bumrah' },
        Australia: { openers: ['Travis Head', 'Steve Smith'], bowler: 'Pat Cummins' }
    };
    let match = createMatch({ teamA: 'India', teamB: 'Australia', lineups, overs: 1, maxWickets: 2 });
    assert.equal(match.innings.striker.name, 'Rohit Sharma');
    assert.equal(match.innings.nonStriker.name, 'Virat Kohli');
    assert.equal(match.innings.bowler.name, 'Pat Cummins');
    for (let i = 0; i < 6; i++) match = recordMatchDelivery(match, { deliveryId: `lineup-${i}`, runs: 0 }).match;
    match = startSecondInnings(match);
    assert.equal(match.battingTeam, 'Australia');
    assert.equal(match.innings.striker.name, 'Travis Head');
    assert.equal(match.innings.nonStriker.name, 'Steve Smith');
    assert.equal(match.innings.bowler.name, 'Jasprit Bumrah');
});

test('delivery direction targets the striker wicket from the opposite end', () => {
    assert.deepEqual(deliveryPath(-1, 29), { strikerEnd: -1, startZ: 42, velocityZ: -29, wicketZ: -10, missZ: -16 });
    assert.deepEqual(deliveryPath(1, 29), { strikerEnd: 1, startZ: -42, velocityZ: 29, wicketZ: 10, missZ: 16 });
});

test('selected pitch spot is reached from either bowling end at slow and express pace', () => {
    for (const strikerEnd of [-1, 1]) for (const speed of [25, 45]) for (const distance of [2, 8, 16]) {
        const shot = deliveryVelocity(strikerEnd, speed, distance, 0.9);
        assert.equal(shot.targetZ, pitchTarget(strikerEnd, distance));
        const yAtPitch = 2.2 + shot.velocity[1] * shot.flightTime - 0.5 * BALL_PHYSICS.gravity * shot.flightTime ** 2;
        const xAtPitch = shot.velocity[0] * shot.flightTime;
        assert.ok(Math.abs(yAtPitch - BALL_PHYSICS.groundHeight) < 1e-9);
        assert.ok(Math.abs(xAtPitch - 0.9) < 1e-9);
        assert.equal(Math.sign(shot.velocity[2]), strikerEnd);

        let position = [0, 2.2, -strikerEnd * 42];
        let velocity = shot.velocity;
        let hasBounced = false;
        for (let step = 0; step < 600 && !hasBounced; step++) {
            const next = simulateBallStep(position, velocity, 1 / 120, BALL_PHYSICS, false, 0);
            position = next.position;
            velocity = next.velocity;
            hasBounced = next.hasBounced;
        }
        assert.ok(hasBounced, `ball should bounce at the selected spot (${strikerEnd}, ${speed}, ${distance})`);
        assert.ok(Math.abs(position[2] - shot.targetZ) < 0.55, `bounce should be near pitch target (${strikerEnd}, ${speed}, ${distance})`);
    }
});

test('team picker includes international teams and ten unique IPL franchises', () => {
    const names = GAME_TEAMS.map((team) => team.name);
    const iplNames = ['Chennai Super Kings', 'Mumbai Indians', 'Royal Challengers Bengaluru', 'Kolkata Knight Riders', 'Rajasthan Royals', 'Sunrisers Hyderabad', 'Delhi Capitals', 'Punjab Kings', 'Gujarat Titans', 'Lucknow Super Giants'];
    assert.ok(names.includes('India'));
    assert.ok(names.includes('Australia'));
    assert.equal(new Set(names).size, names.length);
    assert.ok(iplNames.every((name) => names.includes(name)));
    assert.equal(iplNames.length, 10);
});

test('boundary shot choices use separate low four and lofted six trajectories from both ends', () => {
    assert.deepEqual(shotVelocity(-1, 0, true, 4), [0, 5, 52]);
    assert.deepEqual(shotVelocity(-1, 0, true, 6), [0, 24, 52]);
    assert.deepEqual(shotVelocity(1, 0, true, 4), [0, 5, -52]);
    assert.deepEqual(shotVelocity(1, 0, true, 6), [0, 24, -52]);
});

test('four shot bounces before crossing the rope and six shot clears it from either end', () => {
    for (const strikerEnd of [-1, 1]) {
        for (const target of [4, 6]) {
            let position = [0, 1.2, strikerEnd * 7.6];
            let velocity = shotVelocity(strikerEnd, 0, true, target);
            let hasBounced = false;
            let bounces = 0;
            let result = null;
            for (let i = 0; i < 800; i++) {
                const step = simulateBallStep(position, velocity, 1 / 120, BALL_PHYSICS, hasBounced, bounces);
                position = step.position;
                velocity = step.velocity;
                hasBounced = step.hasBounced;
                bounces = step.bounces;
                if (isBeyondBoundary(position, BALL_PHYSICS)) {
                    result = hasBounced ? 4 : 6;
                    break;
                }
            }
            assert.equal(result, target, `${target} shot from striker end ${strikerEnd}`);
        }
    }
});

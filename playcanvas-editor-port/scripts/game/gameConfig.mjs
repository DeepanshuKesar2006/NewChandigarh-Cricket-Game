export const BALL_PHYSICS = Object.freeze({
    gravity: 9.81,
    groundHeight: 0.48,
    firstBounce: 0.48,
    laterBounce: 0.35,
    horizontalBounceRetention: 0.88,
    lateralBounceRetention: 0.82,
    rollingDeceleration: 2.4,
    stopSpeed: 0.9,
    fieldBoundaryX: 130,
    fieldBoundaryZ: 110
});

export const MATCH_DEFAULTS = Object.freeze({
    teamA: 'North XI',
    teamB: 'South XI',
    overs: 2,
    wickets: 10,
    practiceOvers: 50
});

export const PLAYER_DEFAULTS = Object.freeze({
    walkSpeed: 7,
    runMultiplier: 1.65,
    lookSensitivity: 0.25,
    maxPitch: 85,
    fieldingSpeed: 8.5
});

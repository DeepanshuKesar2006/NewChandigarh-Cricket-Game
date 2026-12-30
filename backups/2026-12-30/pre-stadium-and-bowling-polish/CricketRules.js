const LEGAL_BALLS_PER_OVER = 6;

export function createInnings({ overs = 2, maxWickets = 10, target = null, batterNames = [], bowlerName = 'R. Bowler' } = {}) {
    const names = [...batterNames];
    return {
        runs: 0,
        wickets: 0,
        legalBalls: 0,
        totalDeliveries: 0,
        oversLimit: overs,
        maxWickets,
        target,
        completed: false,
        striker: { name: names[0] || 'A. Batter', runs: 0, balls: 0, fours: 0, sixes: 0 },
        nonStriker: { name: names[1] || 'B. Batter', runs: 0, balls: 0, fours: 0, sixes: 0 },
        batterNames: names,
        dismissed: [],
        nextBatterNumber: 2,
        bowler: { name: bowlerName, runs: 0, wickets: 0, legalBalls: 0 },
        history: [],
        deliveryIds: []
    };
}

export function oversText(legalBalls) {
    return `${Math.floor(legalBalls / LEGAL_BALLS_PER_OVER)}.${legalBalls % LEGAL_BALLS_PER_OVER}`;
}

function copyInnings(source) {
    return {
        ...source,
        striker: { ...source.striker },
        nonStriker: { ...source.nonStriker },
        bowler: { ...source.bowler },
        batterNames: source.batterNames.slice(),
        dismissed: source.dismissed.slice(),
        history: source.history.slice(),
        deliveryIds: source.deliveryIds.slice()
    };
}

export function recordDelivery(current, outcome) {
    if (current.completed) return { accepted: false, reason: 'innings-complete', innings: current };
    const deliveryId = outcome.deliveryId ?? `delivery-${current.totalDeliveries + 1}`;
    if (current.deliveryIds.includes(deliveryId)) return { accepted: false, reason: 'duplicate-delivery', innings: current };

    const innings = copyInnings(current);
    const batRuns = Math.max(0, Math.floor(outcome.runs || 0));
    const extraRuns = Math.max(0, Math.floor(outcome.extraRuns || 0));
    const extraType = outcome.extraType || null;
    const wide = extraType === 'wide';
    const noBall = extraType === 'no-ball';
    const isBye = extraType === 'bye' || extraType === 'leg-bye';
    const legal = !wide && !noBall;
    let total = batRuns;
    if (wide || noBall) total += 1 + extraRuns;
    if (isBye) total = extraRuns;

    innings.totalDeliveries += 1;
    innings.deliveryIds.push(deliveryId);
    innings.runs += total;
    innings.bowler.runs += isBye ? 0 : (wide ? 1 + extraRuns : noBall ? 1 + batRuns + extraRuns : batRuns);

    if (legal) {
        innings.legalBalls += 1;
        innings.bowler.legalBalls += 1;
    }
    if (!wide) innings.striker.balls += 1;
    if (batRuns > 0 && !isBye && !wide) {
        innings.striker.runs += batRuns;
        if (batRuns === 4) innings.striker.fours += 1;
        if (batRuns === 6) innings.striker.sixes += 1;
    }

    const wicket = Boolean(outcome.wicket);

    // Odd completed runs change ends. Over completion changes ends as well.
    const completedRuns = wide || noBall || isBye ? batRuns + extraRuns : batRuns;
    if (completedRuns % 2 === 1) [innings.striker, innings.nonStriker] = [innings.nonStriker, innings.striker];
    const overCompleted = legal && innings.legalBalls % LEGAL_BALLS_PER_OVER === 0;
    if (overCompleted) [innings.striker, innings.nonStriker] = [innings.nonStriker, innings.striker];

    // A run out can dismiss either batter. Apply completed-run and over-end
    // changes first, then replace the batter who is actually dismissed.
    if (wicket) {
        innings.wickets += 1;
        if (outcome.dismissalType !== 'run-out') innings.bowler.wickets += 1;
        const dismissedIsNonStriker = outcome.dismissedPlayerName && outcome.dismissedPlayerName === innings.nonStriker.name;
        const dismissed = dismissedIsNonStriker ? innings.nonStriker : innings.striker;
        innings.dismissed.push({ ...dismissed });
        if (innings.wickets < innings.maxWickets) {
            const batterIndex = innings.nextBatterNumber;
            const nextBatter = { name: innings.batterNames[batterIndex] || `${String.fromCharCode(65 + batterIndex)}. Batter`, runs: 0, balls: 0, fours: 0, sixes: 0 };
            if (dismissedIsNonStriker) innings.nonStriker = nextBatter;
            else innings.striker = nextBatter;
            innings.nextBatterNumber += 1;
        }
    }

    innings.history.push({ deliveryId, runs: total, batRuns, extraType, wicket, legal, overIndex: Math.floor(Math.max(0, innings.legalBalls - (legal ? 1 : 0)) / LEGAL_BALLS_PER_OVER), label: outcome.label || (wicket ? 'Wicket' : total ? `${total} run${total === 1 ? '' : 's'}` : 'Dot ball') });
    innings.completed = innings.wickets >= innings.maxWickets || innings.legalBalls >= innings.oversLimit * LEGAL_BALLS_PER_OVER || (innings.target !== null && innings.runs >= innings.target);
    return { accepted: true, innings, overCompleted, total, wicket };
}

export function createMatch({ teamA = 'North XI', teamB = 'South XI', overs = 2, maxWickets = 10, lineups = {} } = {}) {
    const firstLineup = lineups[teamA] || {};
    return {
        teams: [teamA, teamB],
        battingTeam: teamA,
        bowlingTeam: teamB,
        oversLimit: overs,
        maxWickets,
        lineups,
        inningsNumber: 1,
        innings: createInnings({ overs, maxWickets, batterNames: firstLineup.openers || [], bowlerName: (lineups[teamB] || {}).bowler || 'R. Bowler' }),
        firstInnings: null,
        complete: false,
        result: null
    };
}

export function recordMatchDelivery(match, outcome) {
    if (match.complete) return { accepted: false, reason: 'match-complete', match };
    const result = recordDelivery(match.innings, outcome);
    if (!result.accepted) return { ...result, match };
    const next = { ...match, innings: result.innings };
    if (result.innings.completed && next.inningsNumber === 2) {
        next.complete = true;
        if (result.innings.runs >= result.innings.target) next.result = `${next.battingTeam} won by ${next.maxWickets - result.innings.wickets} wicket${next.maxWickets - result.innings.wickets === 1 ? '' : 's'}`;
        else if (result.innings.runs === next.innings.target - 1) next.result = 'Match tied';
        else next.result = `${next.bowlingTeam} won by ${result.innings.target - 1 - result.innings.runs} run${result.innings.target - 1 - result.innings.runs === 1 ? '' : 's'}`;
    }
    return { ...result, match: next };
}

export function startSecondInnings(match) {
    if (match.inningsNumber !== 1 || !match.innings.completed) return match;
    const firstInnings = match.innings;
    const target = firstInnings.runs + 1;
    const battingTeam = match.bowlingTeam;
    const bowlingTeam = match.battingTeam;
    const battingLineup = match.lineups[battingTeam] || {};
    const bowlingLineup = match.lineups[bowlingTeam] || {};
    return {
        ...match,
        inningsNumber: 2,
        battingTeam,
        bowlingTeam,
        firstInnings,
        innings: createInnings({ overs: match.oversLimit, maxWickets: match.maxWickets, target, batterNames: battingLineup.openers || [], bowlerName: bowlingLineup.bowler || 'R. Bowler' })
    };
}

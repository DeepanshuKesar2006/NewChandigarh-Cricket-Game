import { oversText } from './CricketRules.mjs';
import { GAME_TEAMS, getTeam } from './teams.mjs';

const IPL_NAMES = new Set([
    'Chennai Super Kings', 'Mumbai Indians', 'Royal Challengers Bengaluru', 'Kolkata Knight Riders', 'Rajasthan Royals',
    'Sunrisers Hyderabad', 'Delhi Capitals', 'Punjab Kings', 'Gujarat Titans', 'Lucknow Super Giants'
]);

const teamOptions = (selected) => {
    const group = (label, teams) => `<optgroup label="${label}">${teams.map((team) => `<option value="${team.name}" ${team.name === selected ? 'selected' : ''}>${team.name}</option>`).join('')}</optgroup>`;
    return group('International', GAME_TEAMS.filter((team) => !IPL_NAMES.has(team.name))) + group('IPL', GAME_TEAMS.filter((team) => IPL_NAMES.has(team.name)));
};

const css = `
#cricket-ui{position:fixed;inset:0;z-index:5;color:#f5f6ed;font:600 14px/1.35 system-ui,-apple-system,sans-serif;pointer-events:none;text-shadow:0 1px 3px #111}
#cricket-score{position:absolute;top:14px;left:50%;transform:translateX(-50%);min-width:360px;max-width:min(720px,calc(100vw - 24px));padding:11px 18px;border:1px solid #ffffff40;border-radius:10px;background:#07130ee8;text-align:center;box-shadow:0 5px 24px #0006}
#cricket-score strong{font-size:26px;margin:0 9px;color:#fff} #cricket-score .sub{opacity:.87;font-size:12px;margin-top:3px}
#cricket-controls{position:absolute;left:16px;bottom:14px;padding:9px 12px;border:1px solid #ffffff30;border-radius:8px;background:#07130ed9;font-size:12px;max-width:450px;pointer-events:auto}
#cricket-controls select,#cricket-controls button,#cricket-panel button{font:inherit;color:#f9fbf8;background:#203d31;border:1px solid #7ca58c;border-radius:6px;padding:7px 10px;cursor:pointer;text-shadow:none;margin:2px}
#cricket-controls select{padding:6px 7px} #cricket-controls .settings{margin-top:6px;display:flex;align-items:center;gap:4px;flex-wrap:wrap}
#cricket-message{position:absolute;top:22%;left:50%;transform:translateX(-50%);font-size:28px;font-weight:850;text-align:center;white-space:pre-line;color:white;text-shadow:0 3px 12px #000}
#cricket-ball-tracker{position:absolute;right:16px;top:92px;min-width:170px;padding:9px 12px;border:1px solid #ffffff30;border-radius:8px;background:#07130ed9;font-size:12px;text-align:center}
#cricket-panel{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:linear-gradient(135deg,#06130dbf,#071b16b5);pointer-events:auto}
#cricket-panel[hidden]{display:none} #cricket-panel .card{width:min(760px,calc(100vw - 28px));max-height:calc(100vh - 28px);overflow:auto;padding:26px;border:1px solid #ffffff55;border-radius:16px;background:linear-gradient(145deg,#17362ceF,#10251feF);box-shadow:0 18px 65px #0009;text-align:center}
#cricket-panel h1{font-size:30px;margin:0 0 8px} #cricket-panel p{font-weight:450;opacity:.92;margin:8px 0 16px}
#cricket-panel .primary{background:#d4932e;border-color:#f1c56d;color:#14110a;font-weight:850;padding:10px 16px}
#cricket-panel .teams{display:grid;grid-template-columns:1fr 1fr;gap:12px;text-align:left;margin:16px 0}
#cricket-panel .team-card{padding:13px;border:1px solid #ffffff38;border-radius:10px;background:#071b1690}
#cricket-panel .team-card h2{margin:0 0 8px;font-size:16px} #cricket-panel label{display:block;margin:7px 0;font-size:12px;opacity:.92}
#cricket-panel select{width:100%;margin-top:3px;padding:8px;border:1px solid #9ab8a4;border-radius:6px;background:#edf5ec;color:#14241b;font:600 13px system-ui}
#cricket-panel .overs-row{max-width:180px;margin:10px auto}
#cricket-panel .innings-result{display:grid;gap:6px;margin:14px 0;padding:12px;border-radius:10px;background:#071b168c;font-size:13px;text-align:left}
#cricket-panel .result-line{font-size:18px;font-weight:850;color:#ffd275}
#cricket-party{position:absolute;inset:0;overflow:hidden;z-index:10;display:grid;place-items:center;pointer-events:none}
#cricket-party .party-title{padding:10px 22px;border-radius:14px;background:#0b2318bb;color:#fff;font-size:clamp(40px,8vw,86px);font-weight:950;letter-spacing:1px;text-align:center;text-shadow:0 5px 18px #000b;animation:cricket-pop 440ms cubic-bezier(.2,1.8,.4,1) both}
#cricket-party .party-icon{position:absolute;bottom:4%;font-size:54px;animation:cricket-pop 440ms cubic-bezier(.2,1.8,.4,1) both}
#cricket-party .party-icon.left{left:8%} #cricket-party .party-icon.right{right:8%}
#cricket-party .confetti{position:absolute;top:-12%;left:var(--x);width:10px;height:16px;border-radius:2px;background:hsl(var(--hue) 94% 60%);animation:cricket-fall var(--duration) cubic-bezier(.1,.5,.5,1) var(--delay) forwards;transform:rotate(var(--rotate))}
@keyframes cricket-fall{to{top:110%;transform:translateX(var(--drift)) rotate(820deg);opacity:.15}}
@keyframes cricket-pop{from{opacity:0;transform:scale(.45) rotate(-9deg)}to{opacity:1;transform:scale(1) rotate(0)}}
@media(max-width:600px){#cricket-score{top:7px;min-width:265px;padding:8px 10px}#cricket-score strong{font-size:20px}#cricket-controls{left:8px;right:8px;bottom:8px;max-width:none;font-size:11px}#cricket-panel .teams{grid-template-columns:1fr}#cricket-panel .card{padding:16px}}
`;

export class MatchHUD {
    constructor() {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        this.root = document.createElement('div');
        this.root.id = 'cricket-ui';
        this.root.innerHTML = `
          <div id="cricket-score" hidden></div><div id="cricket-message"></div>
          <div id="cricket-controls" hidden>
            <div><b>Controls</b> · Space bowl · J drive · K power · F four · G six · R call run · V overview · C umpire view · Esc pause</div>
            <div class="settings">
              <label>Line <select id="cricket-line"><option value="center">Middle</option><option value="left">Off</option><option value="right">Leg</option><option value="wide-off">Wide off</option><option value="wide-leg">Wide leg</option></select></label>
              <label>Length <select id="cricket-length"><option value="yorker">Yorker</option><option value="full">Full</option><option value="good" selected>Good</option><option value="short">Short</option></select></label>
              <label>Pitch spot <input id="cricket-pitch-spot" type="range" min="2" max="16" step="1" value="8"><span id="cricket-pitch-readout">8 m before striker</span></label>
              <label>Pace <select id="cricket-pace"><option value="25">90</option><option value="29">104</option><option value="33">119</option><option value="38">137</option><option value="42" selected>151</option><option value="45">162</option></select> km/h</label>
              <label><input id="cricket-no-ball" type="checkbox"> No-ball</label>
              <button id="cricket-deliver">Bowl · Space</button>
              <button id="cricket-four">Go for 4 · F</button>
              <button id="cricket-six">Go for 6 · G</button>
              <button id="cricket-run">Call run · R</button>
              <label>Vol <input id="cricket-volume" type="range" min="0" max="1" step="0.05" value="0.65"></label>
              <label><input id="cricket-muted" type="checkbox"> Mute</label>
            </div>
          </div>
          <div id="cricket-ball-tracker" hidden>Ball tracker · ready</div>
          <div id="cricket-panel"><div class="card" id="cricket-card"></div></div>`;
        document.body.appendChild(this.root);
        this.panel = this.root.querySelector('#cricket-panel');
        this.card = this.root.querySelector('#cricket-card');
        this.score = this.root.querySelector('#cricket-score');
        this.controls = this.root.querySelector('#cricket-controls');
        this.message = this.root.querySelector('#cricket-message');
        this.ballTracker = this.root.querySelector('#cricket-ball-tracker');
        this.line = this.root.querySelector('#cricket-line');
        this.length = this.root.querySelector('#cricket-length');
        this.pace = this.root.querySelector('#cricket-pace');
        this.pitchSpot = this.root.querySelector('#cricket-pitch-spot');
        this.pitchReadout = this.root.querySelector('#cricket-pitch-readout');
        const presetDistance = { yorker: 2, full: 4, good: 8, short: 14 };
        this.length.onchange = () => { this.pitchSpot.value = String(presetDistance[this.length.value]); this.updatePitchReadout(); };
        this.pitchSpot.oninput = () => {
            const distance = Number(this.pitchSpot.value);
            const presets = Object.entries(presetDistance).sort((a,b) => Math.abs(a[1]-distance) - Math.abs(b[1]-distance));
            this.length.value = presets[0][0];
            this.updatePitchReadout();
        };
        this.updatePitchReadout();
        this.volume = this.root.querySelector('#cricket-volume');
        this.muted = this.root.querySelector('#cricket-muted');
    }

    showMenu(onStart) {
        this.score.hidden = true;
        this.controls.hidden = true;
        this.panel.hidden = false;
        const teamAOptions = teamOptions('India');
        const teamBOptions = teamOptions('Australia');
        const rosterFields = (prefix, teamName) => {
            const team = getTeam(teamName);
            const option = (name) => `<option value="${name}">${name}</option>`;
            return `<label>Opening batter 1<select id="${prefix}-opener1">${team.players.map(option).join('')}</select></label>
              <label>Opening batter 2<select id="${prefix}-opener2">${team.players.map(option).join('')}</select></label>
              <label>Opening bowler<select id="${prefix}-bowler">${team.players.map(option).join('')}</select></label>`;
        };
        this.card.innerHTML = `<h1>New Chandigarh Cricket</h1>
          <p>Pick two teams and their opening players. This featured arcade roster includes international and IPL names; it is not a current official squad list.</p>
          <div class="teams">
            <section class="team-card"><h2>Team A</h2><label>Team<select id="team-a">${teamAOptions}</select></label><div id="team-a-players"></div></section>
            <section class="team-card"><h2>Team B</h2><label>Team<select id="team-b">${teamBOptions}</select></label><div id="team-b-players"></div></section>
          </div>
          <label class="overs-row">Overs per innings<select id="overs"><option>1</option><option selected>2</option><option>5</option></select></label>
          <p><button class="primary" id="start-match">Start Match</button> <button id="start-practice">Practice</button></p>
          <p>Space bowl · J drive · K power shot · A/D aim · V overview</p>`;
        const teamA = this.card.querySelector('#team-a');
        const teamB = this.card.querySelector('#team-b');
        const fillRoster = (prefix, name) => {
            this.card.querySelector(`#${prefix}-players`).innerHTML = rosterFields(prefix, name);
            const opener1 = this.card.querySelector(`#${prefix}-opener1`);
            const opener2 = this.card.querySelector(`#${prefix}-opener2`);
            opener2.selectedIndex = 1;
            const bowler = this.card.querySelector(`#${prefix}-bowler`);
            bowler.selectedIndex = 5;
            opener1.onchange = () => { if (opener1.value === opener2.value) opener2.selectedIndex = (opener1.selectedIndex + 1) % opener2.options.length; };
            opener2.onchange = () => { if (opener1.value === opener2.value) opener2.selectedIndex = (opener2.selectedIndex + 1) % opener2.options.length; };
        };
        fillRoster('team-a', teamA.value);
        fillRoster('team-b', teamB.value);
        teamA.onchange = () => {
            if (teamA.value === teamB.value) teamB.value = GAME_TEAMS.find((team) => team.name !== teamA.value).name;
            fillRoster('team-a', teamA.value);
            fillRoster('team-b', teamB.value);
        };
        teamB.onchange = () => {
            if (teamB.value === teamA.value) teamA.value = GAME_TEAMS.find((team) => team.name !== teamB.value).name;
            fillRoster('team-a', teamA.value);
            fillRoster('team-b', teamB.value);
        };
        const getSelection = () => {
            const nameA = teamA.value;
            const nameB = teamB.value;
            const lineup = (prefix) => ({
                openers: [this.card.querySelector(`#${prefix}-opener1`).value, this.card.querySelector(`#${prefix}-opener2`).value],
                bowler: this.card.querySelector(`#${prefix}-bowler`).value
            });
            return { teamA: nameA, teamB: nameB, lineups: { [nameA]: lineup('team-a'), [nameB]: lineup('team-b') } };
        };
        this.card.querySelector('#start-match').onclick = () => onStart('match', Number(this.card.querySelector('#overs').value), getSelection());
        this.card.querySelector('#start-practice').onclick = () => onStart('practice', 50, getSelection());
        this.message.textContent = '';
    }

    showPause(onResume, onRestart) {
        this.panel.hidden = false;
        this.card.innerHTML = `<h1>Paused</h1><p>Match progress is saved in this session.</p><button class="primary" id="resume">Resume</button><button id="restart">Restart</button>`;
        this.card.querySelector('#resume').onclick = onResume;
        this.card.querySelector('#restart').onclick = onRestart;
    }

    showInningsBreak(scoreLine, onContinue) {
        this.panel.hidden = false;
        this.card.innerHTML = `<h1>Innings break</h1><p>${scoreLine}</p><p>The fielding team bats now. Your selected bowler is ready for the second innings.</p><p id="innings-countdown">Bowling starts in 4 seconds</p><button class="primary" id="continue">Bowl second innings now · Space</button>`;
        this.card.querySelector('#continue').onclick = onContinue;
    }

    setInningsCountdown(seconds) {
        const countdown = this.root.querySelector('#innings-countdown');
        if (countdown) countdown.textContent = seconds > 0 ? `Bowling starts in ${seconds} second${seconds === 1 ? '' : 's'}` : 'Starting second innings…';
    }

    showResult(match, onRestart) {
        this.panel.hidden = false;
        const tied = match.result === 'Match tied';
        const winner = tied ? '' : (match.result.startsWith(match.battingTeam) ? match.battingTeam : match.bowlingTeam);
        const first = match.firstInnings;
        const second = match.innings;
        const firstTeam = match.teams[0];
        const secondTeam = match.teams[1];
        const scoreLine = (team, innings) => `${team}: ${innings.runs}/${innings.wickets} (${oversText(innings.legalBalls)} overs)`;
        this.card.innerHTML = `<h1>${tied ? 'Match tied!' : `${winner} WON!`}</h1><p class="result-line">${match.result}</p><div class="innings-result"><div>${scoreLine(firstTeam, first)}</div><div>${scoreLine(secondTeam, second)}</div></div><button class="primary" id="again">Play again</button>`;
        this.card.querySelector('#again').onclick = onRestart;
        this.celebrate(tied ? 'MATCH TIED!' : `🏆 ${winner.toUpperCase()} WON! 🏆`, 5000);
    }

    showPlaying() {
        this.panel.hidden = true;
        this.score.hidden = false;
        this.controls.hidden = false;
    }

    deliveryOptions(strikerEnd = -1) {
        return { line: this.line.value, length: this.length.value, speed: Number(this.pace.value), pitchDistance: Number(this.pitchSpot.value), noBall: this.root.querySelector('#cricket-no-ball').checked, strikerEnd };
    }

    updatePitchReadout() { this.pitchReadout.textContent = `${this.pitchSpot.value} m before striker`; }

    bindDeliver(handler) { this.root.querySelector('#cricket-deliver').onclick = handler; }

    bindShots(handler) {
        this.root.querySelector('#cricket-four').onclick = () => handler('four');
        this.root.querySelector('#cricket-six').onclick = () => handler('six');
    }

    bindRun(handler) { this.root.querySelector('#cricket-run').onclick = handler; }

    updateBallTracker(position, velocity, state = 'in play') {
        if (!position || !velocity) { this.ballTracker.hidden = true; return; }
        this.ballTracker.hidden = false;
        const angle = (Math.atan2(position[0], Math.abs(position[2]) || 1) * 180 / Math.PI);
        const zone = Math.abs(angle) < 12 ? 'straight' : angle > 0 ? 'deep cover' : 'deep leg side';
        const speed = Math.hypot(velocity[0], velocity[2]);
        this.ballTracker.textContent = `BALL → ${zone} · ${state} · ${speed.toFixed(0)} m/s`;
    }

    celebrateBoundary(runs) {
        this.celebrate(runs === 6 ? '🎉 SIX! 🎉' : '🎊 FOUR! 🎊', 2500);
    }

    celebrate(title, duration) {
        this.root.querySelector('#cricket-party')?.remove();
        const party = document.createElement('div');
        party.id = 'cricket-party';
        const heading = document.createElement('div');
        heading.className = 'party-title';
        heading.textContent = title;
        party.appendChild(heading);
        const left = document.createElement('div');
        left.className = 'party-icon left';
        left.textContent = '🎉';
        const right = document.createElement('div');
        right.className = 'party-icon right';
        right.textContent = '🎊';
        party.append(left, right);
        const count = duration > 3000 ? 90 : 55;
        for (let i = 0; i < count; i++) {
            const piece = document.createElement('span');
            piece.className = 'confetti';
            piece.style.setProperty('--x', `${Math.random() * 100}%`);
            piece.style.setProperty('--hue', `${Math.floor(Math.random() * 360)}`);
            piece.style.setProperty('--duration', `${1400 + Math.random() * 1700}ms`);
            piece.style.setProperty('--delay', `${Math.random() * 300}ms`);
            piece.style.setProperty('--drift', `${(Math.random() - 0.5) * 240}px`);
            piece.style.setProperty('--rotate', `${Math.random() * 360}deg`);
            party.appendChild(piece);
        }
        this.root.appendChild(party);
        window.setTimeout(() => party.remove(), duration);
    }

    bindAudio(handler) {
        this.volume.oninput = () => handler(Number(this.volume.value), this.muted.checked);
        this.muted.onchange = () => handler(Number(this.volume.value), this.muted.checked);
    }

    update(match, message = '') {
        if (!match) return;
        const inn = match.innings;
        const target = inn.target === null ? '' : ` · Target ${inn.target} · Need ${Math.max(0, inn.target - inn.runs)}`;
        const currentOver = Math.floor(Math.max(0, inn.legalBalls - 1) / 6);
        const balls = inn.history.filter((ball) => ball.overIndex === currentOver);
        const ballText = balls.map((ball) => ball.wicket ? 'W' : ball.extraType === 'wide' ? 'Wd' : ball.extraType === 'no-ball' ? 'Nb' : String(ball.runs)).join(' · ');
        const batterLine = (batter) => `${batter.name} ${batter.runs} (${batter.balls}) · 4s ${batter.fours} · 6s ${batter.sixes}`;
        this.score.innerHTML = `<div>${match.battingTeam} batting · ${match.bowlingTeam} fielding</div><strong>${inn.runs}/${inn.wickets}</strong><span>${oversText(inn.legalBalls)} overs${target}</span><div class="sub">${batterLine(inn.striker)} · ${batterLine(inn.nonStriker)}</div><div class="sub">Bowler: ${inn.bowler.name} ${inn.bowler.wickets}/${inn.bowler.runs} (${oversText(inn.bowler.legalBalls)}) · innings ${match.inningsNumber}</div><div class="sub">Current over: ${ballText || '—'}</div>`;
        this.message.textContent = message;
    }

    setMessage(message) { this.message.textContent = message; }
}

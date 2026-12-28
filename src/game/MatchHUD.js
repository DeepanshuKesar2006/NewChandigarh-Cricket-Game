import { oversText } from './CricketRules.js';

const css = `
#cricket-ui{position:fixed;inset:0;z-index:5;color:#f5f6ed;font:600 14px/1.35 system-ui,-apple-system,sans-serif;pointer-events:none;text-shadow:0 1px 3px #111}
#cricket-score{position:absolute;top:14px;left:50%;transform:translateX(-50%);min-width:340px;padding:11px 18px;border:1px solid #ffffff40;border-radius:10px;background:#07130ed9;text-align:center;box-shadow:0 5px 24px #0005}
#cricket-score strong{font-size:24px;margin:0 9px;color:#fff} #cricket-score .sub{opacity:.83;font-size:12px;margin-top:3px}
#cricket-controls{position:absolute;left:16px;bottom:14px;padding:9px 12px;border-radius:8px;background:#07130ec9;font-size:12px;max-width:420px;pointer-events:auto}
#cricket-controls select,#cricket-controls button,#cricket-panel button{font:inherit;color:#f9fbf8;background:#203d31;border:1px solid #7ca58c;border-radius:6px;padding:7px 10px;cursor:pointer;text-shadow:none;margin:2px}
#cricket-controls select{padding:6px 7px} #cricket-controls .settings{margin-top:6px;display:flex;align-items:center;gap:4px;flex-wrap:wrap}
#cricket-message{position:absolute;top:22%;left:50%;transform:translateX(-50%);font-size:26px;font-weight:800;text-align:center;white-space:pre-line;color:white;text-shadow:0 2px 8px #000}
#cricket-panel{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;background:#06130d99;pointer-events:auto}
#cricket-panel[hidden]{display:none} #cricket-panel .card{width:min(430px,calc(100vw - 32px));padding:26px;border:1px solid #ffffff55;border-radius:14px;background:#10251feF;box-shadow:0 12px 45px #0008;text-align:center}
#cricket-panel h1{font-size:27px;margin:0 0 8px} #cricket-panel p{font-weight:450;opacity:.9;margin:8px 0 16px}
#cricket-panel .primary{background:#c88220;border-color:#e6b25b;color:#14110a;font-weight:800;padding:10px 16px}
@media(max-width:600px){#cricket-score{top:8px;min-width:265px;padding:8px 10px}#cricket-score strong{font-size:20px}#cricket-controls{left:8px;right:8px;bottom:8px;max-width:none;font-size:11px}}
`;

export class MatchHUD {
    constructor() {
        const style = document.createElement('style');
        style.textContent = css;
        document.head.appendChild(style);
        this.root = document.createElement('div');
        this.root.id = 'cricket-ui';
        this.root.innerHTML = `
          <div id="cricket-score" hidden></div>
          <div id="cricket-message"></div>
          <div id="cricket-controls" hidden>
              <div><b>Controls</b> · Space bowl · J drive · K power shot · A/D aim · Shift run · V overview · Esc pause</div>
            <div class="settings">
              <label>Line <select id="cricket-line"><option value="center">Middle</option><option value="left">Off</option><option value="right">Leg</option><option value="wide-off">Wide off</option><option value="wide-leg">Wide leg</option></select></label>
              <label>Length <select id="cricket-length"><option value="good">Good</option><option value="full">Full</option><option value="short">Short</option></select></label>
              <label>Pace <select id="cricket-pace"><option value="25">90</option><option value="29" selected>104</option><option value="33">119</option></select> km/h</label>
              <label><input id="cricket-no-ball" type="checkbox"> No-ball</label>
              <button id="cricket-deliver">Bowl · Space</button>
              <label>Vol <input id="cricket-volume" type="range" min="0" max="1" step="0.05" value="0.65"></label>
              <label><input id="cricket-muted" type="checkbox"> Mute</label>
            </div>
          </div>
          <div id="cricket-panel"><div class="card" id="cricket-card"></div></div>`;
        document.body.appendChild(this.root);
        this.panel = this.root.querySelector('#cricket-panel');
        this.card = this.root.querySelector('#cricket-card');
        this.score = this.root.querySelector('#cricket-score');
        this.controls = this.root.querySelector('#cricket-controls');
        this.message = this.root.querySelector('#cricket-message');
        this.line = this.root.querySelector('#cricket-line');
        this.length = this.root.querySelector('#cricket-length');
        this.pace = this.root.querySelector('#cricket-pace');
        this.volume = this.root.querySelector('#cricket-volume');
        this.muted = this.root.querySelector('#cricket-muted');
    }

    showMenu(onStart) {
        this.score.hidden = true;
        this.controls.hidden = true;
        this.panel.hidden = false;
        this.card.innerHTML = `<h1>New Chandigarh Cricket</h1><p>Choose a short match or practice. This build uses original placeholder teams and players.</p><label>Overs per innings <select id="overs"><option>1</option><option selected>2</option><option>5</option></select></label><p><button class="primary" id="start-match">Start Match</button> <button id="start-practice">Practice</button></p><p>WASD move · click to look · Space bowl · J/K bat</p>`;
        this.card.querySelector('#start-match').onclick = () => onStart('match', Number(this.card.querySelector('#overs').value));
        this.card.querySelector('#start-practice').onclick = () => onStart('practice', 50);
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
        this.card.innerHTML = `<h1>Innings break</h1><p>${scoreLine}</p><button class="primary" id="continue">Start second innings</button>`;
        this.card.querySelector('#continue').onclick = onContinue;
    }

    showResult(result, onRestart) {
        this.panel.hidden = false;
        this.card.innerHTML = `<h1>Match complete</h1><p>${result}</p><button class="primary" id="again">Play again</button>`;
        this.card.querySelector('#again').onclick = onRestart;
    }

    showPlaying() {
        this.panel.hidden = true;
        this.score.hidden = false;
        this.controls.hidden = false;
    }

    deliveryOptions() {
        return { line: this.line.value, length: this.length.value, speed: Number(this.pace.value), noBall: this.root.querySelector('#cricket-no-ball').checked };
    }

    bindDeliver(handler) {
        this.root.querySelector('#cricket-deliver').onclick = handler;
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
        this.score.innerHTML = `<div>${match.battingTeam} batting · ${match.bowlingTeam} fielding</div><strong>${inn.runs}/${inn.wickets}</strong><span>${oversText(inn.legalBalls)} overs${target}</span><div class="sub">${batterLine(inn.striker)} · ${batterLine(inn.nonStriker)}</div><div class="sub">${inn.bowler.name} ${inn.bowler.wickets}/${inn.bowler.runs} (${oversText(inn.bowler.legalBalls)}) · innings ${match.inningsNumber}</div><div class="sub">Current over: ${ballText || '—'}</div>`;
        this.message.textContent = message;
    }

    setMessage(message) {
        this.message.textContent = message;
    }
}

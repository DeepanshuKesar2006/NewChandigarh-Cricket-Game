import * as pc from 'playcanvas';
import { BallSimulation } from './BallSimulation.js';
import { createCricketActor, createMaterial, addPrimitive } from './ActorFactory.js';
import { FieldingAI } from './FieldingAI.js';
import { MatchHUD } from './MatchHUD.js';
import { AudioManager } from './AudioManager.js';
import { createMatch, recordMatchDelivery, startSecondInnings } from './CricketRules.js';
import { MATCH_DEFAULTS } from './gameConfig.js';

const FIELD_POSITIONS = [
    ['Slip 1', -8, -20], ['Slip 2', 8, -20], ['Point', 37, -8], ['Cover', 55, -35],
    ['Mid off', -25, 25], ['Mid on', 25, 25], ['Square leg', -34, -2], ['Fine leg', -60, -38]
];

export class GameRuntime {
    constructor(app) {
        this.app = app;
        this.phase = 'menu';
        this.mode = 'match';
        this.deliveryNumber = 0;
        this.messageTimer = 0;
        this.swingRemaining = 0;
        this.swingDirection = 0;
        this.swingPower = false;
        this.audio = new AudioManager();
        this.hud = new MatchHUD();
        this.actorRoot = new pc.Entity('CricketActors');
        app.root.addChild(this.actorRoot);
        this.makeActors();
        this.makeViewBat();
        this.ball = new BallSimulation(app, this.actorRoot);
        this.fielding = new FieldingAI(this.fielders);
        this.makeWickets();
        this.setFirstPerson(true);
        this.hud.showMenu((mode, overs) => this.startGame(mode, overs));
        this.hud.bindDeliver(() => this.deliver());
        this.hud.bindAudio((volume, muted) => {
            this.audio.setMaster(volume);
            this.audio.setMuted(muted);
        });
        this.canvas = app.graphicsDevice.canvas;
        this.canvas.addEventListener('pointerdown', this.onCanvasPointerDown);
        app.on('update', this.update, this);
        this.onDestroy = () => {
            app.off('update', this.update, this);
            this.canvas.removeEventListener('pointerdown', this.onCanvasPointerDown);
            this.hud.root.remove();
        };
        app.once('destroy', this.onDestroy);
        window.cricketGameRunning = false;
        window.cricketGame = this;
    }

    makeActors() {
        this.batter = createCricketActor(this.actorRoot, 'Batter - A Batter', [0.75, 0, -7.2], [0.08, 0.28, 0.68], [0.82,0.84,0.82], 'batter');
        this.batter.setEulerAngles(0, 180, 0);
        this.bowler = createCricketActor(this.actorRoot, 'Bowler - R Bowler', [0, 0, 39], [0.72, 0.10, 0.08], [0.82,0.84,0.82], 'bowler');
        this.keeper = createCricketActor(this.actorRoot, 'Wicketkeeper', [0, 0, -16], [0.04,0.24,0.12], [0.82,0.84,0.82], 'keeper');
        this.keeper.setEulerAngles(0, 180, 0);
        this.fielders = FIELD_POSITIONS.map(([name, x, z], index) => ({
            name,
            home: [x, 0, z],
            runSpeed: index < 2 ? 7.4 : 8.5,
            entity: createCricketActor(this.actorRoot, `Fielder - ${name}`, [x,0,z], index % 2 ? [0.72,0.10,0.08] : [0.62,0.07,0.06], [0.82,0.84,0.82], 'fielder')
        }));
    }

    makeViewBat() {
        const camera = this.app.root.findByName('PlayerCamera');
        if (!camera) return;
        const bat = new pc.Entity('First person cricket bat');
        bat.setLocalPosition(0.42, -0.43, -0.72);
        camera.addChild(bat);
        const blade = createMaterial('First person willow bat', [0.70, 0.53, 0.28]);
        const grip = createMaterial('First person bat grip', [0.10, 0.14, 0.19]);
        addPrimitive(bat, 'Bat blade', 'box', [0, -0.24, 0], [0.25, 0.78, 0.075], blade);
        addPrimitive(bat, 'Bat handle', 'cylinder', [0, 0.28, 0], [0.075, 0.42, 0.075], grip);
        this.viewBat = bat;
    }

    setFirstPerson(active) {
        if (this.batter) this.batter.enabled = !active;
        if (this.viewBat) this.viewBat.enabled = active;
    }

    makeWickets() {
        this.wickets = [];
        const wood = createMaterial('Match wicket', [0.88, 0.72, 0.43]);
        for (const z of [-10, 10]) {
            const set = new pc.Entity(`Match wicket at ${z}`);
            set.setPosition(0, 0, z);
            this.actorRoot.addChild(set);
            for (const x of [-0.2, 0, 0.2]) addPrimitive(set, 'Match stump', 'cylinder', [x,0.84,0], [0.07,1.05,0.07], wood);
            addPrimitive(set, 'Match bail', 'box', [-0.1,1.39,0], [0.24,0.07,0.08], wood);
            addPrimitive(set, 'Match bail', 'box', [0.1,1.39,0], [0.24,0.07,0.08], wood);
            this.wickets.push(set);
        }
    }

    startGame(mode, overs) {
        this.audio.unlock();
        this.audio.play('menu');
        this.mode = mode;
        this.match = createMatch({ teamA: MATCH_DEFAULTS.teamA, teamB: MATCH_DEFAULTS.teamB, overs, maxWickets: MATCH_DEFAULTS.wickets });
        this.deliveryNumber = 0;
        this.phase = 'ready';
        window.cricketGameRunning = true;
        this.resetPlayers();
        this.ball.reset();
        this.hud.showPlaying();
        this.hud.update(this.match, 'Set your line and length, then bowl.');
    }

    resetPlayers() {
        for (const fielder of this.fielders) fielder.entity.setPosition(fielder.home[0], fielder.home[1], fielder.home[2]);
        this.fielding.reset();
        this.wickets.forEach((wicket) => wicket.setEulerAngles(0, 0, 0));
    }

    onCanvasPointerDown = () => {
        if (this.phase === 'playing' || this.phase === 'ready') this.canvas.focus();
    };

    deliver() {
        if (this.phase !== 'ready' || !this.match) return;
        this.phase = 'playing';
        this.deliveryNumber += 1;
        this.deliveryElapsed = 0;
        this.swingRemaining = 0;
        this.fielding.reset();
        this.ball.deliver(this.hud.deliveryOptions());
        this.lastBounceCount = 0;
        this.currentIsNoBall = this.hud.deliveryOptions().noBall;
        this.bowler.setEulerAngles(-6, 0, 0);
        this.hud.setMessage('Bowled');
        this.audio.play('bowl');
    }

    swing(power) {
        if (this.phase !== 'playing' || this.ball.state !== 'delivered') return;
        const keyboard = this.app.keyboard;
        this.swingDirection = keyboard.isPressed(pc.KEY_A) ? -1 : keyboard.isPressed(pc.KEY_D) ? 1 : 0;
        this.swingPower = power;
        this.swingRemaining = power ? 0.42 : 0.32;
        const visibleBat = this.viewBat && this.viewBat.enabled ? this.viewBat : this.batter.bat;
        if (visibleBat) visibleBat.setLocalEulerAngles(power ? -12 : 8, 0, this.swingDirection * 24 + (power ? 82 : 58));
        this.audio.play(power ? 'power' : 'bat');
        this.hud.setMessage(power ? 'Power shot!' : 'Drive!');
    }

    checkBatContact() {
        if (this.phase !== 'playing' || this.ball.state !== 'delivered' || this.swingRemaining <= 0) return false;
        const p = this.ball.position;
        const distance = Math.hypot(p[0] - this.swingDirection * 0.35, p[1] - 1.2, p[2] + 7.6);
        if (distance > 1.25) return false;
        const quality = Math.max(0.65, 1.15 - distance * 0.28);
        const hit = this.ball.strike(this.swingDirection, this.swingPower);
        if (hit) {
            this.ball.velocity[1] *= quality;
            this.ball.velocity[2] *= quality;
            this.fielding.start(this.ball);
            this.hud.setMessage(quality > 0.88 ? 'Sweetly timed!' : 'Contact!');
        }
        return hit;
    }

    update(dt) {
        if (this.phase === 'menu' || this.phase === 'paused' || this.phase === 'innings-break' || this.phase === 'complete') return;
        const keyboard = this.app.keyboard;
        if (keyboard && this.phase !== 'result') {
            const activeElement = document.activeElement;
            if (activeElement && /^(INPUT|SELECT|TEXTAREA)$/.test(activeElement.tagName)) return;
            if (keyboard.wasPressed(pc.KEY_ESCAPE)) {
                this.pause();
                return;
            }
            if (this.phase === 'ready' && keyboard.wasPressed(pc.KEY_SPACE)) this.deliver();
            else if (this.phase === 'playing' && keyboard.wasPressed(pc.KEY_J)) this.swing(false);
            else if (this.phase === 'playing' && keyboard.wasPressed(pc.KEY_K)) this.swing(true);
        }

        if (this.phase === 'result') {
            this.messageTimer -= dt;
            if (this.messageTimer <= 0) this.afterResult();
            return;
        }
        if (this.phase !== 'playing') return;

        this.deliveryElapsed += dt;
        this.swingRemaining = Math.max(0, this.swingRemaining - dt);
        const event = this.ball.update(dt);
        if (this.ball.bounces !== this.lastBounceCount) {
            this.lastBounceCount = this.ball.bounces;
            this.audio.play('bounce', 0.75);
        }
        if (this.checkBatContact()) return;
        if (event) {
            if (event.type === 'bowled') {
                this.audio.play('wicket');
                this.wickets.forEach((wicket, index) => wicket.setEulerAngles(0, index ? -30 : 28, index ? 32 : -28));
                this.resolve({ wicket: true, label: 'Bowled!' });
            } else if (event.type === 'boundary') {
                this.audio.play('boundary');
                this.resolve({ runs: event.runs, label: event.runs === 6 ? 'SIX!' : 'FOUR!' });
            } else if (event.type === 'missed') {
                this.resolve({ runs: 0, label: 'Dot ball · missed' });
            } else if (event.type === 'wide') {
                this.resolve({ extraType: 'wide', extraRuns: 0, label: 'Wide · 1 extra' });
            } else if (event.type === 'settled') {
                this.resolve({ runs: this.runsFromDistance(), label: `${this.runsFromDistance()} run${this.runsFromDistance() === 1 ? '' : 's'}` });
            }
            return;
        }
        if (this.ball.state === 'struck') {
            const fieldingEvent = this.fielding.update(dt, this.ball);
            if (fieldingEvent) {
                if (fieldingEvent.type === 'caught') this.resolve({ wicket: true, label: `Caught · ${fieldingEvent.fielder}` });
                else {
                    this.audio.play('pickup', 0.75);
                    const runs = this.runsFromDistance();
                    this.resolve({ runs, label: `${fieldingEvent.fielder} fields · ${runs} run${runs === 1 ? '' : 's'}` });
                }
                return;
            }
        }
        if (this.deliveryElapsed > 8) this.resolve({ runs: 0, label: 'Delivery complete · dot ball' });
    }

    runsFromDistance() {
        const hit = this.ball.lastHitPosition || [0,0,0];
        const distance = Math.hypot(this.ball.position[0] - hit[0], this.ball.position[2] - hit[2]);
        return Math.max(0, Math.min(3, Math.floor(distance / 24)));
    }

    resolve(outcome) {
        if (this.phase !== 'playing') return;
        const finalOutcome = this.currentIsNoBall
            ? { ...outcome, wicket: false, extraType: 'no-ball', extraRuns: 0, label: outcome.wicket ? 'No-ball · not out' : `${outcome.label || 'Delivery'} · no-ball +1` }
            : outcome;
        const result = recordMatchDelivery(this.match, { ...finalOutcome, deliveryId: `delivery-${this.deliveryNumber}` });
        if (!result.accepted) return;
        this.match = result.match;
        this.ball.stop();
        this.fielding.reset();
        this.phase = 'result';
        window.cricketGameRunning = false;
        this.messageTimer = 1.8;
        this.hud.update(this.match, finalOutcome.label || 'Delivery complete');
    }

    afterResult() {
        const innings = this.match.innings;
        if (innings.completed) {
            if (this.match.inningsNumber === 1 && this.mode === 'match') {
                this.phase = 'innings-break';
                window.cricketGameRunning = false;
                this.hud.showInningsBreak(`${this.match.battingTeam}: ${innings.runs}/${innings.wickets} · ${this.match.bowlingTeam} need ${innings.runs + 1}`, () => this.continueMatch());
            } else if (this.match.inningsNumber === 1 && this.mode === 'practice') {
                this.match = createMatch({ teamA: MATCH_DEFAULTS.teamA, teamB: MATCH_DEFAULTS.teamB, overs: MATCH_DEFAULTS.practiceOvers, maxWickets: MATCH_DEFAULTS.wickets });
                this.phase = 'ready';
                window.cricketGameRunning = true;
                this.ball.reset();
                this.hud.update(this.match, 'Practice innings reset.');
            } else {
                this.phase = 'complete';
                window.cricketGameRunning = false;
                this.hud.showResult(this.match.result || 'Match complete', () => this.returnToMenu());
            }
            return;
        }
        this.phase = 'ready';
        window.cricketGameRunning = true;
        this.resetPlayers();
        this.ball.reset();
        this.hud.update(this.match, 'Ready · choose line/length and bowl.');
    }

    continueMatch() {
        this.match = startSecondInnings(this.match);
        this.phase = 'ready';
        this.deliveryNumber = 0;
        this.resetPlayers();
        this.ball.reset();
        window.cricketGameRunning = true;
        this.hud.showPlaying();
        this.hud.update(this.match, 'Second innings · bowl to defend the target.');
    }

    pause() {
        if (this.phase !== 'ready' && this.phase !== 'playing' && this.phase !== 'result') return;
        this.previousPhase = this.phase;
        this.phase = 'paused';
        window.cricketGameRunning = false;
        if (pc.Mouse.isPointerLocked()) this.app.mouse.disablePointerLock();
        this.hud.showPause(() => this.resume(), () => this.returnToMenu());
    }

    resume() {
        this.phase = this.previousPhase === 'result' ? 'ready' : this.previousPhase;
        window.cricketGameRunning = true;
        this.hud.showPlaying();
    }

    returnToMenu() {
        this.phase = 'menu';
        this.match = null;
        window.cricketGameRunning = false;
        this.ball.reset();
        this.resetPlayers();
        this.hud.showMenu((mode, overs) => this.startGame(mode, overs));
    }
}

export function attachGameRuntime(app) {
    if (window.cricketGame) return window.cricketGame;
    return new GameRuntime(app);
}

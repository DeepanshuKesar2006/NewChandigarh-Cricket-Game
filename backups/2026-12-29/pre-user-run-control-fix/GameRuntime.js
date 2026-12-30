import * as pc from 'playcanvas';
import { BallSimulation } from './BallSimulation.js';
import { createCricketActor, createMaterial, addPrimitive } from './ActorFactory.js';
import { FieldingAI } from './FieldingAI.js';
import { MatchHUD } from './MatchHUD.js';
import { AudioManager } from './AudioManager.js';
import { createMatch, recordMatchDelivery, startSecondInnings } from './CricketRules.js';
import { MATCH_DEFAULTS } from './gameConfig.js';
import { getTeam } from './teams.js';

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
        this.strikerEnd = -1;
        this.runState = null;
        this.pendingRunOutcome = null;
        this.audio = new AudioManager();
        this.hud = new MatchHUD();
        this.actorRoot = new pc.Entity('CricketActors');
        app.root.addChild(this.actorRoot);
        this.makeActors();
        this.makeViewBat();
        this.ball = new BallSimulation(app, this.actorRoot);
        this.fielding = new FieldingAI(this.fielders);
        this.makeWickets();
        this.setFirstPerson(false);
        this.setStrikerEnd(this.strikerEnd);
        this.hud.showMenu((mode, overs, selection) => this.startGame(mode, overs, selection));
        this.hud.bindDeliver(() => this.deliver());
        this.hud.bindShots((shot) => this.swing(shot));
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
        this.batterActors = [
            createCricketActor(this.actorRoot, 'Batter - A. Batter', [0.75, 0, -7.6], [0.08, 0.28, 0.68], [0.82,0.84,0.82], 'batter'),
            createCricketActor(this.actorRoot, 'Batter - B. Batter', [-0.75, 0, 7.6], [0.08, 0.28, 0.68], [0.82,0.84,0.82], 'batter')
        ];
        this.strikerActor = this.batterActors[0];
        this.nonStrikerActor = this.batterActors[1];
        this.batter = this.strikerActor;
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
        this.firstPerson = active;
        if (this.batterActors) this.batterActors.forEach((actor) => { actor.enabled = !active || actor !== this.strikerActor; });
        if (this.viewBat) this.viewBat.enabled = active;
        const playerCamera = this.app.root.findByName('PlayerCamera');
        const overviewCamera = this.app.root.findByName('OverviewCamera');
        if (playerCamera && playerCamera.camera) playerCamera.camera.enabled = active;
        if (overviewCamera && overviewCamera.camera) overviewCamera.camera.enabled = !active;
    }

    setStrikerEnd(end) {
        this.strikerEnd = end < 0 ? -1 : 1;
        const strikerZ = this.strikerEnd * 7.6;
        const otherZ = -strikerZ;
        if (this.strikerActor) this.strikerActor.setPosition(0.72, 0, strikerZ);
        if (this.nonStrikerActor) this.nonStrikerActor.setPosition(-0.72, 0, otherZ);
        this.batter = this.strikerActor;
        const player = this.app.root.findByName('Player');
        if (player) {
            const yaw = this.strikerEnd < 0 ? 180 : 0;
            player.setPosition(0, 0, strikerZ);
            player.setEulerAngles(0, yaw, 0);
            const controller = player.script && player.script.firstPersonMovement;
            if (controller) { controller.yaw = yaw; controller.pitch = 0; }
        }
        if (this.bowler) {
            this.bowler.setPosition(0, 0, -this.strikerEnd * 39);
            this.bowler.setEulerAngles(0, this.strikerEnd < 0 ? 0 : 180, 0);
        }
        if (this.keeper) {
            this.keeper.setPosition(0, 0, this.strikerEnd * 16);
            this.keeper.setEulerAngles(0, this.strikerEnd < 0 ? 180 : 0, 0);
        }
        if (this.firstPerson !== undefined) this.setFirstPerson(this.firstPerson);
    }

    setActorUniform(actor, color) {
        if (!actor || !color) return;
        for (const child of actor.children) {
            if (!child.render || !['Torso', 'Head', 'Left arm', 'Right arm'].includes(child.name)) continue;
            for (const instance of child.render.meshInstances) {
                instance.material.diffuse = new pc.Color(color[0], color[1], color[2]);
                instance.material.update();
            }
        }
    }

    setInningsPlayers() {
        const inn = this.match.innings;
        this.strikerActor.name = `Batter - ${inn.striker.name}`;
        this.nonStrikerActor.name = `Batter - ${inn.nonStriker.name}`;
        const battingColor = getTeam(this.match.battingTeam).color;
        const bowlingColor = getTeam(this.match.bowlingTeam).color;
        this.setActorUniform(this.strikerActor, battingColor);
        this.setActorUniform(this.nonStrikerActor, battingColor);
        this.setActorUniform(this.bowler, bowlingColor);
        for (const fielder of this.fielders) this.setActorUniform(fielder.entity, bowlingColor);
        this.setStrikerEnd(this.strikerEnd);
    }

    setRunnerPose(actor, progress) {
        if (!actor || !actor.runParts) return;
        const swing = Math.sin(progress * Math.PI * 2) * 46;
        actor.runParts.leftArm.setLocalEulerAngles(swing, 0, -18);
        actor.runParts.rightArm.setLocalEulerAngles(-swing, 0, 18);
        actor.runParts.leftLeg.setLocalEulerAngles(-swing * 0.72, 0, 0);
        actor.runParts.rightLeg.setLocalEulerAngles(swing * 0.72, 0, 0);
    }

    startRunning() {
        this.runState = { elapsed: 0, duration: 1.95, completedRuns: 0, maxRuns: 3, initialStriker: this.strikerActor, initialNonStriker: this.nonStrikerActor };
        this.hud.setMessage('RUNNING!');
    }

    updateRunners(dt) {
        const run = this.runState;
        if (!run || run.completedRuns >= run.maxRuns) return;
        run.elapsed += Math.min(dt, 0.05);
        while (run.elapsed >= run.duration && run.completedRuns < run.maxRuns) {
            run.elapsed -= run.duration;
            run.completedRuns += 1;
            [this.strikerActor, this.nonStrikerActor] = [this.nonStrikerActor, this.strikerActor];
            this.batter = this.strikerActor;
            if (this.firstPerson) this.setFirstPerson(true);
        }
        const progress = run.completedRuns >= run.maxRuns ? 0 : Math.max(0, run.elapsed / run.duration);
        const from = this.strikerEnd * 7.6;
        const to = -from;
        this.strikerActor.setPosition(0.72, Math.sin(progress * Math.PI) * 0.08, from + (to - from) * progress);
        this.nonStrikerActor.setPosition(-0.72, Math.sin(progress * Math.PI) * 0.08, to + (from - to) * progress);
        this.strikerActor.setEulerAngles(0, this.strikerEnd < 0 ? (progress < 0.5 ? 0 : 180) : (progress < 0.5 ? 180 : 0), 0);
        this.nonStrikerActor.setEulerAngles(0, this.strikerEnd < 0 ? (progress < 0.5 ? 180 : 0) : (progress < 0.5 ? 0 : 180), 0);
        this.setRunnerPose(this.strikerActor, progress);
        this.setRunnerPose(this.nonStrikerActor, progress + 0.5);
    }

    setRunnerFormation() {
        const faceBowlerYaw = this.strikerEnd < 0 ? 180 : 0;
        if (this.strikerActor) {
            this.strikerActor.setPosition(0.72, 0, this.strikerEnd * 7.6);
            this.strikerActor.setEulerAngles(0, faceBowlerYaw, 0);
        }
        if (this.nonStrikerActor) {
            this.nonStrikerActor.setPosition(-0.72, 0, -this.strikerEnd * 7.6);
            this.nonStrikerActor.setEulerAngles(0, faceBowlerYaw, 0);
        }
        for (const actor of this.batterActors || []) {
            if (!actor.runParts) continue;
            actor.runParts.leftArm.setLocalEulerAngles(0, 0, -18);
            actor.runParts.rightArm.setLocalEulerAngles(0, 0, 18);
            actor.runParts.leftLeg.setLocalEulerAngles(0, 0, 0);
            actor.runParts.rightLeg.setLocalEulerAngles(0, 0, 0);
        }
    }

    switchEnds() {
        this.strikerEnd *= -1;
        [this.strikerActor, this.nonStrikerActor] = [this.nonStrikerActor, this.strikerActor];
        this.setStrikerEnd(this.strikerEnd);
    }

    makeWickets() {
        this.wickets = [];
        const wood = createMaterial('Match wicket', [0.88, 0.72, 0.43]);
        for (const z of [-10, 10]) {
            const set = new pc.Entity(`Match wicket at ${z}`);
            set.wicketEnd = z < 0 ? -1 : 1;
            set.setPosition(0, 0, z);
            this.actorRoot.addChild(set);
            for (const x of [-0.2, 0, 0.2]) addPrimitive(set, 'Match stump', 'cylinder', [x,0.84,0], [0.07,1.05,0.07], wood);
            addPrimitive(set, 'Match bail', 'box', [-0.1,1.39,0], [0.24,0.07,0.08], wood);
            addPrimitive(set, 'Match bail', 'box', [0.1,1.39,0], [0.24,0.07,0.08], wood);
            this.wickets.push(set);
        }
    }

    startGame(mode, overs, selection = null) {
        this.audio.unlock();
        this.audio.play('menu');
        this.mode = mode;
        const chosen = selection || { teamA: MATCH_DEFAULTS.teamA, teamB: MATCH_DEFAULTS.teamB, lineups: {} };
        this.strikerActor = this.batterActors[0];
        this.nonStrikerActor = this.batterActors[1];
        this.strikerEnd = -1;
        this.match = createMatch({ teamA: chosen.teamA, teamB: chosen.teamB, lineups: chosen.lineups, overs, maxWickets: MATCH_DEFAULTS.wickets });
        this.deliveryNumber = 0;
        this.phase = 'ready';
        window.cricketGameRunning = true;
        this.setInningsPlayers();
        this.setFirstPerson(true);
        this.resetPlayers();
        this.ball.reset();
        this.hud.showPlaying();
        this.hud.update(this.match, 'Set your line and length, then bowl.');
    }

    resetPlayers() {
        for (const fielder of this.fielders) fielder.entity.setPosition(fielder.home[0], fielder.home[1], fielder.home[2]);
        this.fielding.reset();
        this.wickets.forEach((wicket) => wicket.setEulerAngles(0, 0, 0));
        this.runState = null;
        this.pendingRunOutcome = null;
        this.setRunnerFormation();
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
        this.swingBoundaryRuns = 0;
        this.fielding.reset();
        const delivery = this.hud.deliveryOptions(this.strikerEnd);
        this.ball.deliver(delivery);
        this.lastBounceCount = 0;
        this.currentIsNoBall = delivery.noBall;
        this.bowler.setEulerAngles(-6, this.strikerEnd < 0 ? 0 : 180, 0);
        this.hud.setMessage('Bowled');
        this.audio.play('bowl');
    }

    swing(shot = 'drive') {
        if (this.phase !== 'playing' || this.ball.state !== 'delivered') return;
        const keyboard = this.app.keyboard;
        this.swingDirection = keyboard.isPressed(pc.KEY_A) ? -1 : keyboard.isPressed(pc.KEY_D) ? 1 : 0;
        this.swingPower = shot !== 'drive';
        this.swingBoundaryRuns = shot === 'four' ? 4 : shot === 'six' ? 6 : 0;
        this.swingRemaining = this.swingPower ? 0.52 : 0.38;
        const visibleBat = this.viewBat && this.viewBat.enabled ? this.viewBat : this.strikerActor.bat;
        if (visibleBat) visibleBat.setLocalEulerAngles(this.swingPower ? -12 : 8, 0, this.swingDirection * 24 + (this.swingPower ? 82 : 58));
        this.audio.play(this.swingPower ? 'power' : 'bat');
        const message = this.swingBoundaryRuns === 4 ? 'Boundary drive · GO FOR FOUR!' : this.swingBoundaryRuns === 6 ? 'Lofted shot · GO FOR SIX!' : this.swingPower ? 'Power shot!' : 'Drive!';
        this.hud.setMessage(message);
    }

    checkBatContact() {
        if (this.phase !== 'playing' || this.ball.state !== 'delivered' || this.swingRemaining <= 0) return false;
        const p = this.ball.position;
        const distance = Math.hypot(p[0] - this.swingDirection * 0.35, p[1] - 1.2, p[2] - this.strikerEnd * 7.6);
        if (distance > 1.25) return false;
        const quality = Math.max(0.65, 1.15 - distance * 0.28);
        const hit = this.ball.strike(this.swingDirection, this.swingPower, this.swingBoundaryRuns);
        if (hit) {
            if (this.swingBoundaryRuns > 0) {
                this.hud.setMessage(this.swingBoundaryRuns === 4 ? 'FOUR SHOT!' : 'SIX SHOT!');
            } else {
                this.ball.velocity[1] *= quality;
                this.ball.velocity[2] *= quality;
                this.fielding.start(this.ball);
                this.startRunning();
                if (quality > 0.88) this.hud.setMessage('Sweetly timed! · RUN!');
            }
            this.swingBoundaryRuns = 0;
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
            else if (this.phase === 'playing' && keyboard.wasPressed(pc.KEY_J)) this.swing('drive');
            else if (this.phase === 'playing' && keyboard.wasPressed(pc.KEY_K)) this.swing('power');
            else if (this.phase === 'playing' && keyboard.wasPressed(pc.KEY_F)) this.swing('four');
            else if (this.phase === 'playing' && keyboard.wasPressed(pc.KEY_G)) this.swing('six');
        }

        if (this.phase === 'result') {
            this.messageTimer -= dt;
            if (this.messageTimer <= 0) this.afterResult();
            return;
        }
        if (this.phase === 'running') {
            this.updateRunners(dt);
            if (this.pendingRunOutcome && this.runState && this.runState.completedRuns >= this.pendingRunOutcome.runs) {
                const outcome = { ...this.pendingRunOutcome, finishRuns: false, runs: this.runState.completedRuns };
                this.pendingRunOutcome = null;
                this.runState = null;
                this.setRunnerFormation();
                this.finalizeDelivery(outcome);
            }
            return;
        }
        if (this.phase !== 'playing') return;

        this.deliveryElapsed += dt;
        this.swingRemaining = Math.max(0, this.swingRemaining - dt);
        const event = this.ball.update(dt);
        if (this.runState) this.updateRunners(dt);
        if (this.ball.bounces !== this.lastBounceCount) {
            this.lastBounceCount = this.ball.bounces;
            this.audio.play('bounce', 0.75);
        }
        if (this.checkBatContact()) return;
        if (event) {
            if (event.type === 'bowled') {
                this.audio.play('wicket');
                this.wickets.forEach((wicket) => {
                    if (wicket.wicketEnd === this.strikerEnd) wicket.setEulerAngles(0, 28, -28);
                });
                this.resolve({ wicket: true, label: 'Bowled!' });
            } else if (event.type === 'boundary') {
                this.audio.play('boundary');
                this.hud.celebrateBoundary(event.runs);
                this.resolve({ runs: event.runs, label: event.runs === 6 ? 'SIX!' : 'FOUR!' });
            } else if (event.type === 'missed') {
                this.resolve({ runs: 0, label: 'Dot ball · missed' });
            } else if (event.type === 'wide') {
                this.resolve({ extraType: 'wide', extraRuns: 0, label: 'Wide · 1 extra' });
            } else if (event.type === 'settled') {
                const runs = this.runsFromDistance();
                this.resolve({ runs, finishRuns: true, label: `${runs} run${runs === 1 ? '' : 's'}` });
            }
            return;
        }
        if (this.ball.state === 'struck') {
            const fieldingEvent = this.fielding.update(dt, this.ball);
            if (fieldingEvent) {
                if (fieldingEvent.type === 'caught') this.resolve({ wicket: true, runs: this.runState ? this.runState.completedRuns : 0, label: `Caught · ${fieldingEvent.fielder}` });
                else {
                    this.audio.play('pickup', 0.75);
                    const runs = this.runState ? this.runState.completedRuns : 0;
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
        let finalOutcome = this.currentIsNoBall
            ? { ...outcome, wicket: false, extraType: 'no-ball', extraRuns: 0, label: outcome.wicket ? 'No-ball · not out' : `${outcome.label || 'Delivery'} · no-ball +1` }
            : { ...outcome };
        if (this.runState && finalOutcome.runs >= 4 && finalOutcome.runs % 2 === 0) {
            this.strikerActor = this.runState.initialStriker;
            this.nonStrikerActor = this.runState.initialNonStriker;
            this.batter = this.strikerActor;
        }
        if (this.runState && finalOutcome.wicket) finalOutcome.runs = this.runState.completedRuns;
        if (this.runState && !finalOutcome.wicket) {
            if (finalOutcome.finishRuns) {
                const target = Math.max(this.runState.completedRuns, Math.min(3, Math.max(0, finalOutcome.runs || 0)));
                finalOutcome.runs = target;
                if (target > this.runState.completedRuns) {
                    this.pendingRunOutcome = finalOutcome;
                    this.phase = 'running';
                    this.ball.stop();
                    this.fielding.reset();
                    this.hud.setMessage('RUN! · sprint to the crease');
                    return;
                }
            } else if (finalOutcome.runs < 4) {
                finalOutcome.runs = this.runState.completedRuns;
            }
        }
        this.runState = null;
        this.pendingRunOutcome = null;
        this.setRunnerFormation();
        this.finalizeDelivery(finalOutcome);
    }

    finalizeDelivery(finalOutcome) {
        const result = recordMatchDelivery(this.match, { ...finalOutcome, deliveryId: `delivery-${this.deliveryNumber}` });
        if (!result.accepted) return;
        this.match = result.match;
        this.lastOverCompleted = result.overCompleted;
        this.ball.stop();
        this.fielding.reset();
        if (result.overCompleted && !this.match.innings.completed) this.switchEnds();
        this.strikerActor.name = `Batter - ${this.match.innings.striker.name}`;
        this.nonStrikerActor.name = `Batter - ${this.match.innings.nonStriker.name}`;
        this.batter = this.strikerActor;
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
                this.match = createMatch({ teamA: this.match.teams[0], teamB: this.match.teams[1], lineups: this.match.lineups, overs: MATCH_DEFAULTS.practiceOvers, maxWickets: MATCH_DEFAULTS.wickets });
                this.strikerActor = this.batterActors[0];
                this.nonStrikerActor = this.batterActors[1];
                this.strikerEnd = -1;
                this.setInningsPlayers();
                this.phase = 'ready';
                window.cricketGameRunning = true;
                this.resetPlayers();
                this.ball.reset();
                this.hud.update(this.match, 'Practice innings reset.');
            } else {
                this.phase = 'complete';
                window.cricketGameRunning = false;
                this.hud.showResult(this.match, () => this.returnToMenu());
            }
            return;
        }
        this.lastOverCompleted = false;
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
        this.strikerActor = this.batterActors[0];
        this.nonStrikerActor = this.batterActors[1];
        this.strikerEnd = -1;
        this.setInningsPlayers();
        this.resetPlayers();
        this.ball.reset();
        window.cricketGameRunning = true;
        this.hud.showPlaying();
        this.hud.update(this.match, 'Second innings · bowl to defend the target.');
    }

    pause() {
        if (this.phase !== 'ready' && this.phase !== 'playing' && this.phase !== 'running' && this.phase !== 'result') return;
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
        this.setFirstPerson(false);
        this.hud.showMenu((mode, overs, selection) => this.startGame(mode, overs, selection));
    }
}

export function attachGameRuntime(app) {
    if (window.cricketGame) return window.cricketGame;
    return new GameRuntime(app);
}

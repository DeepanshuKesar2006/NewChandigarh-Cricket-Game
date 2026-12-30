import * as pc from 'playcanvas';
import { BallSimulation, pitchTarget } from './BallSimulation.mjs';
import { createCricketActor, createMaterial, addPrimitive } from './ActorFactory.mjs';
import { FieldingAI } from './FieldingAI.mjs';
import { MatchHUD } from './MatchHUD.mjs';
import { AudioManager } from './AudioManager.mjs';
import { createMatch, recordMatchDelivery, startSecondInnings } from './CricketRules.mjs';
import { MATCH_DEFAULTS } from './gameConfig.mjs';
import { getTeam } from './teams.mjs';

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
        this.broadcastActive = false;
        this.umpireViewActive = false;
        this.audio = new AudioManager();
        this.hud = new MatchHUD();
        this.actorRoot = new pc.Entity('CricketActors');
        app.root.addChild(this.actorRoot);
        this.makeActors();
        this.makeViewBat();
        this.ball = new BallSimulation(app, this.actorRoot);
        this.fielding = new FieldingAI(this.fielders);
        this.makeWickets();
        this.makeBroadcastCameras();
        this.setFirstPerson(false);
        this.setStrikerEnd(this.strikerEnd);
        this.hud.showMenu((mode, overs, selection) => this.startGame(mode, overs, selection));
        this.hud.bindDeliver(() => this.deliver());
        this.hud.bindShots((shot) => this.swing(shot));
        this.hud.bindRun(() => this.callRun());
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
        this.umpires = [
            createCricketActor(this.actorRoot, 'Square-leg umpire', [4.2, 0, 0], [0.92, 0.92, 0.88], [0.88, 0.84, 0.72], 'umpire'),
            createCricketActor(this.actorRoot, 'Bowler-end umpire', [1.1, 0, 11.6], [0.92, 0.92, 0.88], [0.88, 0.84, 0.72], 'umpire')
        ];
        this.umpires[1].setEulerAngles(0, 180, 0);
    }

    makeBroadcastCameras() {
        this.runCameraEntity = new pc.Entity('RunCamera');
        this.runCameraEntity.addComponent('camera', { enabled: false, fov: 68, nearClip: 0.1, farClip: 900, clearColor: new pc.Color(0.2, 0.42, 0.63) });
        this.app.root.addChild(this.runCameraEntity);
        this.umpireCameraEntity = new pc.Entity('UmpireCamera');
        this.umpireCameraEntity.addComponent('camera', { enabled: false, fov: 62, nearClip: 0.1, farClip: 900, clearColor: new pc.Color(0.2, 0.42, 0.63) });
        this.app.root.addChild(this.umpireCameraEntity);
        this.positionUmpireCamera();
    }

    positionUmpireCamera() {
        if (!this.umpireCameraEntity) return;
        const end = this.strikerEnd || -1;
        this.umpireCameraEntity.setPosition(5.2, 3.7, end * 14.5);
        this.umpireCameraEntity.lookAt(0, 1.1, 0);
    }

    setBroadcastView() {
        this.broadcastActive = true;
        this.umpireViewActive = false;
        this.firstPerson = false;
        if (this.batterActors) this.batterActors.forEach((actor) => { actor.enabled = true; });
        if (this.viewBat) this.viewBat.enabled = false;
        const playerCamera = this.app.root.findByName('PlayerCamera');
        const overviewCamera = this.app.root.findByName('OverviewCamera');
        if (playerCamera?.camera) playerCamera.camera.enabled = false;
        if (overviewCamera?.camera) overviewCamera.camera.enabled = false;
        const controller = this.app.root.findByName('Player')?.script?.firstPersonMovement;
        if (controller) controller.walking = false;
        if (this.runCameraEntity?.camera) this.runCameraEntity.camera.enabled = true;
        if (this.umpireCameraEntity?.camera) this.umpireCameraEntity.camera.enabled = false;
        this.updateBroadcastCamera();
    }

    updateBroadcastCamera() {
        if (!this.runCameraEntity || !this.broadcastActive) return;
        const p = this.ball.position;
        const fielderPosition = this.fielding.chaser?.entity.getPosition();
        const focusX = fielderPosition ? p[0] * 0.66 + fielderPosition.x * 0.34 : p[0];
        const focusZ = fielderPosition ? p[2] * 0.66 + fielderPosition.z * 0.34 : p[2];
        const focusY = Math.max(1, p[1] * 0.32);
        this.runCameraEntity.setPosition(focusX + 86, 44, focusZ + 14);
        this.runCameraEntity.lookAt(focusX, focusY, focusZ);
    }

    toggleUmpireView() {
        this.umpireViewActive = !this.umpireViewActive;
        this.broadcastActive = false;
        this.firstPerson = false;
        if (this.batterActors) this.batterActors.forEach((actor) => { actor.enabled = true; });
        if (this.viewBat) this.viewBat.enabled = false;
        const playerCamera = this.app.root.findByName('PlayerCamera');
        const overviewCamera = this.app.root.findByName('OverviewCamera');
        if (playerCamera?.camera) playerCamera.camera.enabled = false;
        if (overviewCamera?.camera) overviewCamera.camera.enabled = !this.umpireViewActive;
        if (this.runCameraEntity?.camera) this.runCameraEntity.camera.enabled = false;
        if (this.umpireCameraEntity?.camera) this.umpireCameraEntity.camera.enabled = this.umpireViewActive;
        const controller = this.app.root.findByName('Player')?.script?.firstPersonMovement;
        if (controller) controller.walking = false;
        this.hud.setMessage(this.umpireViewActive ? 'Umpire view · C to return' : 'Stadium view');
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
        this.broadcastActive = false;
        this.umpireViewActive = false;
        if (this.batterActors) this.batterActors.forEach((actor) => { actor.enabled = !active || actor !== this.strikerActor; });
        if (this.viewBat) this.viewBat.enabled = active;
        const playerCamera = this.app.root.findByName('PlayerCamera');
        const overviewCamera = this.app.root.findByName('OverviewCamera');
        if (playerCamera && playerCamera.camera) playerCamera.camera.enabled = active;
        if (overviewCamera && overviewCamera.camera) overviewCamera.camera.enabled = !active;
        if (this.runCameraEntity?.camera) this.runCameraEntity.camera.enabled = false;
        if (this.umpireCameraEntity?.camera) this.umpireCameraEntity.camera.enabled = false;
        const controller = this.app.root.findByName('Player')?.script?.firstPersonMovement;
        if (controller) controller.walking = active;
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
        this.positionUmpireCamera();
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
        this.runState = { elapsed: 0, duration: 1.55, completedRuns: 0, requestedRuns: 0, maxRuns: 3 };
        this.hud.setMessage('Ball in play · call runs with R or the Run button');
    }

    callRun() {
        if (this.phase !== 'playing' || !this.runState || !['struck', 'thrown'].includes(this.ball.state)) return;
        if (this.runState.requestedRuns >= this.runState.maxRuns) {
            this.hud.setMessage('Three runs called · wait for the ball');
            return;
        }
        this.runState.requestedRuns += 1;
        this.hud.setMessage(`RUN ${this.runState.requestedRuns} CALLED · ${this.runState.completedRuns} complete`);
    }

    updateRunners(dt) {
        const run = this.runState;
        if (!run || run.completedRuns >= run.requestedRuns) return;
        run.elapsed += Math.min(dt, 0.05);
        while (run.elapsed >= run.duration && run.completedRuns < run.requestedRuns) {
            run.elapsed -= run.duration;
            run.completedRuns += 1;
            [this.strikerActor, this.nonStrikerActor] = [this.nonStrikerActor, this.strikerActor];
            this.batter = this.strikerActor;
            if (this.firstPerson) this.setFirstPerson(true);
        }
        const progress = run.completedRuns >= run.requestedRuns ? 0 : Math.max(0, run.elapsed / run.duration);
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
        const markerMaterial = createMaterial('Bowler pitch target marker', [1.0, 0.66, 0.08], 0.05, 35);
        markerMaterial.emissive = new pc.Color(0.48, 0.20, 0.015);
        markerMaterial.update();
        this.pitchTargetMarker = new pc.Entity('Bowler selected pitch spot');
        addPrimitive(this.pitchTargetMarker, 'Pitch spot marker', 'cylinder', [0,0,0], [1.0,0.055,1.0], markerMaterial);
        this.actorRoot.addChild(this.pitchTargetMarker);
        this.pitchTargetMarker.enabled = false;
    }

    updatePitchTargetMarker() {
        if (!this.pitchTargetMarker || !this.hud || !this.match) return;
        const options = this.hud.deliveryOptions(this.strikerEnd);
        const lineX = options.line === 'left' ? -0.9 : options.line === 'right' ? 0.9 : options.line === 'wide-off' ? -4.3 : options.line === 'wide-leg' ? 4.3 : 0;
        this.pitchTargetMarker.setPosition(lineX, 0.50, pitchTarget(this.strikerEnd, options.pitchDistance));
        this.pitchTargetMarker.enabled = this.phase === 'ready';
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
        if (this.pitchTargetMarker) this.pitchTargetMarker.enabled = false;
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
            this.setBroadcastView();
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
        if (this.phase === 'innings-break') {
            if (this.app.keyboard?.wasPressed(pc.KEY_SPACE)) { this.continueMatch(); return; }
            this.inningsBreakRemaining = Math.max(0, this.inningsBreakRemaining - dt);
            this.hud.setInningsCountdown(Math.ceil(this.inningsBreakRemaining));
            if (this.inningsBreakRemaining <= 0) this.continueMatch();
            return;
        }
        if (this.phase === 'menu' || this.phase === 'paused' || this.phase === 'complete') return;
        this.updatePitchTargetMarker();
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
            else if (this.phase === 'playing' && keyboard.wasPressed(pc.KEY_R)) this.callRun();
            else if ((this.phase === 'playing' || this.phase === 'ready') && keyboard.wasPressed(pc.KEY_C)) this.toggleUmpireView();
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
        if (this.runState) this.updateRunners(dt);
        this.updateBroadcastCamera();
        if (this.ball.state === 'struck' || this.ball.state === 'thrown') this.hud.updateBallTracker(this.ball.position, this.ball.velocity, this.ball.state === 'thrown' ? 'fielder throw' : 'in flight');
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
                if (!this.fielding.active) {
                    const runs = this.runState ? this.runState.completedRuns : 0;
                    this.resolve({ runs, label: `${runs} run${runs === 1 ? '' : 's'} · ball held` });
                }
            } else if (event.type === 'throw-complete') {
                const runs = this.runState ? this.runState.completedRuns : 0;
                const runout = this.runState && this.runState.completedRuns < this.runState.requestedRuns;
                const targetZ = this.strikerEnd * 10;
                const nearestRunner = this.batterActors.slice().sort((a, b) => Math.abs(a.getPosition().z - targetZ) - Math.abs(b.getPosition().z - targetZ))[0];
                const dismissedPlayerName = nearestRunner?.name.replace(/^Batter - /, '');
                this.resolve(runout
                    ? { wicket: true, dismissalType: 'run-out', runs, dismissedPlayerName, label: `RUN OUT! · ${fieldingEventName(this.fielding.chaser)} hits the stumps` }
                    : { runs, label: `Fielder's throw · ${runs} run${runs === 1 ? '' : 's'}` });
            }
            if (event.type !== 'settled' || !this.fielding.active) return;
        }
        if (this.ball.state === 'struck') {
            const fieldingEvent = this.fielding.update(dt, this.ball);
            if (fieldingEvent) {
                if (fieldingEvent.type === 'caught') this.resolve({ wicket: true, runs: this.runState ? this.runState.completedRuns : 0, label: `Caught · ${fieldingEvent.fielder}` });
                else {
                    this.audio.play('pickup', 0.75);
                    const actor = fieldingEvent.fielderEntity;
                    if (actor?.runParts?.rightArm) actor.runParts.rightArm.setLocalEulerAngles(-76, 0, 28);
                    const targetZ = this.strikerEnd * 10;
                    this.ball.throwTo([0, 1.45, targetZ]);
                    this.hud.setMessage(`${fieldingEvent.fielder} picks up · throw to the wicket!`);
                }
                return;
            }
        }
        if (this.deliveryElapsed > 8) this.resolve({ runs: 0, label: 'Delivery complete · dot ball' });
    }

    resolve(outcome) {
        if (this.phase !== 'playing') return;
        let finalOutcome = this.currentIsNoBall
            ? { ...outcome, wicket: Boolean(outcome.wicket && outcome.dismissalType === 'run-out'), extraType: 'no-ball', extraRuns: 0, label: outcome.wicket && outcome.dismissalType !== 'run-out' ? 'No-ball · not out' : `${outcome.label || 'Delivery'} · no-ball +1` }
            : { ...outcome };
        if (this.runState && finalOutcome.wicket) finalOutcome.runs = this.runState.completedRuns;
        if (this.runState && !finalOutcome.wicket) {
            finalOutcome.runs = this.runState.completedRuns;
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
        this.hud.updateBallTracker(null, null);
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
                this.inningsBreakRemaining = 4;
                window.cricketGameRunning = false;
                this.hud.showInningsBreak(`${this.match.battingTeam}: ${innings.runs}/${innings.wickets} · ${this.match.bowlingTeam} need ${innings.runs + 1}`, () => this.continueMatch());
            } else if (this.match.inningsNumber === 1 && this.mode === 'practice') {
                this.match = createMatch({ teamA: this.match.teams[0], teamB: this.match.teams[1], lineups: this.match.lineups, overs: MATCH_DEFAULTS.practiceOvers, maxWickets: MATCH_DEFAULTS.wickets });
                this.strikerActor = this.batterActors[0];
                this.nonStrikerActor = this.batterActors[1];
                this.strikerEnd = -1;
                this.setInningsPlayers();
                this.phase = 'ready';
                this.setFirstPerson(true);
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
        this.setFirstPerson(true);
        window.cricketGameRunning = true;
        this.resetPlayers();
        this.ball.reset();
        this.hud.update(this.match, 'Ready · choose line/length and bowl.');
    }

    continueMatch() {
        if (this.phase !== 'innings-break') return;
        this.match = startSecondInnings(this.match);
        this.phase = 'ready';
        this.deliveryNumber = 0;
        this.strikerActor = this.batterActors[0];
        this.nonStrikerActor = this.batterActors[1];
        this.strikerEnd = -1;
        this.setInningsPlayers();
        this.setFirstPerson(true);
        this.resetPlayers();
        this.ball.reset();
        window.cricketGameRunning = true;
        this.hud.showPlaying();
        this.hud.update(this.match, 'Second innings · your team is bowling. Set pace, line and pitch spot, then press Space.');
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

function fieldingEventName(chaser) { return chaser?.name || 'Fielder'; }

export function attachGameRuntime(app) {
    if (window.cricketGame) return window.cricketGame;
    return new GameRuntime(app);
}

import * as pc from 'playcanvas';
import { addPrimitive, createMaterial } from './ActorFactory.mjs';
import { BALL_PHYSICS } from './gameConfig.mjs';

export function deliveryPath(strikerEnd, speed) {
    const end = strikerEnd < 0 ? -1 : 1;
    return { strikerEnd: end, startZ: -end * 42, velocityZ: end * speed, wicketZ: end * 10, missZ: end * 16 };
}

export function pitchTarget(strikerEnd, distanceBeforeWicket = 8) {
    const end = strikerEnd < 0 ? -1 : 1;
    const distance = Math.max(2, Math.min(16, Number(distanceBeforeWicket) || 8));
    return end * (10 - distance);
}

export function deliveryVelocity(strikerEnd, speed, distanceBeforeWicket = 8, targetX = 0, startHeight = 2.2) {
    const path = deliveryPath(strikerEnd, speed);
    const targetZ = pitchTarget(strikerEnd, distanceBeforeWicket);
    const horizontalDistance = Math.abs(path.startZ - targetZ);
    const flightTime = horizontalDistance / Math.max(1, speed);
    const verticalVelocity = (BALL_PHYSICS.groundHeight - startHeight + 0.5 * BALL_PHYSICS.gravity * flightTime * flightTime) / flightTime;
    return { velocity: [targetX / flightTime, verticalVelocity, path.velocityZ], targetZ, flightTime };
}

export function shotVelocity(strikerEnd, direction, power, boundaryRuns = 0) {
    const end = strikerEnd < 0 ? -1 : 1;
    if (boundaryRuns === 4) return [direction * 8, 5, -end * 52];
    if (boundaryRuns === 6) return [direction * 9, 24, -end * 52];
    return [direction * (power ? 9 : 5), power ? 10 : 5.2, -end * (power ? 22 : 17)];
}

export function simulateBallStep(position, velocity, dt, physics = BALL_PHYSICS, hasBounced = false, bounces = 0) {
    const step = Math.min(dt, 0.05);
    const nextPosition = position.slice();
    const nextVelocity = velocity.slice();
    nextVelocity[1] -= physics.gravity * step;
    for (let axis = 0; axis < 3; axis++) nextPosition[axis] += nextVelocity[axis] * step;
    let bounced = hasBounced;
    let bounceCount = bounces;
    if (nextPosition[1] <= physics.groundHeight) {
        nextPosition[1] = physics.groundHeight;
        if (nextVelocity[1] < -1.5) {
            nextVelocity[1] = -nextVelocity[1] * (bounced ? physics.laterBounce : physics.firstBounce);
            nextVelocity[0] *= physics.lateralBounceRetention;
            nextVelocity[2] *= physics.horizontalBounceRetention;
            bounced = true;
            bounceCount += 1;
        } else {
            nextVelocity[1] = 0;
            const horizontal = Math.hypot(nextVelocity[0], nextVelocity[2]);
            const reduced = Math.max(0, horizontal - physics.rollingDeceleration * step);
            const factor = horizontal > 0 ? reduced / horizontal : 0;
            nextVelocity[0] *= factor;
            nextVelocity[2] *= factor;
        }
    }
    return { position: nextPosition, velocity: nextVelocity, hasBounced: bounced, bounces: bounceCount };
}

export function isBeyondBoundary(position, physics = BALL_PHYSICS) {
    return (position[0] / physics.fieldBoundaryX) ** 2 + (position[2] / physics.fieldBoundaryZ) ** 2 >= 1;
}

export class BallSimulation {
    constructor(app, parent, physics = BALL_PHYSICS) {
        this.app = app;
        this.physics = physics;
        this.entity = new pc.Entity('CricketBall');
        const leather = createMaterial('Red cricket ball leather', [0.52, 0.035, 0.04], 0.02, 38);
        addPrimitive(this.entity, 'Leather core', 'sphere', [0, 0, 0], [0.23, 0.23, 0.23], leather);
        const seam = createMaterial('Cricket ball seam', [0.94, 0.86, 0.67]);
        const seamLine = addPrimitive(this.entity, 'Raised seam', 'torus', [0, 0, 0], [0.18, 0.18, 0.18], seam);
        seamLine.setLocalEulerAngles(70, 0, 0);
        parent.addChild(this.entity);
        this.state = 'ready';
        this.position = [0, 0.5, 0];
        this.velocity = [0, 0, 0];
        this.hasBounced = false;
        this.bounces = 0;
        this.travelDistance = 0;
        this.lastHitPosition = null;
        this.reset();
    }

    reset() {
        this.state = 'ready';
        this.position = [0, 0.5, 0];
        this.velocity = [0, 0, 0];
        this.hasBounced = false;
        this.bounces = 0;
        this.travelDistance = 0;
        this.lastHitPosition = null;
        this.entity.setPosition(this.position[0], this.position[1], this.position[2]);
        this.entity.enabled = false;
    }

    deliver({ line = 'center', length = 'good', speed = 28, strikerEnd = -1, pitchDistance = 8 } = {}) {
        const lineOffset = line === 'left' ? -0.9 : line === 'right' ? 0.9 : line === 'wide-off' ? -4.3 : line === 'wide-leg' ? 4.3 : 0;
        const path = deliveryPath(strikerEnd, speed);
        const flight = deliveryVelocity(strikerEnd, speed, pitchDistance, lineOffset);
        this.strikerEnd = path.strikerEnd;
        this.missZ = path.missZ;
        this.position = [0, 2.2, path.startZ];
        this.velocity = flight.velocity;
        this.pitchTargetZ = flight.targetZ;
        this.pitchDistance = pitchDistance;
        this.deliveryLine = line;
        this.state = 'delivered';
        this.hasBounced = false;
        this.travelDistance = 0;
        this.lastHitPosition = null;
        this.entity.enabled = true;
        this.entity.setPosition(this.position[0], this.position[1], this.position[2]);
    }

    strike(direction, power, boundaryRuns = 0) {
        if (this.state !== 'delivered') return false;
        this.state = 'struck';
        this.lastHitPosition = [this.position[0], this.position[1], this.position[2]];
        this.velocity = shotVelocity(this.strikerEnd, direction, power, boundaryRuns);
        this.boundaryRuns = boundaryRuns;
        this.hasBounced = false;
        return true;
    }

    throwTo(target, duration = 0.52) {
        this.state = 'thrown';
        this.throwStart = this.position.slice();
        this.throwStart[1] += 1.15;
        this.throwTarget = target.slice();
        this.throwElapsed = 0;
        this.throwDuration = duration;
        this.position = this.throwStart.slice();
        this.velocity = [0, 0, 0];
        this.entity.setPosition(...this.position);
    }

    update(dt) {
        if (this.state === 'thrown') {
            this.throwElapsed += Math.min(dt, 0.05);
            const t = Math.min(1, this.throwElapsed / this.throwDuration);
            this.position = this.throwStart.map((value, index) => value + (this.throwTarget[index] - value) * t);
            this.position[1] += Math.sin(t * Math.PI) * 2.0;
            this.entity.setPosition(...this.position);
            if (t >= 1) { this.position[1] = this.throwTarget[1]; this.entity.setPosition(...this.position); this.state = 'dead'; return { type: 'throw-complete' }; }
            return null;
        }
        if (this.state !== 'delivered' && this.state !== 'struck') return null;
        const old = this.position.slice();
        const next = simulateBallStep(this.position, this.velocity, dt, this.physics, this.hasBounced, this.bounces);
        this.position = next.position;
        this.velocity = next.velocity;
        this.hasBounced = next.hasBounced;
        this.bounces = next.bounces;
        this.travelDistance += Math.hypot(this.position[0] - old[0], this.position[2] - old[2]);
        this.entity.setPosition(this.position[0], this.position[1], this.position[2]);

        if (this.state === 'delivered') {
            // Only the striker's wicket can be bowled. The ball starts at the
            // opposite end, so checking both wicket planes caused false bowled calls.
            const z = this.strikerEnd * 10;
            const dz = this.position[2] - old[2];
            const crossing = Math.abs(dz) > 0.0001 ? (z - old[2]) / dz : -1;
            const crossedPlane = crossing >= 0 && crossing <= 1;
            const xAtWicket = crossedPlane ? old[0] + (this.position[0] - old[0]) * crossing : this.position[0];
            const yAtWicket = crossedPlane ? old[1] + (this.position[1] - old[1]) * crossing : this.position[1];
            if ((crossedPlane || Math.abs(this.position[2] - z) < 0.42) && Math.abs(xAtWicket) < 0.5 && yAtWicket < 1.55) {
                this.state = 'dead';
                return { type: 'bowled' };
            }
            if (this.position[2] * this.strikerEnd > Math.abs(this.missZ)) return { type: this.deliveryLine.startsWith('wide-') ? 'wide' : 'missed' };
        }
        if (this.state === 'struck') {
            if (isBeyondBoundary(this.position, this.physics)) return { type: 'boundary', runs: this.hasBounced ? 4 : 6 };
            if (Math.hypot(this.velocity[0], this.velocity[2]) < this.physics.stopSpeed && this.hasBounced) return { type: 'settled' };
        }
        return null;
    }

    stop() {
        this.state = 'dead';
        this.velocity = [0, 0, 0];
    }
}

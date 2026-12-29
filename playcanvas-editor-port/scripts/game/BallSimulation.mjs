import * as pc from 'playcanvas';
import { addPrimitive, createMaterial } from './ActorFactory.mjs';
import { BALL_PHYSICS } from './gameConfig.mjs';

export function deliveryPath(strikerEnd, speed) {
    const end = strikerEnd < 0 ? -1 : 1;
    return { strikerEnd: end, startZ: -end * 42, velocityZ: end * speed, wicketZ: end * 10, missZ: end * 16 };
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

    deliver({ line = 'center', length = 'good', speed = 28, strikerEnd = -1 } = {}) {
        const lineOffset = line === 'left' ? -0.9 : line === 'right' ? 0.9 : line === 'wide-off' ? -4.3 : line === 'wide-leg' ? 4.3 : 0;
        const vertical = length === 'short' ? 0.6 : length === 'full' ? 5.9 : 3.7;
        const path = deliveryPath(strikerEnd, speed);
        this.strikerEnd = path.strikerEnd;
        this.missZ = path.missZ;
        this.position = [0, 2.2, path.startZ];
        this.velocity = [lineOffset * 0.58, vertical, path.velocityZ];
        this.deliveryLine = line;
        this.state = 'delivered';
        this.hasBounced = false;
        this.travelDistance = 0;
        this.lastHitPosition = null;
        this.entity.enabled = true;
        this.entity.setPosition(this.position[0], this.position[1], this.position[2]);
    }

    strike(direction, power) {
        if (this.state !== 'delivered') return false;
        this.state = 'struck';
        this.lastHitPosition = [this.position[0], this.position[1], this.position[2]];
        this.velocity = [direction * (power ? 9 : 5), power ? 10.0 : 5.2, -this.strikerEnd * (power ? 22 : 17)];
        this.hasBounced = false;
        return true;
    }

    update(dt) {
        if (this.state !== 'delivered' && this.state !== 'struck') return null;
        const step = Math.min(dt, 0.05);
        this.velocity[1] -= this.physics.gravity * step;
        const old = this.position.slice();
        for (let axis = 0; axis < 3; axis++) this.position[axis] += this.velocity[axis] * step;
        this.travelDistance += Math.hypot(this.position[0] - old[0], this.position[2] - old[2]);

        if (this.position[1] <= this.physics.groundHeight) {
            this.position[1] = this.physics.groundHeight;
            if (this.velocity[1] < -1.5) {
                this.velocity[1] = -this.velocity[1] * (this.hasBounced ? this.physics.laterBounce : this.physics.firstBounce);
                this.velocity[0] *= this.physics.lateralBounceRetention;
                this.velocity[2] *= this.physics.horizontalBounceRetention;
                this.hasBounced = true;
                this.bounces += 1;
            } else {
                this.velocity[1] = 0;
                const horizontal = Math.hypot(this.velocity[0], this.velocity[2]);
                const reduced = Math.max(0, horizontal - this.physics.rollingDeceleration * step);
                const factor = horizontal > 0 ? reduced / horizontal : 0;
                this.velocity[0] *= factor;
                this.velocity[2] *= factor;
            }
        }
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
            const boundary = (this.position[0] / this.physics.fieldBoundaryX) ** 2 + (this.position[2] / this.physics.fieldBoundaryZ) ** 2 >= 1;
            if (boundary) return { type: 'boundary', runs: this.hasBounced ? 4 : 6 };
            if (Math.hypot(this.velocity[0], this.velocity[2]) < this.physics.stopSpeed && this.hasBounced) return { type: 'settled' };
        }
        return null;
    }

    stop() {
        this.state = 'dead';
        this.velocity = [0, 0, 0];
    }
}

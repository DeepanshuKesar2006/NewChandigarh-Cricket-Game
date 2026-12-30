export class FieldingAI {
    constructor(fielders) {
        this.fielders = fielders;
        this.chaser = null;
        this.active = false;
        this.elapsed = 0;
    }

    reset() {
        this.chaser = null;
        this.active = false;
    }

    start(ball) {
        this.active = true;
        this.elapsed = 0;
        let nearest = null;
        let nearestDistance = Infinity;
        for (const fielder of this.fielders) {
            const p = fielder.entity.getPosition();
            const distance = Math.hypot(p.x - ball.position[0], p.z - ball.position[2]);
            if (distance < nearestDistance) {
                nearest = fielder;
                nearestDistance = distance;
            }
        }
        this.chaser = nearest;
    }

    update(dt, ball) {
        if (!this.active || !this.chaser || ball.state !== 'struck') return null;
        this.elapsed += Math.min(dt, 0.05);
        const entity = this.chaser.entity;
        const pos = entity.getPosition();
        const dx = ball.position[0] - pos.x;
        const dz = ball.position[2] - pos.z;
        const distance = Math.hypot(dx, dz);
        if (distance > 0.01) {
            const step = Math.min(distance, this.chaser.runSpeed * Math.min(dt, 0.05));
            entity.setPosition(pos.x + dx / distance * step, 0, pos.z + dz / distance * step);
            entity.setEulerAngles(0, Math.atan2(dx, dz) * 180 / Math.PI, 0);
            const gait = Math.sin(this.elapsed * 12) * 42;
            if (entity.runParts) {
                entity.runParts.leftArm.setLocalEulerAngles(gait, 0, -18);
                entity.runParts.rightArm.setLocalEulerAngles(-gait, 0, 18);
                entity.runParts.leftLeg.setLocalEulerAngles(-gait * 0.72, 0, 0);
                entity.runParts.rightLeg.setLocalEulerAngles(gait * 0.72, 0, 0);
            }
        }
        if (distance < 1.35 && ball.position[1] < 2.3) {
            const caught = !ball.hasBounced && ball.position[1] > 1.0;
            this.active = false;
            if (caught) { ball.stop(); return { type: 'caught', fielder: this.chaser.name, fielderEntity: entity }; }
            return { type: 'pickup', fielder: this.chaser.name, fielderEntity: entity };
        }
        return null;
    }
}

var FirstPersonMovement = pc.createScript('firstPersonMovement');

FirstPersonMovement.attributes.add('camera', {
    type: 'entity',
    title: 'Camera'
});

FirstPersonMovement.attributes.add('moveSpeed', {
    type: 'number',
    default: 7,
    title: 'Move Speed'
});

FirstPersonMovement.attributes.add('lookSpeed', {
    type: 'number',
    default: 0.25,
    title: 'Look Speed'
});

FirstPersonMovement.prototype.initialize = function () {
    this.yaw = this.entity.getEulerAngles().y;
    this.pitch = 0;

    this.app.mouse.disableContextMenu();
    this.app.mouse.on(pc.EVENT_MOUSEDOWN, this.onMouseDown, this);
    this.app.mouse.on(pc.EVENT_MOUSEMOVE, this.onMouseMove, this);

    this.on('destroy', function () {
        this.app.mouse.off(pc.EVENT_MOUSEDOWN, this.onMouseDown, this);
        this.app.mouse.off(pc.EVENT_MOUSEMOVE, this.onMouseMove, this);
    }, this);
};

FirstPersonMovement.prototype.onMouseDown = function () {
    if (!pc.Mouse.isPointerLocked()) {
        this.app.mouse.enablePointerLock();
    }
};

FirstPersonMovement.prototype.onMouseMove = function (event) {
    if (!pc.Mouse.isPointerLocked()) return;

    this.yaw -= event.dx * this.lookSpeed;
    this.pitch -= event.dy * this.lookSpeed;
    this.pitch = pc.math.clamp(this.pitch, -85, 85);
};

FirstPersonMovement.prototype.update = function (dt) {
    var keyboard = this.app.keyboard;
    var x = 0;
    var z = 0;

    if (keyboard.isPressed(pc.KEY_A) || keyboard.isPressed(pc.KEY_LEFT)) x -= 1;
    if (keyboard.isPressed(pc.KEY_D) || keyboard.isPressed(pc.KEY_RIGHT)) x += 1;
    if (keyboard.isPressed(pc.KEY_W) || keyboard.isPressed(pc.KEY_UP)) z -= 1;
    if (keyboard.isPressed(pc.KEY_S) || keyboard.isPressed(pc.KEY_DOWN)) z += 1;

    // Turn the player body left/right, but keep it upright.
    this.entity.setEulerAngles(0, this.yaw, 0);

    // Move relative to the direction the player is facing.
    if (x !== 0 || z !== 0) {
        var length = Math.sqrt(x * x + z * z);
        x /= length;
        z /= length;
        this.entity.translateLocal(x * this.moveSpeed * dt, 0, z * this.moveSpeed * dt);
    }

    // The camera is a child of Player, so it can tilt up/down independently.
    if (this.camera) {
        this.camera.setLocalEulerAngles(this.pitch, 0, 0);
    }
};

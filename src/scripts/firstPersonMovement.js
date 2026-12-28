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

    // Start at the batting crease; V switches between first-person and overview.
    this.playerCamera = this.camera;
    this.overviewCamera = this.app.root.findByName('OverviewCamera');
    if (this.playerCamera && this.playerCamera.camera) this.playerCamera.camera.enabled = true;
    if (this.overviewCamera && this.overviewCamera.camera) this.overviewCamera.camera.enabled = false;
    this.walking = true;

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
    var activeElement = document.activeElement;
    if (activeElement && /^(INPUT|SELECT|TEXTAREA)$/.test(activeElement.tagName)) return;
    if (keyboard.wasPressed(pc.KEY_V)) {
        this.walking = !this.walking;
        if (this.playerCamera && this.playerCamera.camera) this.playerCamera.camera.enabled = this.walking;
        if (this.overviewCamera && this.overviewCamera.camera) this.overviewCamera.camera.enabled = !this.walking;
        if (window.cricketGame && window.cricketGame.setFirstPerson) window.cricketGame.setFirstPerson(this.walking);
        if (!this.walking && pc.Mouse.isPointerLocked()) this.app.mouse.disablePointerLock();
    }
    if (!this.walking) return;
    if (window.cricketGameRunning === false) return;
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
        var speed = this.moveSpeed * (keyboard.isPressed(pc.KEY_SHIFT) ? 1.65 : 1);
        this.entity.translateLocal(x * speed * dt, 0, z * speed * dt);
        // Keep the first walkthrough inside the oval play area and at ground level.
        var p = this.entity.getPosition();
        var radius = Math.sqrt(p.x * p.x + p.z * p.z);
        if (radius > 105) {
            p.x *= 105 / radius;
            p.z *= 105 / radius;
            this.entity.setPosition(p.x, 0, p.z);
        } else {
            this.entity.setPosition(p.x, 0, p.z);
        }
    }

    // The camera is a child of Player, so it can tilt up/down independently.
    if (this.camera) {
        this.camera.setLocalEulerAngles(this.pitch, 0, 0);
    }
};

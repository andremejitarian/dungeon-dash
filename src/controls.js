const Controls = {
    keys: {},
    joystickActive: false,
    joystickX: 0,
    joystickY: 0,
    attackTouchActive: false,
    pointerDown: false,
    pointerQueued: false,
    keyFireQueued: false,
    touchButtonQueued: false,
    aimClientX: null,
    aimClientY: null,

    init() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            if (e.key === ' ' || e.key.toLowerCase() === 'enter') this.keyFireQueued = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        window.addEventListener('mousemove', (e) => {
            this.aimClientX = e.clientX;
            this.aimClientY = e.clientY;
        });

        const canvas = document.getElementById('gameCanvas');
        if (canvas) {
            canvas.addEventListener('pointerdown', (e) => {
                this.aimClientX = e.clientX;
                this.aimClientY = e.clientY;
                this.pointerDown = true;
                this.pointerQueued = true;
            });

            canvas.addEventListener('pointermove', (e) => {
                if (this.pointerDown) {
                    this.aimClientX = e.clientX;
                    this.aimClientY = e.clientY;
                }
            });

            const releasePointer = () => {
                this.pointerDown = false;
            };
            canvas.addEventListener('pointerup', releasePointer);
            canvas.addEventListener('pointercancel', releasePointer);
            canvas.addEventListener('pointerleave', releasePointer);
        }

        this.setupTouchControls();
    },

    setupTouchControls() {
        const joystick = document.getElementById('joystick');
        const knob = document.getElementById('joystick-knob');
        const attackButton = document.getElementById('attack-button');

        if (!joystick || !knob || !attackButton) return;

        const DEADZONE = 0.15;
        let joystickTouchId = null;

        const resetJoystick = () => {
            joystickTouchId = null;
            this.joystickActive = false;
            this.joystickX = 0;
            this.joystickY = 0;
            knob.style.transform = 'translate(-50%, -50%)';
        };

        const updateJoystick = (touch) => {
            const rect = joystick.getBoundingClientRect();
            const centerX = rect.left + rect.width / 2;
            const centerY = rect.top + rect.height / 2;
            const deltaX = touch.clientX - centerX;
            const deltaY = touch.clientY - centerY;
            const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
            const maxDistance = rect.width * 0.38;
            const clampedDistance = Math.min(distance, maxDistance);

            const dirX = distance > 0 ? deltaX / distance : 0;
            const dirY = distance > 0 ? deltaY / distance : 0;

            const rawMagnitude = clampedDistance / maxDistance;
            const magnitude = rawMagnitude < DEADZONE
                ? 0
                : (rawMagnitude - DEADZONE) / (1 - DEADZONE);

            this.joystickX = dirX * magnitude;
            this.joystickY = dirY * magnitude;

            const knobX = dirX * clampedDistance;
            const knobY = dirY * clampedDistance;
            knob.style.transform = `translate(calc(-50% + ${knobX}px), calc(-50% + ${knobY}px))`;
        };

        joystick.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.changedTouches[0];
            joystickTouchId = touch.identifier;
            this.joystickActive = true;
            updateJoystick(touch);
        }, { passive: false });

        joystick.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (!this.joystickActive) return;
            const touch = [...e.changedTouches].find(t => t.identifier === joystickTouchId);
            if (touch) updateJoystick(touch);
        }, { passive: false });

        joystick.addEventListener('touchend', (e) => {
            e.preventDefault();
            const touch = [...e.changedTouches].find(t => t.identifier === joystickTouchId);
            if (touch || joystickTouchId === null) resetJoystick();
        }, { passive: false });

        joystick.addEventListener('touchcancel', resetJoystick);

        attackButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.attackTouchActive = true;
            this.touchButtonQueued = true;
        }, { passive: false });

        attackButton.addEventListener('touchend', (e) => {
            e.preventDefault();
            this.attackTouchActive = false;
        }, { passive: false });

        attackButton.addEventListener('touchcancel', () => {
            this.attackTouchActive = false;
        });
    },

    getMovement() {
        let x = 0;
        let y = 0;

        if (this.keys['w'] || this.keys['arrowup']) y -= 1;
        if (this.keys['s'] || this.keys['arrowdown']) y += 1;
        if (this.keys['a'] || this.keys['arrowleft']) x -= 1;
        if (this.keys['d'] || this.keys['arrowright']) x += 1;

        if (this.joystickActive) {
            x += this.joystickX;
            y += this.joystickY;
        }

        const magnitude = Math.sqrt(x * x + y * y);
        if (magnitude > 1) {
            x /= magnitude;
            y /= magnitude;
        }

        return { x, y };
    },

    getAimPoint(canvas) {
        if (this.aimClientX === null) return null;
        const rect = canvas.getBoundingClientRect();
        return { x: this.aimClientX - rect.left, y: this.aimClientY - rect.top };
    },

    isPointerFiring() {
        return this.pointerDown || this.pointerQueued;
    },

    isAutoFiring() {
        return this.keys[' '] || this.keys['enter'] || this.attackTouchActive || this.keyFireQueued || this.touchButtonQueued;
    },

    consumePointerQueue() {
        this.pointerQueued = false;
    },

    consumeAutoQueue() {
        this.keyFireQueued = false;
        this.touchButtonQueued = false;
    },

    isTouching() {
        return this.joystickActive;
    }
};

Controls.init();

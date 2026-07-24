const Controls = {
    keys: {},
    touches: {},
    joystickActive: false,
    joystickX: 0,
    joystickY: 0,
    attackTouchActive: false,
    attackQueued: false,

    init() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
            if (e.key === ' ' || e.key.toLowerCase() === 'enter') this.attackQueued = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) {
                this.keys['mouse'] = true;
                this.attackQueued = true;
            }
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.keys['mouse'] = false;
        });

        this.setupTouchControls();
    },

    setupTouchControls() {
        const joystick = document.getElementById('joystick');
        const knob = document.getElementById('joystick-knob');
        const attackButton = document.getElementById('attack-button');

        if (!joystick || !knob || !attackButton) return;

        const resetJoystick = () => {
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
            const maxDistance = rect.width * 0.28;
            const limitedX = distance > maxDistance ? (deltaX / distance) * maxDistance : deltaX;
            const limitedY = distance > maxDistance ? (deltaY / distance) * maxDistance : deltaY;

            this.joystickX = limitedX / maxDistance;
            this.joystickY = limitedY / maxDistance;
            knob.style.transform = `translate(calc(-50% + ${limitedX}px), calc(-50% + ${limitedY}px))`;
        };

        joystick.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.joystickActive = true;
            updateJoystick(e.changedTouches[0]);
        }, { passive: false });

        joystick.addEventListener('touchmove', (e) => {
            e.preventDefault();
            if (this.joystickActive) updateJoystick(e.changedTouches[0]);
        }, { passive: false });

        joystick.addEventListener('touchend', (e) => {
            e.preventDefault();
            resetJoystick();
        }, { passive: false });

        joystick.addEventListener('touchcancel', resetJoystick);

        attackButton.addEventListener('touchstart', (e) => {
            e.preventDefault();
            this.attackTouchActive = true;
            this.attackQueued = true;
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

    isAttacking() {
        return this.keys['mouse'] || this.keys[' '] || this.keys['enter'] || this.attackTouchActive || this.attackQueued;
    },

    consumeAttackQueue() {
        this.attackQueued = false;
    },

    isTouching() {
        return this.joystickActive;
    }
};

Controls.init();

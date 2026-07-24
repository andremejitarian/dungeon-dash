const Controls = {
    keys: {},
    touches: {},
    joystickActive: false,
    joystickX: 0,
    joystickY: 0,

    init() {
        window.addEventListener('keydown', (e) => {
            this.keys[e.key.toLowerCase()] = true;
        });

        window.addEventListener('keyup', (e) => {
            this.keys[e.key.toLowerCase()] = false;
        });

        window.addEventListener('touchstart', (e) => {
            this.handleTouchStart(e);
        }, { passive: false });

        window.addEventListener('touchmove', (e) => {
            this.handleTouchMove(e);
        }, { passive: false });

        window.addEventListener('touchend', (e) => {
            this.handleTouchEnd(e);
        }, { passive: false });

        window.addEventListener('mousedown', (e) => {
            if (e.button === 0) this.keys['mouse'] = true;
        });

        window.addEventListener('mouseup', (e) => {
            if (e.button === 0) this.keys['mouse'] = false;
        });
    },

    handleTouchStart(e) {
        e.preventDefault();
        const touch = e.touches[0];
        this.touches.startX = touch.clientX;
        this.touches.startY = touch.clientY;
        this.joystickActive = true;
    },

    handleTouchMove(e) {
        e.preventDefault();
        if (!this.joystickActive) return;

        const touch = e.touches[0];
        const deltaX = touch.clientX - this.touches.startX;
        const deltaY = touch.clientY - this.touches.startY;
        const distance = Math.sqrt(deltaX * deltaX + deltaY * deltaY);
        const maxDistance = 80;

        if (distance > maxDistance) {
            this.joystickX = (deltaX / distance) * maxDistance;
            this.joystickY = (deltaY / distance) * maxDistance;
        } else {
            this.joystickX = deltaX;
            this.joystickY = deltaY;
        }
    },

    handleTouchEnd(e) {
        e.preventDefault();
        this.joystickActive = false;
        this.joystickX = 0;
        this.joystickY = 0;
    },

    getMovement() {
        let x = 0;
        let y = 0;

        if (this.keys['w'] || this.keys['arrowup']) y -= 1;
        if (this.keys['s'] || this.keys['arrowdown']) y += 1;
        if (this.keys['a'] || this.keys['arrowleft']) x -= 1;
        if (this.keys['d'] || this.keys['arrowright']) x += 1;

        if (this.joystickActive) {
            x += this.joystickX / 80;
            y += this.joystickY / 80;
        }

        const magnitude = Math.sqrt(x * x + y * y);
        if (magnitude > 1) {
            x /= magnitude;
            y /= magnitude;
        }

        return { x, y };
    },

    isAttacking() {
        return this.keys['mouse'] || this.keys[' '] || this.keys['enter'];
    },

    isTouching() {
        return this.joystickActive;
    }
};

Controls.init();

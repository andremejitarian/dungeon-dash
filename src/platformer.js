const LEVEL_SEGMENTS = {
    // Fase de plataforma 1 (antes da fase 3) - introdutoria
    1: [
        { type: 'platform', width: 280, rise: 0 },
        { type: 'gap', width: 90 },
        { type: 'platform', width: 200, rise: 0 },
        { type: 'gap', width: 90 },
        { type: 'platform', width: 180, rise: 60 },
        { type: 'gap', width: 70 },
        { type: 'platform', width: 260, rise: -60, spike: true },
        { type: 'gap', width: 90 },
        { type: 'platform', width: 320, rise: 0, goal: true }
    ],
    // Fase de plataforma 2 (antes da fase 6) - media
    2: [
        { type: 'platform', width: 220, rise: 0 },
        { type: 'gap', width: 90 },
        { type: 'platform', width: 160, rise: 0, spike: true },
        { type: 'gap', width: 65 },
        { type: 'platform', width: 150, rise: 90 },
        { type: 'gap', width: 70 },
        { type: 'platform', width: 150, rise: -50 },
        { type: 'gap', width: 80 },
        { type: 'platform', width: 200, rise: -40, spike: true },
        { type: 'gap', width: 90 },
        { type: 'platform', width: 320, rise: 0, goal: true }
    ],
    // Fase de plataforma 3 (antes do chefe, fase 8) - dificil
    3: [
        { type: 'platform', width: 200, rise: 0 },
        { type: 'gap', width: 90 },
        { type: 'platform', width: 140, rise: 0, spike: true },
        { type: 'gap', width: 65 },
        { type: 'platform', width: 130, rise: 70 },
        { type: 'gap', width: 55 },
        { type: 'platform', width: 130, rise: 40 },
        { type: 'gap', width: 55 },
        { type: 'platform', width: 130, rise: 0, spike: true },
        { type: 'gap', width: 90 },
        { type: 'platform', width: 130, rise: -110 },
        { type: 'gap', width: 70 },
        { type: 'platform', width: 180, rise: 0, spike: true },
        { type: 'gap', width: 90 },
        { type: 'platform', width: 340, rise: 0, goal: true }
    ]
};

function buildLevel(canvas, segments) {
    const groundY = canvas.height - 120;
    const platformHeight = 140;
    let cursorX = 0;
    let elevate = 0;
    const platforms = [];
    const hazards = [];
    let goal = null;

    for (const seg of segments) {
        if (seg.type === 'gap') {
            cursorX += seg.width;
            continue;
        }

        elevate = Math.max(0, elevate + (seg.rise || 0));
        const y = groundY - elevate;
        platforms.push({ x: cursorX, y, width: seg.width, height: platformHeight });

        if (seg.spike) {
            hazards.push({ x: cursorX + seg.width / 2 - 25, y: y - 16, width: 50, height: 16, damage: 20 });
        }

        if (seg.goal) {
            goal = { x: cursorX + seg.width - 60, y: y - 70, width: 40, height: 70 };
        }

        cursorX += seg.width;
    }

    return {
        platforms,
        hazards,
        goal,
        width: cursorX + 200,
        height: canvas.height,
        start: { x: 40, y: groundY - 60 }
    };
}

const Platformer = {
    active: false,
    completed: false,
    x: 0,
    y: 0,
    vx: 0,
    vy: 0,
    width: 26,
    height: 38,
    onGround: false,
    cameraX: 0,
    level: null,
    gravity: 0.6,
    jumpPower: -12,
    moveSpeed: 4,
    respawnX: 0,
    respawnY: 0,

    startForWave(canvas, waveNumber) {
        const segments = LEVEL_SEGMENTS[waveNumber];
        if (!segments) return false;

        this.level = buildLevel(canvas, segments);
        this.x = this.level.start.x;
        this.y = this.level.start.y;
        this.respawnX = this.x;
        this.respawnY = this.y;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
        this.cameraX = 0;
        this.completed = false;
        this.active = true;
        return true;
    },

    intersects(a, rect) {
        return a.x < rect.x + rect.width && a.x + a.width > rect.x &&
            a.y < rect.y + rect.height && a.y + a.height > rect.y;
    },

    resolveHorizontal() {
        const box = { x: this.x, y: this.y, width: this.width, height: this.height };
        for (const p of this.level.platforms) {
            if (!this.intersects(box, p)) continue;
            if (this.vx > 0) this.x = p.x - this.width;
            else if (this.vx < 0) this.x = p.x + p.width;
            box.x = this.x;
        }
    },

    resolveVertical() {
        const box = { x: this.x, y: this.y, width: this.width, height: this.height };
        for (const p of this.level.platforms) {
            if (!this.intersects(box, p)) continue;
            if (this.vy > 0) {
                this.y = p.y - this.height;
                this.vy = 0;
                this.onGround = true;
            } else if (this.vy < 0) {
                this.y = p.y + p.height;
                this.vy = 0;
            }
            box.y = this.y;
        }
    },

    respawn(damage) {
        Player.takeDamage(damage);
        this.x = this.respawnX;
        this.y = this.respawnY;
        this.vx = 0;
        this.vy = 0;
        this.onGround = false;
    },

    update(canvas) {
        if (!this.active) return;

        const movement = Controls.getMovement();
        this.vx = movement.x * this.moveSpeed;

        const jumpPressed = Controls.isAutoFiring() || Controls.isPointerFiring();
        if (jumpPressed && this.onGround) {
            this.vy = this.jumpPower;
            this.onGround = false;
        }
        Controls.consumeAutoQueue();
        Controls.consumePointerQueue();

        this.vy += this.gravity;
        if (this.vy > 18) this.vy = 18;

        this.x += this.vx;
        this.resolveHorizontal();

        this.onGround = false;
        this.y += this.vy;
        this.resolveVertical();

        if (!Player.isAlive()) return;

        for (const hz of this.level.hazards) {
            if (this.intersects({ x: this.x, y: this.y, width: this.width, height: this.height }, hz)) {
                this.respawn(hz.damage);
                if (!Player.isAlive()) return;
                break;
            }
        }

        if (this.y > this.level.height + 150) {
            this.respawn(15);
            if (!Player.isAlive()) return;
        }

        if (!this.completed && this.level.goal &&
            this.intersects({ x: this.x, y: this.y, width: this.width, height: this.height }, this.level.goal)) {
            this.completed = true;
        }

        const targetCam = this.x - canvas.width / 2;
        this.cameraX = Math.max(0, Math.min(targetCam, Math.max(0, this.level.width - canvas.width)));
    },

    draw(ctx, canvas) {
        ctx.fillStyle = '#161625';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        ctx.save();
        ctx.translate(-this.cameraX, 0);

        for (const p of this.level.platforms) {
            ctx.fillStyle = '#4a3728';
            ctx.fillRect(p.x, p.y, p.width, p.height);
            ctx.strokeStyle = '#2b1d13';
            ctx.lineWidth = 2;
            ctx.strokeRect(p.x, p.y, p.width, p.height);
            ctx.fillStyle = '#6b8f3f';
            ctx.fillRect(p.x, p.y, p.width, 8);
        }

        for (const hz of this.level.hazards) {
            ctx.fillStyle = '#ff3b3b';
            ctx.beginPath();
            const step = 10;
            for (let sx = hz.x; sx < hz.x + hz.width; sx += step) {
                ctx.moveTo(sx, hz.y + hz.height);
                ctx.lineTo(sx + step / 2, hz.y);
                ctx.lineTo(sx + step, hz.y + hz.height);
            }
            ctx.fill();
        }

        if (this.level.goal) {
            const g = this.level.goal;
            ctx.fillStyle = '#ffd54f';
            ctx.fillRect(g.x + g.width / 2 - 2, g.y - 40, 4, g.height + 40);
            ctx.fillStyle = '#4caf50';
            ctx.beginPath();
            ctx.moveTo(g.x + g.width / 2 + 2, g.y - 40);
            ctx.lineTo(g.x + g.width / 2 + 28, g.y - 30);
            ctx.lineTo(g.x + g.width / 2 + 2, g.y - 20);
            ctx.fill();
        }

        Sprite.drawHumanoid(ctx, this.x, this.y, this.width, this.height, '#00ff00', '#00cc00');

        ctx.restore();

        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.font = '14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Pule: espaço, toque na tela ou ⚔️', canvas.width / 2, canvas.height - 24);
        ctx.textAlign = 'left';
    }
};

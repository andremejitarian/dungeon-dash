const Player = {
    x: 0,
    y: 0,
    width: 30,
    height: 30,
    speed: 5,
    maxHealth: 100,
    health: 100,
    damage: 10,
    projectileSpeed: 11,
    autoAimRange: 480,
    fireRate: 0.3,
    attackCooldown: 0,
    direction: 1,
    coins: 0,

    init(x, y) {
        this.x = x;
        this.y = y;
        this.health = this.maxHealth;
        this.attackCooldown = 0;
    },

    update(canvas, enemies) {
        const movement = Controls.getMovement();
        this.x += movement.x * this.speed;
        this.y += movement.y * this.speed;

        this.x = Math.max(0, Math.min(this.x, canvas.width - this.width));
        this.y = Math.max(0, Math.min(this.y, canvas.height - this.height));

        if (movement.x !== 0) {
            this.direction = movement.x > 0 ? 1 : -1;
        }

        if (this.attackCooldown > 0) {
            this.attackCooldown -= 1 / 60;
        }

        if (this.attackCooldown <= 0) {
            if (Controls.isPointerFiring()) {
                const aim = Controls.getAimPoint(canvas);
                if (aim) {
                    this.shoot(aim);
                    this.attackCooldown = this.fireRate;
                }
                Controls.consumePointerQueue();
            } else if (Controls.isAutoFiring()) {
                const target = this.nearestEnemyTarget(enemies);
                if (target) {
                    this.shoot(target);
                    this.attackCooldown = this.fireRate;
                }
                Controls.consumeAutoQueue();
            }
        }
    },

    nearestEnemyTarget(enemies) {
        let best = null;
        let bestDist = this.autoAimRange;

        for (const enemy of enemies) {
            const ex = enemy.x + enemy.width / 2;
            const ey = enemy.y + enemy.height / 2;
            const dist = Math.hypot(ex - (this.x + this.width / 2), ey - (this.y + this.height / 2));

            if (dist < bestDist) {
                bestDist = dist;
                best = { x: ex, y: ey };
            }
        }

        return best;
    },

    shoot(target) {
        const cx = this.x + this.width / 2;
        const cy = this.y + this.height / 2;
        const dx = target.x - cx;
        const dy = target.y - cy;
        const dist = Math.hypot(dx, dy) || 1;

        if (dx !== 0) this.direction = dx > 0 ? 1 : -1;

        Game.spawnProjectile(
            cx, cy,
            (dx / dist) * this.projectileSpeed,
            (dy / dist) * this.projectileSpeed,
            this.damage
        );
    },

    takeDamage(damage) {
        this.health -= damage;
        if (this.health < 0) this.health = 0;
    },

    heal(amount) {
        this.health = Math.min(this.health + amount, this.maxHealth);
    },

    addCoin(amount = 1) {
        this.coins += amount;
    },

    draw(ctx) {
        ctx.fillStyle = '#00ff00';
        ctx.fillRect(this.x, this.y, this.width, this.height);

        ctx.strokeStyle = '#00cc00';
        ctx.lineWidth = 2;
        ctx.strokeRect(this.x, this.y, this.width, this.height);

        ctx.fillStyle = 'red';
        ctx.font = '12px Arial';
        ctx.fillText(`${Math.ceil(this.health)}`, this.x, this.y - 5);
    },

    isAlive() {
        return this.health > 0;
    }
};

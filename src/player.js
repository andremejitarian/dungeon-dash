const Player = {
    x: 0,
    y: 0,
    width: 30,
    height: 30,
    speed: 5,
    maxHealth: 100,
    health: 100,
    damage: 10,
    attackRange: 60,
    attackCooldown: 0,
    attackDuration: 0.2,
    autoAttackCooldown: 0,
    isAttacking: false,
    direction: 1,
    coins: 0,

    init(x, y) {
        this.x = x;
        this.y = y;
        this.health = this.maxHealth;
        this.attackCooldown = 0;
        this.autoAttackCooldown = 0;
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

        if (this.autoAttackCooldown > 0) {
            this.autoAttackCooldown -= 1 / 60;
        }

        if (Controls.isAttacking() && this.attackCooldown <= 0) {
            this.attack(enemies);
            this.attackCooldown = 0.3;
            this.autoAttackCooldown = 0.6;
            Controls.consumeAttackQueue();
        } else if (Controls.isTouching() && this.autoAttackCooldown <= 0 && this.hasEnemyInRange(enemies)) {
            this.attack(enemies);
            this.autoAttackCooldown = 0.6;
        }
    },

    hasEnemyInRange(enemies) {
        return enemies.some((enemy) => {
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            return distance < this.attackRange;
        });
    },

    attack(enemies) {
        for (let enemy of enemies) {
            const dx = enemy.x - this.x;
            const dy = enemy.y - this.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < this.attackRange) {
                enemy.takeDamage(this.damage);
            }
        }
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

        const attackRange = this.attackRange;
        ctx.strokeStyle = 'rgba(255, 255, 0, 0.3)';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2, this.y + this.height / 2, attackRange, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = 'red';
        ctx.font = '12px Arial';
        ctx.fillText(`${Math.ceil(this.health)}`, this.x, this.y - 5);
    },

    isAlive() {
        return this.health > 0;
    }
};
const ENEMY_TYPES = {
    slime: { width: 25, height: 25, speed: 2, maxHealth: 30, damage: 5, attackRange: 40, color: '#ff6b6b', stroke: '#ff0000' },
    goblin: { width: 20, height: 20, speed: 3.2, maxHealth: 18, damage: 6, attackRange: 36, color: '#8fd14f', stroke: '#4caf1f' },
    brute: { width: 36, height: 36, speed: 1.3, maxHealth: 65, damage: 11, attackRange: 46, color: '#a06bff', stroke: '#6a2fd6' },
    boss: { width: 54, height: 54, speed: 1.6, maxHealth: 220, damage: 16, attackRange: 55, color: '#ff3b3b', stroke: '#8a0000' }
};

const Enemy = {
    create(x, y, type = 'slime') {
        const preset = ENEMY_TYPES[type] || ENEMY_TYPES.slime;

        return {
            x: x,
            y: y,
            width: preset.width,
            height: preset.height,
            speed: preset.speed,
            maxHealth: preset.maxHealth,
            health: preset.maxHealth,
            damage: preset.damage,
            attackRange: preset.attackRange,
            color: preset.color,
            strokeColor: preset.stroke,
            type: type,
            attackCooldown: 0,
            direction: 1,

            update(player) {
                const dx = player.x - this.x;
                const dy = player.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance > 0) {
                    this.x += (dx / distance) * this.speed;
                    this.y += (dy / distance) * this.speed;
                    this.direction = dx > 0 ? 1 : -1;
                }

                if (this.attackCooldown > 0) {
                    this.attackCooldown -= 1 / 60;
                }

                if (distance < this.attackRange && this.attackCooldown <= 0) {
                    player.takeDamage(this.damage);
                    this.attackCooldown = 1;
                }
            },

            takeDamage(damage) {
                this.health -= damage;
            },

            draw(ctx) {
                ctx.fillStyle = this.color;
                ctx.fillRect(this.x, this.y, this.width, this.height);

                ctx.strokeStyle = this.strokeColor;
                ctx.lineWidth = 2;
                ctx.strokeRect(this.x, this.y, this.width, this.height);

                ctx.fillStyle = 'white';
                ctx.font = '10px Arial';
                ctx.fillText(`${Math.ceil(this.health)}`, this.x + 5, this.y - 5);
            },

            isAlive() {
                return this.health > 0;
            }
        };
    }
};

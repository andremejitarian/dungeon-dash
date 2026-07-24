const Enemy = {
    create(x, y, type = 'slime') {
        return {
            x: x,
            y: y,
            width: 25,
            height: 25,
            speed: 2,
            maxHealth: 30,
            health: 30,
            damage: 5,
            type: type,
            attackCooldown: 0,
            attackRange: 40,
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
                ctx.fillStyle = '#ff6b6b';
                ctx.fillRect(this.x, this.y, this.width, this.height);

                ctx.strokeStyle = '#ff0000';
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
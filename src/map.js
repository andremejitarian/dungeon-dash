const Map = {
    coins: [],

    generateCoins(count, playArea, canvas) {
        this.coins = [];
        for (let i = 0; i < count; i++) {
            this.coins.push({
                x: Math.random() * (canvas.width - 20) + 10,
                y: Math.random() * (playArea.height - 20) + playArea.top + 10,
                width: 10,
                height: 10,
                collected: false,

                draw(ctx) {
                    ctx.fillStyle = '#ffff00';
                    ctx.beginPath();
                    ctx.arc(this.x + this.width / 2, this.y + this.height / 2, this.width / 2, 0, Math.PI * 2);
                    ctx.fill();

                    ctx.strokeStyle = '#ffcc00';
                    ctx.lineWidth = 2;
                    ctx.stroke();
                }
            });
        }
    },

    update(player) {
        for (let coin of this.coins) {
            if (coin.collected) continue;

            const dx = coin.x - player.x;
            const dy = coin.y - player.y;
            const distance = Math.sqrt(dx * dx + dy * dy);

            if (distance < 30) {
                coin.collected = true;
                player.addCoin(1);
            }
        }
    },

    draw(ctx) {
        for (let coin of this.coins) {
            if (!coin.collected) {
                coin.draw(ctx);
            }
        }
    },

    getCollectedCount() {
        return this.coins.filter(c => c.collected).length;
    }
};
const Game = {
    canvas: null,
    ctx: null,
    gameState: 'menu',
    wave: 1,
    enemies: [],
    running: true,
    bossDefeated: false,

    init() {
        this.canvas = document.getElementById('gameCanvas');
        this.ctx = this.canvas.getContext('2d');

        this.resizeCanvas();

        window.addEventListener('resize', () => {
            this.resizeCanvas();
        });

        window.addEventListener('orientationchange', () => {
            setTimeout(() => this.resizeCanvas(), 100);
        });

        if (window.visualViewport) {
            window.visualViewport.addEventListener('resize', () => this.resizeCanvas());
        }

        UI.createMenuHTML();
        UI.createShopHTML();
        UI.createGameOverHTML();
        UI.showMenu();

        this.loop();
    },

    resizeCanvas() {
        const viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
        this.canvas.width = window.innerWidth;
        this.canvas.height = viewportHeight;
        document.documentElement.style.setProperty('--app-height', `${viewportHeight}px`);
    },

    start() {
        this.gameState = 'playing';
        this.wave = 1;
        this.bossDefeated = false;
        UI.hideMenu();
        UI.hideShop();
        UI.hideGameOver();
        this.setupWave();
    },

    setupWave() {
        const playArea = this.getPlayArea();
        Player.init(this.canvas.width / 2, playArea.top + playArea.height / 2);
        this.enemies = [];

        if (this.wave === 1) {
            for (let i = 0; i < 3; i++) {
                const x = this.randomBetween(50, this.canvas.width - 50);
                const y = this.randomBetween(playArea.top + 30, playArea.bottom - 30);
                this.enemies.push(Enemy.create(x, y, 'slime'));
            }
            Map.generateCoins(5, playArea, this.canvas);
        } else if (this.wave === 2) {
            for (let i = 0; i < 5; i++) {
                const x = this.randomBetween(50, this.canvas.width - 50);
                const y = this.randomBetween(playArea.top + 30, playArea.bottom - 30);
                this.enemies.push(Enemy.create(x, y, 'slime'));
            }
            Map.generateCoins(8, playArea, this.canvas);
        } else if (this.wave === 3) {
            const x = this.canvas.width / 2;
            const y = playArea.top + playArea.height / 2;
            const boss = Enemy.create(x, y, 'boss');
            boss.maxHealth = 150;
            boss.health = 150;
            boss.width = 50;
            boss.height = 50;
            boss.speed = 1.5;
            boss.damage = 15;
            this.enemies.push(boss);
            Map.generateCoins(20, playArea, this.canvas);
        }
    },

    getPlayArea() {
        const top = Math.min(110, Math.max(80, this.canvas.height * 0.16));
        const bottom = Math.max(top + 160, this.canvas.height - 140);
        return { top, bottom, height: bottom - top };
    },

    randomBetween(min, max) {
        if (max <= min) return min;
        return Math.random() * (max - min) + min;
    },

    update() {
        if (this.gameState !== 'playing') return;

        Player.update(this.canvas, this.enemies);
        Map.update(Player);

        for (let enemy of this.enemies) {
            enemy.update(Player);
        }

        this.enemies = this.enemies.filter(e => e.isAlive());

        if (!Player.isAlive()) {
            this.gameState = 'gameOver';
            UI.showGameOver(false);
        }

        if (this.enemies.length === 0 && !this.bossDefeated) {
            if (this.wave === 3) {
                this.bossDefeated = true;
                this.gameState = 'victory';
                UI.showGameOver(true);
            } else {
                this.gameState = 'shop';
                UI.showShop();
            }
        }
    },

    draw() {
        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        Map.draw(this.ctx);

        for (let enemy of this.enemies) {
            enemy.draw(this.ctx);
        }

        Player.draw(this.ctx);

        UI.updateHUD(Player, this.wave);
    },

    shopAction(action) {
        switch (action) {
            case 'heal':
                if (Player.coins >= 30) {
                    Player.coins -= 30;
                    Player.heal(50);
                }
                break;
            case 'damage':
                if (Player.coins >= 50) {
                    Player.coins -= 50;
                    Player.damage += 10;
                }
                break;
            case 'health':
                if (Player.coins >= 40) {
                    Player.coins -= 40;
                    Player.maxHealth += 50;
                    Player.health = Player.maxHealth;
                }
                break;
            case 'next':
                this.wave++;
                this.gameState = 'playing';
                UI.hideShop();
                this.setupWave();
                break;
        }
    },

    loop() {
        this.update();
        this.draw();
        requestAnimationFrame(() => this.loop());
    }
};

window.addEventListener('DOMContentLoaded', () => {
    Game.init();
});

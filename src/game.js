const PLATFORM_BEFORE_WAVE = { 3: 1, 6: 2, 8: 3 };

const WAVES = [
    { spawns: [{ type: 'slime', count: 3 }], coins: 5 },
    { spawns: [{ type: 'slime', count: 3 }, { type: 'goblin', count: 2 }], coins: 7 },
    { spawns: [{ type: 'goblin', count: 5 }], coins: 8 },
    { spawns: [{ type: 'slime', count: 3 }, { type: 'brute', count: 2 }], coins: 10 },
    { spawns: [{ type: 'goblin', count: 5 }, { type: 'brute', count: 2 }], coins: 12 },
    { spawns: [{ type: 'slime', count: 4 }, { type: 'goblin', count: 4 }, { type: 'brute', count: 2 }], coins: 14 },
    { spawns: [{ type: 'brute', count: 4 }, { type: 'goblin', count: 4 }], coins: 16 },
    { spawns: [{ type: 'boss', count: 1 }], coins: 20, isBoss: true }
];

const Game = {
    canvas: null,
    ctx: null,
    gameState: 'menu',
    wave: 1,
    enemies: [],
    projectiles: [],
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
        UI.setAttackIcon('⚔️');
        UI.hideMenu();
        UI.hideShop();
        UI.hideGameOver();
        this.setupWave();
    },

    setupWave() {
        const playArea = this.getPlayArea();
        const config = WAVES[this.wave - 1];

        const spawnPoint = this.pickPlayerSpawn(playArea);
        Player.init(spawnPoint.x, spawnPoint.y);

        this.enemies = [];
        this.projectiles = [];

        const minEnemyDistance = Math.min(this.canvas.width, playArea.height) * 0.35;

        for (const group of config.spawns) {
            for (let i = 0; i < group.count; i++) {
                const pos = this.randomEnemySpot(spawnPoint, playArea, minEnemyDistance);
                this.enemies.push(Enemy.create(pos.x, pos.y, group.type));
            }
        }

        Map.generateCoins(config.coins, playArea, this.canvas);
    },

    pickPlayerSpawn(playArea) {
        const margin = 70;
        const corners = [
            { x: margin, y: playArea.top + margin },
            { x: this.canvas.width - margin, y: playArea.top + margin },
            { x: margin, y: playArea.bottom - margin },
            { x: this.canvas.width - margin, y: playArea.bottom - margin }
        ];
        return corners[Math.floor(Math.random() * corners.length)];
    },

    randomEnemySpot(spawnPoint, playArea, minDistance) {
        let best = null;
        let bestDist = -1;

        for (let attempt = 0; attempt < 12; attempt++) {
            const x = this.randomBetween(40, this.canvas.width - 40);
            const y = this.randomBetween(playArea.top + 30, playArea.bottom - 30);
            const dist = Math.hypot(x - spawnPoint.x, y - spawnPoint.y);

            if (dist >= minDistance) return { x, y };
            if (dist > bestDist) {
                bestDist = dist;
                best = { x, y };
            }
        }

        return best;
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

    spawnProjectile(x, y, vx, vy, damage) {
        this.projectiles.push({ x, y, vx, vy, damage, radius: 5, age: 0, maxAge: 1.4 });
    },

    updateProjectiles() {
        for (const p of this.projectiles) {
            p.x += p.vx;
            p.y += p.vy;
            p.age += 1 / 60;
        }

        this.projectiles = this.projectiles.filter((p) => {
            if (p.age >= p.maxAge) return false;
            if (p.x < -20 || p.x > this.canvas.width + 20 || p.y < -20 || p.y > this.canvas.height + 20) return false;

            for (const enemy of this.enemies) {
                const ex = enemy.x + enemy.width / 2;
                const ey = enemy.y + enemy.height / 2;
                const hitRadius = enemy.width / 2 + p.radius;

                if (Math.hypot(p.x - ex, p.y - ey) < hitRadius) {
                    enemy.takeDamage(p.damage);
                    return false;
                }
            }

            return true;
        });
    },

    update() {
        if (this.gameState === 'platform') {
            Platformer.update(this.canvas);

            if (!Player.isAlive()) {
                this.gameState = 'gameOver';
                UI.showGameOver(false);
            } else if (Platformer.completed) {
                Platformer.active = false;
                this.gameState = 'playing';
                UI.setAttackIcon('⚔️');
                this.setupWave();
            }
            return;
        }

        if (this.gameState !== 'playing') return;

        Player.update(this.canvas, this.enemies);
        Map.update(Player);
        this.updateProjectiles();

        for (let enemy of this.enemies) {
            enemy.update(Player);
        }

        this.enemies = this.enemies.filter(e => e.isAlive());

        if (!Player.isAlive()) {
            this.gameState = 'gameOver';
            UI.showGameOver(false);
        }

        if (this.enemies.length === 0 && !this.bossDefeated) {
            if (this.wave === WAVES.length) {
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
        if (this.gameState === 'platform') {
            Platformer.draw(this.ctx, this.canvas);
            UI.updateHUD(Player, this.wave, WAVES.length);
            return;
        }

        this.ctx.fillStyle = '#1a1a1a';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        Map.draw(this.ctx);

        for (const p of this.projectiles) {
            this.ctx.fillStyle = '#fff176';
            this.ctx.beginPath();
            this.ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
            this.ctx.fill();
        }

        for (let enemy of this.enemies) {
            enemy.draw(this.ctx);
        }

        Player.draw(this.ctx);

        UI.updateHUD(Player, this.wave, WAVES.length);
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
                UI.hideShop();

                if (PLATFORM_BEFORE_WAVE[this.wave] && Platformer.startForWave(this.canvas, PLATFORM_BEFORE_WAVE[this.wave])) {
                    this.gameState = 'platform';
                    UI.setAttackIcon('⬆️');
                } else {
                    this.gameState = 'playing';
                    this.setupWave();
                }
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

const UI = {
    hudInitialized: false,

    showMenu() {
        const menu = document.getElementById('menu');
        if (menu) menu.classList.remove('hidden');
    },

    hideMenu() {
        const menu = document.getElementById('menu');
        if (menu) menu.classList.add('hidden');
    },

    showShop() {
        const shop = document.getElementById('shop');
        if (shop) shop.classList.remove('hidden');
    },

    hideShop() {
        const shop = document.getElementById('shop');
        if (shop) shop.classList.add('hidden');
    },

    showGameOver(won = false) {
        const gameOver = document.getElementById('gameOver');
        if (gameOver) {
            gameOver.classList.remove('hidden');
            const title = gameOver.querySelector('h2');
            if (title) {
                title.textContent = won ? '🎉 VITÓRIA! 🎉' : '💀 GAME OVER 💀';
                title.style.color = won ? '#00ff00' : '#ff0000';
            }
        }
    },

    hideGameOver() {
        const gameOver = document.getElementById('gameOver');
        if (gameOver) gameOver.classList.add('hidden');
    },

    updateHUD(player, wave, totalWaves) {
        const container = document.getElementById('ui-container');
        const waveLabel = totalWaves ? `${wave}/${totalWaves}` : `${wave}`;

        if (!this.hudInitialized) {
            const healthPercent = (player.health / player.maxHealth) * 100;
            let hud = container.querySelector('.hud');
            if (!hud) {
                hud = document.createElement('div');
                hud.className = 'hud';
                container.appendChild(hud);
            }
            hud.innerHTML = `
                <div class="health-bar">
                    <span>❤️</span>
                    <div class="bar">
                        <div class="bar-fill" id="hpBar" style="width: ${healthPercent}%"></div>
                    </div>
                    <span id="hpText">${Math.ceil(player.health)}/${player.maxHealth}</span>
                </div>
                <div class="stats">
                    <div class="stat-item">
                        <div class="stat-label">💰</div>
                        <div class="stat-value" id="coinsValue">${player.coins}</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Fase</div>
                        <div class="stat-value" id="waveValue">${waveLabel}</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">⚔️</div>
                        <div class="stat-value" id="damageValue">${player.damage}</div>
                    </div>
                </div>
            `;
            this.hudInitialized = true;
        } else {
            // Atualizar apenas os valores
            const healthPercent = (player.health / player.maxHealth) * 100;
            const hpBar = document.getElementById('hpBar');
            const hpText = document.getElementById('hpText');
            const coinsValue = document.getElementById('coinsValue');
            const waveValue = document.getElementById('waveValue');
            const damageValue = document.getElementById('damageValue');

            if (hpBar) hpBar.style.width = healthPercent + '%';
            if (hpText) hpText.textContent = Math.ceil(player.health) + '/' + player.maxHealth;
            if (coinsValue) coinsValue.textContent = player.coins;
            if (waveValue) waveValue.textContent = waveLabel;
            if (damageValue) damageValue.textContent = player.damage;
        }
    },

    createMenuHTML() {
        const container = document.getElementById('ui-container');
        if (!container.querySelector('#menu')) {
            const menu = document.createElement('div');
            menu.id = 'menu';
            menu.innerHTML = `
                <h1>🏰 DUNGEON DASH 🏰</h1>
                <p class="menu-subtitle">Criado por André e Tom</p>
                <button onclick="Game.start()">INICIAR</button>
            `;
            container.appendChild(menu);
        }
    },

    createShopHTML() {
        const container = document.getElementById('ui-container');
        if (!container.querySelector('#shop')) {
            const shop = document.createElement('div');
            shop.id = 'shop';
            shop.classList.add('hidden');
            shop.innerHTML = `
                <h2>💎 LOJA 💎</h2>
                <div class="shop-items">
                    <div class="shop-item" onclick="Game.shopAction('heal')">🩹 Curar (+50 HP) - 30 💰</div>
                    <div class="shop-item" onclick="Game.shopAction('damage')">⚔️ +10 Dano - 50 💰</div>
                    <div class="shop-item" onclick="Game.shopAction('health')">❤️ +50 HP Máx - 40 💰</div>
                    <div class="shop-item" onclick="Game.shopAction('next')">➡️ PRÓXIMA FASE</div>
                </div>
            `;
            container.appendChild(shop);
        }
    },

    setAttackIcon(icon) {
        const btn = document.getElementById('attack-button');
        if (btn) btn.textContent = icon;
    },

    createGameOverHTML() {
        const container = document.getElementById('ui-container');
        if (!container.querySelector('#gameOver')) {
            const gameOver = document.createElement('div');
            gameOver.id = 'gameOver';
            gameOver.classList.add('hidden');
            gameOver.innerHTML = `
                <h2>GAME OVER</h2>
                <button onclick="location.reload()">Recomeçar</button>
            `;
            container.appendChild(gameOver);
        }
    }
};

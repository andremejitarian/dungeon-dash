const UI = {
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

    updateHUD(player, wave) {
        const container = document.getElementById('ui-container');
        const healthPercent = (player.health / player.maxHealth) * 100;

        container.innerHTML = `
            <div class="hud">
                <div class="health-bar">
                    <span>❤️ HP</span>
                    <div class="bar">
                        <div class="bar-fill" style="width: ${healthPercent}%"></div>
                    </div>
                    <span>${Math.ceil(player.health)}/${player.maxHealth}</span>
                </div>
                <div class="stats">
                    <div class="stat-item">
                        <div class="stat-label">Moedas</div>
                        <div class="stat-value">💰 ${player.coins}</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Fase</div>
                        <div class="stat-value">${wave}</div>
                    </div>
                    <div class="stat-item">
                        <div class="stat-label">Dano</div>
                        <div class="stat-value">⚔️ ${player.damage}</div>
                    </div>
                </div>
            </div>
        `;
    },

    createMenuHTML() {
        const container = document.getElementById('ui-container');
        if (!container.querySelector('#menu')) {
            const menu = document.createElement('div');
            menu.id = 'menu';
            menu.innerHTML = `
                <h1>🏰 DUNGEON DASH 🏰</h1>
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
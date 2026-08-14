// ===========================================
// GAME.JS - Logic game chính (v2)
// ===========================================

const GameState = {
    LOADING: 'loading',
    MENU: 'menu',
    PLAYING: 'playing',
    PAUSED: 'paused',
    GAME_OVER: 'gameover',
    ERROR: 'error'
};

class Game {
    constructor() {
        this.video = document.getElementById('webcam');
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        // Modules
        this.handTracker = null;
        this.background = new BackgroundRenderer();
        
        // State
        this.state = GameState.LOADING;
        this.mode = 'classic';  // chế độ chơi
        this.modeConfig = CONFIG.GAME_MODES.classic;
        
        // Game data
        this.score = 0;
        this.lives = CONFIG.GAME.MAX_LIVES;
        this.combo = 0;
        this.lastSliceTime = 0;
        
        // Stats trong trận
        this.gameStats = this.resetGameStats();
        
        // Time
        this.gameStartTime = 0;
        this.gameTimeRemaining = 0;
        this.lastSpawnTime = 0;
        this.lastDifficultyRamp = 0;
        
        // Multiplier effects
        this.scoreMultiplier = 1;
        this.scoreMultiplierEnd = 0;
        
        // Entities
        this.fruits = [];
        this.particles = new ParticleSystem();
        this.textEffects = new TextEffectSystem();
        this.handTrail = new HandTrailEffect();
        this.flash = new FlashEffect();
        this.screenShake = new ScreenShake();
        this.slowMotion = new SlowMotionEffect();
        
        // Animation
        this.animationFrameId = null;
        this.lastUpdateTime = 0;
        
        // Settings reference
        this.applySettings();
        Settings.onChange(() => this.applySettings());
        
        this.setupCanvas();
        window.addEventListener('resize', () => this.setupCanvas());
    }

    /**
     * Reset stats trong trận
     */
    resetGameStats() {
        return {
            fruitsSliced: 0,
            bombsHit: 0,
            criticals: 0,
            specialFruits: 0,
            highestCombo: 0,
            fruitTypesSliced: new Set(),
            startTime: 0
        };
    }

    /**
     * Áp dụng settings
     */
    applySettings() {
        this.handTrail.setSkin(Settings.get('trailSkin') || 'default');
        this.background.setTheme(Settings.get('background') || 'webcam');
        GameAudio.applySettings(Settings.getAll());
    }

    setupCanvas() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
        if (this.handTracker) {
            this.handTracker.updateCanvasSize(this.canvas.width, this.canvas.height);
        }
    }

    async initialize() {
        try {
            this.updateLoadingText('Đang tải mô hình AI...');
            
            this.handTracker = new HandTracker(
                this.video,
                this.canvas.width,
                this.canvas.height
            );
            
            await this.handTracker.initialize();
            
            this.updateLoadingText('Đang khởi động camera...');
            await this.handTracker.startCamera();
            
            this.handTracker.onResults((hands, trails) => {
                this.handTrail.updateFromTracker(trails);
            });
            
            this.showScreen('menu-screen');
            this.state = GameState.MENU;
            
            this.updateMenuStats();
            
            // Render menu loop để vẽ background động
            this.startMenuLoop();
            
            return true;
        } catch (error) {
            console.error('Lỗi khởi tạo game:', error);
            this.showError(error.message);
            return false;
        }
    }

    /**
     * Render loop cho menu (để background động)
     */
    startMenuLoop() {
        const loop = () => {
            if (this.state === GameState.MENU) {
                this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
                this.background.render(this.ctx, this.canvas.width, this.canvas.height);
            }
            requestAnimationFrame(loop);
        };
        loop();
    }

    /**
     * Cập nhật stats trong menu
     */
    updateMenuStats() {
        const highScore = Utils.getHighScore();
        const elem = document.getElementById('high-score-value');
        if (elem) elem.textContent = highScore;
        
        // Achievement progress
        const achElem = document.getElementById('ach-progress');
        if (achElem) {
            const unlocked = Achievements.getUnlockedCount();
            const total = Achievements.getTotalCount();
            achElem.textContent = `${unlocked}/${total}`;
        }
    }

    updateLoadingText(text) {
        const elem = document.getElementById('loading-text');
        if (elem) elem.textContent = text;
    }

    showError(message) {
        document.getElementById('error-message').textContent = message;
        this.showScreen('error-screen');
        this.state = GameState.ERROR;
    }

    showScreen(screenId) {
        document.querySelectorAll('.screen').forEach(s => s.classList.add('hidden'));
        const screen = document.getElementById(screenId);
        if (screen) screen.classList.remove('hidden');
    }

    /**
     * Bắt đầu game
     */
    startGame(mode = 'classic') {
        this.mode = mode;
        this.modeConfig = CONFIG.GAME_MODES[mode] || CONFIG.GAME_MODES.classic;
        
        // Reset state
        this.score = 0;
        this.lives = Settings.get('maxLives') || CONFIG.GAME.MAX_LIVES;
        this.combo = 0;
        this.lastSliceTime = 0;
        this.fruits = [];
        this.particles.clear();
        this.textEffects.clear();
        this.scoreMultiplier = 1;
        this.scoreMultiplierEnd = 0;
        
        this.gameStats = this.resetGameStats();
        this.gameStats.startTime = performance.now();
        this.gameStartTime = performance.now();
        this.lastSpawnTime = performance.now();
        this.lastDifficultyRamp = performance.now();
        
        // Survival mode reset
        this.currentSpeedMultiplier = 1;
        
        // Time Attack
        if (this.modeConfig.hasTimer) {
            this.gameTimeRemaining = this.modeConfig.duration;
        }
        
        // UI setup
        this.setupGameUI();
        this.updateHUD();
        this.showScreen('game-screen');
        this.state = GameState.PLAYING;
        
        // Track stats
        Achievements.addModePlayed(mode);
        
        // Start music
        GameAudio.init();
        GameAudio.playGameStart();
        setTimeout(() => {
            if (this.state === GameState.PLAYING && Settings.get('musicEnabled')) {
                GameAudio.playMusic(mode);
            }
        }, 1000);
        
        this.lastUpdateTime = performance.now();
        this.gameLoop();
    }

    /**
     * Setup UI HUD theo mode
     */
    setupGameUI() {
        const livesContainer = document.getElementById('lives-container');
        const timerContainer = document.getElementById('timer-container');
        
        if (this.modeConfig.hasLives) {
            livesContainer.style.display = 'flex';
        } else {
            livesContainer.style.display = 'none';
        }
        
        if (this.modeConfig.hasTimer) {
            timerContainer.style.display = 'flex';
        } else {
            timerContainer.style.display = 'none';
        }
        
        // Mode label
        const modeLabel = document.getElementById('mode-label');
        if (modeLabel) {
            modeLabel.textContent = `${this.modeConfig.icon} ${this.modeConfig.name}`;
        }
    }

    pause() {
        if (this.state !== GameState.PLAYING) return;
        this.state = GameState.PAUSED;
        document.getElementById('pause-screen').classList.remove('hidden');
        GameAudio.stopMusic();
    }

    resume() {
        if (this.state !== GameState.PAUSED) return;
        this.state = GameState.PLAYING;
        document.getElementById('pause-screen').classList.add('hidden');
        this.lastUpdateTime = performance.now();
        this.lastSpawnTime = performance.now();
        if (Settings.get('musicEnabled')) {
            GameAudio.playMusic(this.mode);
        }
    }

    quitToMenu() {
        this.state = GameState.MENU;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
        GameAudio.stopMusic();
        this.showScreen('menu-screen');
        this.updateMenuStats();
    }

    /**
     * Game over
     */
    gameOver() {
        this.state = GameState.GAME_OVER;
        if (this.animationFrameId) {
            cancelAnimationFrame(this.animationFrameId);
        }
        
        GameAudio.stopMusic();
        GameAudio.playGameOver();
        
        // Save stats
        this.saveGameStats();
        
        // Update final score display
        document.getElementById('final-score').textContent = this.score;
        
        // Stats
        const playTime = (performance.now() - this.gameStats.startTime) / 1000;
        document.getElementById('stat-fruits').textContent = this.gameStats.fruitsSliced;
        document.getElementById('stat-combo').textContent = this.gameStats.highestCombo;
        document.getElementById('stat-criticals').textContent = this.gameStats.criticals;
        document.getElementById('stat-time').textContent = Math.floor(playTime) + 's';
        
        // High score check
        const isNewRecord = Utils.saveHighScore(this.score);
        document.getElementById('new-record').classList.toggle('hidden', !isNewRecord);
        
        this.showScreen('gameover-screen');
    }

    /**
     * Save stats về Achievements
     */
    saveGameStats() {
        Achievements.updateStats({
            totalFruitsSliced: this.gameStats.fruitsSliced,
            totalBombsHit: this.gameStats.bombsHit,
            totalCriticals: this.gameStats.criticals,
            totalSpecialFruits: this.gameStats.specialFruits,
            highestCombo: this.gameStats.highestCombo,
            highestSingleGameScore: this.score,
            totalGamesPlayed: 1
        });
        
        if (this.mode === 'timeAttack') {
            Achievements.updateStats({ highestTimeAttackScore: this.score });
        }
        if (this.mode === 'survival') {
            const survivalTime = performance.now() - this.gameStats.startTime;
            Achievements.updateStats({ longestSurvival: survivalTime });
        }
        if (this.gameStats.bombsHit === 0 && this.gameStats.fruitsSliced > 20) {
            Achievements.updateStats({ completedNoBombGames: 1 });
        }
        if (this.gameStats.fruitTypesSliced.size >= 8) {
            Achievements.updateStats({ allFruitsInOneGame: 8 });
        }
    }

    /**
     * Spawn trái cây
     */
    spawnFruit() {
        // Lấy config dựa trên settings hoặc mode
        const maxFruits = this.getMaxFruitsAlive();
        const aliveCount = this.fruits.filter(f => f.alive).length;
        if (aliveCount >= maxFruits) return;
        
        const speedMult = this.getSpeedMultiplier();
        let fruit;
        
        // Quyết định loại trái cây
        const bombChance = this.getBombChance();
        const isBomb = this.modeConfig.hasBomb && Math.random() < bombChance;
        
        if (isBomb) {
            fruit = new Bomb(this.canvas.width, this.canvas.height, speedMult);
        } else {
            // Có thể là special fruit
            const specialChance = this.modeConfig.spawnSpecials ? 
                CONFIG.SPECIAL_FRUITS.SPAWN_CHANCE : 0;
            const isSpecial = Math.random() < specialChance;
            
            if (isSpecial) {
                fruit = new SpecialFruit(this.canvas.width, this.canvas.height, speedMult);
            } else {
                fruit = new Fruit(this.canvas.width, this.canvas.height, speedMult);
            }
        }
        
        this.fruits.push(fruit);
    }

    /**
     * Lấy số trái cây tối đa cùng lúc
     */
    getMaxFruitsAlive() {
        const baseMax = 5;
        if (this.mode === 'bombStorm') return 8;
        if (this.mode === 'survival') {
            return Math.min(10, baseMax + Math.floor(this.currentSpeedMultiplier - 1));
        }
        return baseMax;
    }

    /**
     * Lấy spawn interval
     */
    getSpawnInterval() {
        const baseInterval = Settings.get('spawnInterval') || 1000;
        
        if (this.mode === 'zen') return baseInterval * 1.3;
        if (this.mode === 'survival') {
            return Math.max(300, baseInterval / this.currentSpeedMultiplier);
        }
        return baseInterval;
    }

    /**
     * Lấy bomb chance
     */
    getBombChance() {
        const base = Settings.get('bombChance') || 0.15;
        if (this.mode === 'bombStorm') return Math.min(0.7, base * (this.modeConfig.bombMultiplier || 1));
        if (this.mode === 'zen') return 0;
        return base;
    }

    /**
     * Lấy speed multiplier
     */
    getSpeedMultiplier() {
        const base = Settings.get('fruitSpeed') || 1.0;
        if (this.modeConfig.slowSpeed) return base * 0.7;
        if (this.mode === 'survival') return base * this.currentSpeedMultiplier;
        return base;
    }

    /**
     * Xử lý chém
     */
    handleSlice(collision) {
        const fruit = collision.fruit;
        const now = performance.now();
        
        if (fruit.isBomb()) {
            this.handleBombHit(collision);
            return;
        }
        
        // Particle effect
        if (Settings.get('particleEffects')) {
            this.particles.createSliceEffect(
                collision.position.x,
                collision.position.y,
                fruit.fruitType.color
            );
        }
        
        // Combo
        if (now - this.lastSliceTime < (Settings.get('comboTime') || 800)) {
            this.combo++;
        } else {
            this.combo = 1;
        }
        this.lastSliceTime = now;
        this.gameStats.highestCombo = Math.max(this.gameStats.highestCombo, this.combo);
        
        // Critical hit detection
        const isCritical = Settings.get('criticalEnabled') && 
            collision.velocity > CONFIG.SLICE.CRITICAL_VELOCITY;
        
        // Tính điểm
        let points = fruit.points;
        if (this.combo > 1) {
            points = Math.round(points * (1 + (this.combo - 1) * 0.5));
        }
        if (isCritical) {
            points = Math.round(points * CONFIG.GAME.CRITICAL_BONUS);
            this.gameStats.criticals++;
        }
        if (this.scoreMultiplier > 1) {
            points = Math.round(points * this.scoreMultiplier);
        }
        this.score += points;
        
        // Stats
        this.gameStats.fruitsSliced++;
        this.gameStats.fruitTypesSliced.add(fruit.fruitType.name);
        
        // Special fruit
        if (fruit.isSpecial()) {
            this.gameStats.specialFruits++;
            this.handleSpecialEffect(fruit);
        }
        
        // Visual: text điểm
        this.textEffects.add(
            collision.position.x,
            collision.position.y - 30,
            `+${points}`,
            isCritical ? '#ff00ff' : '#ffd700',
            isCritical ? 42 : 32
        );
        
        // Critical effect
        if (isCritical) {
            this.textEffects.add(
                collision.position.x,
                collision.position.y - 80,
                'CRITICAL!',
                '#ff00ff',
                36
            );
            if (Settings.get('screenShake')) {
                this.screenShake.shake(8, 200);
            }
            GameAudio.playCritical();
        }
        
        // Combo text
        if (this.combo > 1) {
            this.textEffects.add(
                collision.position.x,
                collision.position.y - 70,
                `Combo x${this.combo}!`,
                '#ff6b6b',
                28
            );
            GameAudio.playCombo(Math.min(this.combo, 8));
        } else {
            GameAudio.playSlice();
        }
        
        this.updateHUD();
    }

    /**
     * Xử lý hiệu ứng special fruit
     */
    handleSpecialEffect(fruit) {
        const effect = fruit.specialEffect;
        const duration = fruit.effectDuration || 3000;
        const x = fruit.x;
        const y = fruit.y;
        
        switch (effect) {
            case 'slowmo':
                this.slowMotion.activate(duration);
                GameAudio.playSlowmo();
                this.textEffects.add(x, y - 120, '🐌 SLOW MOTION!', '#74b9ff', 32);
                break;
                
            case 'freeze':
                // Đóng băng tất cả trái cây hiện có
                this.fruits.forEach(f => {
                    if (f.alive && !f.sliced && !f.isBomb()) {
                        f.freeze(duration);
                    }
                });
                this.flash.flash('#74b9ff', 0.5);
                GameAudio.playFreeze();
                this.textEffects.add(x, y - 120, '❄️ FREEZE!', '#74b9ff', 32);
                break;
                
            case 'doublescore':
                this.scoreMultiplier = 2;
                this.scoreMultiplierEnd = performance.now() + duration;
                GameAudio.playSpecial('doublescore');
                this.textEffects.add(x, y - 120, '⭐ X2 SCORE!', '#fdcb6e', 32);
                break;
                
            case 'heal':
                if (this.modeConfig.hasLives && this.lives < (Settings.get('maxLives') || 3)) {
                    this.lives++;
                    GameAudio.playHeal();
                    this.textEffects.add(x, y - 120, '❤️ +1 LIFE!', '#ff7675', 32);
                } else {
                    // Nếu đã max lives, cho điểm thưởng
                    this.score += 50;
                    GameAudio.playHeal();
                    this.textEffects.add(x, y - 120, '❤️ +50 BONUS!', '#ff7675', 32);
                }
                break;
                
            case 'none':
                // Diamond - chỉ điểm
                GameAudio.playSpecial('none');
                this.textEffects.add(x, y - 120, '💎 BONUS!', '#a29bfe', 32);
                break;
        }
    }

    /**
     * Xử lý chạm bom
     */
    handleBombHit(collision) {
        if (Settings.get('particleEffects')) {
            this.particles.createExplosion(collision.position.x, collision.position.y);
        }
        this.flash.flash('#ff0000', 0.6);
        if (Settings.get('screenShake')) {
            this.screenShake.shake(15, 400);
        }
        GameAudio.playBomb();
        
        this.score = Math.max(0, this.score - CONFIG.BOMB.PENALTY);
        this.gameStats.bombsHit++;
        
        if (this.modeConfig.hasLives) {
            this.lives--;
        }
        
        this.textEffects.add(
            collision.position.x,
            collision.position.y - 30,
            `-${CONFIG.BOMB.PENALTY}`,
            '#ff0000',
            36
        );
        
        this.combo = 0;
        this.updateHUD();
        
        if (this.modeConfig.hasLives && this.lives <= 0) {
            setTimeout(() => this.gameOver(), 500);
        }
    }

    /**
     * Xử lý trái cây rơi
     */
    handleMissedFruit(fruit) {
        if (fruit.isBomb()) return;
        
        // Zen mode không trừ mạng
        if (!this.modeConfig.hasLives) return;
        
        this.lives--;
        this.combo = 0;
        GameAudio.playMiss();
        this.updateHUD();
        
        if (this.lives <= 0) {
            this.gameOver();
        }
    }

    /**
     * Cập nhật HUD
     */
    updateHUD() {
        document.getElementById('score').textContent = this.score;
        
        if (this.modeConfig.hasLives) {
            const maxLives = Settings.get('maxLives') || CONFIG.GAME.MAX_LIVES;
            const heartsText = '❤️'.repeat(Math.max(0, this.lives)) + 
                              '🖤'.repeat(Math.max(0, maxLives - this.lives));
            document.getElementById('lives').textContent = heartsText;
        }
        
        document.getElementById('combo').textContent = `x${Math.max(1, this.combo)}`;
        
        // Score multiplier indicator
        const multIndicator = document.getElementById('multiplier-indicator');
        if (multIndicator) {
            if (this.scoreMultiplier > 1) {
                multIndicator.textContent = `x${this.scoreMultiplier} SCORE`;
                multIndicator.style.display = 'block';
            } else {
                multIndicator.style.display = 'none';
            }
        }
    }

    /**
     * Update logic
     */
    update(deltaTime) {
        if (this.state !== GameState.PLAYING) return;
        
        const now = performance.now();
        const timeMultiplier = this.slowMotion.getTimeMultiplier();
        
        // Update slow motion
        this.slowMotion.update(deltaTime);
        
        // Update screen shake
        this.screenShake.update(deltaTime);
        
        // Score multiplier expiration
        if (this.scoreMultiplier > 1 && now > this.scoreMultiplierEnd) {
            this.scoreMultiplier = 1;
            this.updateHUD();
        }
        
        // Difficulty ramp cho Survival
        if (this.modeConfig.difficultyRamp) {
            if (now - this.lastDifficultyRamp > this.modeConfig.rampInterval) {
                this.currentSpeedMultiplier = Math.min(2.5, this.currentSpeedMultiplier + 0.15);
                this.lastDifficultyRamp = now;
                this.textEffects.add(
                    this.canvas.width / 2,
                    this.canvas.height / 2,
                    '⚡ TỐC ĐỘ TĂNG!',
                    '#ff6b6b',
                    40
                );
            }
        }
        
        // Time Attack countdown
        if (this.modeConfig.hasTimer) {
            this.gameTimeRemaining = this.modeConfig.duration - (now - this.gameStartTime);
            this.updateTimerUI();
            if (this.gameTimeRemaining <= 0) {
                this.gameOver();
                return;
            }
        }
        
        // Spawn
        const spawnInterval = this.getSpawnInterval();
        if (now - this.lastSpawnTime > spawnInterval) {
            this.spawnFruit();
            this.lastSpawnTime = now;
        }
        
        // Update fruits với time multiplier (slow motion)
        this.fruits.forEach(f => f.update(timeMultiplier));
        
        // Phát hiện chém
        const collisions = CollisionDetector.checkAllCollisions(
            this.handTracker,
            this.fruits.filter(f => f.alive && !f.sliced)
        );
        collisions.forEach(c => this.handleSlice(c));
        
        // Trái cây bị mất
        this.fruits.forEach(f => {
            if (!f.alive && !f.sliced && !f.missed) {
                f.missed = true;
                this.handleMissedFruit(f);
            }
        });
        
        // Cleanup
        this.fruits = this.fruits.filter(f => f.alive);
        
        // Update effects
        this.particles.update();
        this.textEffects.update();
        this.flash.update();
        
        // Reset combo
        if (this.combo > 0 && now - this.lastSliceTime > (Settings.get('comboTime') || 800)) {
            this.combo = 0;
            this.updateHUD();
        }
    }

    /**
     * Cập nhật timer UI
     */
    updateTimerUI() {
        const seconds = Math.max(0, Math.ceil(this.gameTimeRemaining / 1000));
        const elem = document.getElementById('timer');
        if (elem) {
            elem.textContent = seconds + 's';
            // Đỏ khi sắp hết
            if (seconds <= 10) {
                elem.style.color = '#ff0000';
            } else {
                elem.style.color = '';
            }
        }
    }

    /**
     * Render
     */
    render() {
        const ctx = this.ctx;
        
        // Clear
        ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
        
        // Apply screen shake
        this.screenShake.apply(ctx);
        
        // Background
        this.background.render(ctx, this.canvas.width, this.canvas.height);
        
        if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
            // Trái cây
            this.fruits.forEach(f => f.draw(ctx));
            
            // Particles
            if (Settings.get('particleEffects')) {
                this.particles.draw(ctx);
            }
            
            // Text effects
            this.textEffects.draw(ctx);
            
            // Hand trail
            if (Settings.get('showHandTrail')) {
                this.handTrail.draw(ctx);
            }
            
            // Flash
            this.flash.draw(ctx, this.canvas.width, this.canvas.height);
            
            // Slow motion overlay
            this.slowMotion.draw(ctx, this.canvas.width, this.canvas.height);
        }
        
        this.screenShake.restore(ctx);
        
        // FPS counter
        const fpsElem = document.getElementById('fps-counter');
        if (fpsElem) {
            if (Settings.get('showFPS') && this.handTracker) {
                fpsElem.textContent = `FPS: ${this.handTracker.getFPS()}`;
                fpsElem.style.display = 'block';
            } else {
                fpsElem.style.display = 'none';
            }
        }
    }

    gameLoop() {
        const now = performance.now();
        const deltaTime = now - this.lastUpdateTime;
        this.lastUpdateTime = now;
        
        this.update(deltaTime);
        this.render();
        
        if (this.state === GameState.PLAYING || this.state === GameState.PAUSED) {
            this.animationFrameId = requestAnimationFrame(() => this.gameLoop());
        }
    }
}

if (typeof window !== 'undefined') {
    window.Game = Game;
    window.GameState = GameState;
}

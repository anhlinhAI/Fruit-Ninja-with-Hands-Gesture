// ===========================================
// UI.JS - Quản lý các màn hình UI
// ===========================================

class UIManager {
    constructor() {
        this.currentTab = 'audio';
    }

    /**
     * Khởi tạo toàn bộ UI
     */
    init() {
        this.renderModeGrid();
        this.renderSkinGrid();
        this.renderBackgroundGrid();
        this.renderAchievementsGrid();
        this.setupSettingsListeners();
        this.setupTabs();
        this.loadSettingsToUI();
    }

    /**
     * Render lưới chế độ chơi
     */
    renderModeGrid() {
        const grid = document.getElementById('mode-grid');
        if (!grid) return;
        
        grid.innerHTML = '';
        for (const [key, mode] of Object.entries(CONFIG.GAME_MODES)) {
            const card = document.createElement('div');
            card.className = 'mode-card';
            card.dataset.mode = key;
            card.innerHTML = `
                <div class="mode-icon">${mode.icon}</div>
                <div class="mode-name">${mode.name}</div>
                <div class="mode-desc">${mode.description}</div>
                <button class="play-mode-btn" data-mode="${key}">Chơi</button>
            `;
            grid.appendChild(card);
        }
        
        // Click handlers
        grid.querySelectorAll('.play-mode-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                e.stopPropagation();
                const mode = btn.dataset.mode;
                GameAudio.playClick();
                if (window.startGame) window.startGame(mode);
            });
        });
        
        grid.querySelectorAll('.mode-card').forEach(card => {
            card.addEventListener('mouseenter', () => GameAudio.playHover());
        });
    }

    /**
     * Render lưới skin trail
     */
    renderSkinGrid() {
        const grid = document.getElementById('skin-grid');
        if (!grid) return;
        
        const currentSkin = Settings.get('trailSkin') || 'default';
        grid.innerHTML = '';
        
        for (const [key, skin] of Object.entries(CONFIG.HAND_TRAIL_SKINS)) {
            const card = document.createElement('div');
            card.className = 'skin-card' + (key === currentSkin ? ' active' : '');
            card.dataset.skin = key;
            card.innerHTML = `
                <div class="skin-icon">${skin.icon}</div>
                <div class="skin-name">${skin.name}</div>
                <div class="skin-desc">${skin.description}</div>
                ${key === currentSkin ? '<div class="active-badge">✓ Đang dùng</div>' : ''}
            `;
            grid.appendChild(card);
        }
        
        grid.querySelectorAll('.skin-card').forEach(card => {
            card.addEventListener('click', () => {
                const skin = card.dataset.skin;
                Settings.set('trailSkin', skin);
                GameAudio.playClick();
                this.renderSkinGrid();
            });
            card.addEventListener('mouseenter', () => GameAudio.playHover());
        });
    }

    /**
     * Render lưới background
     */
    renderBackgroundGrid() {
        const grid = document.getElementById('background-grid');
        if (!grid) return;
        
        const currentBg = Settings.get('background') || 'webcam';
        grid.innerHTML = '';
        
        for (const [key, bg] of Object.entries(CONFIG.BACKGROUNDS)) {
            const card = document.createElement('div');
            card.className = 'bg-card' + (key === currentBg ? ' active' : '');
            card.dataset.bg = key;
            card.innerHTML = `
                <div class="bg-icon">${bg.icon}</div>
                <div class="bg-name">${bg.name}</div>
                <div class="bg-desc">${bg.description}</div>
                ${key === currentBg ? '<div class="active-badge">✓ Đang dùng</div>' : ''}
            `;
            grid.appendChild(card);
        }
        
        grid.querySelectorAll('.bg-card').forEach(card => {
            card.addEventListener('click', () => {
                const bg = card.dataset.bg;
                Settings.set('background', bg);
                GameAudio.playClick();
                this.renderBackgroundGrid();
            });
            card.addEventListener('mouseenter', () => GameAudio.playHover());
        });
    }

    /**
     * Render lưới achievements
     */
    renderAchievementsGrid() {
        const grid = document.getElementById('achievements-grid');
        if (!grid) return;
        
        const list = Achievements.getAchievementList();
        grid.innerHTML = '';
        
        list.forEach(ach => {
            const card = document.createElement('div');
            card.className = 'ach-card' + (ach.unlocked ? ' unlocked' : ' locked');
            
            const progressPercent = Math.round(ach.progress * 100);
            
            card.innerHTML = `
                <div class="ach-card-icon">${ach.unlocked ? ach.icon : '🔒'}</div>
                <div class="ach-card-info">
                    <div class="ach-card-name">${ach.name}</div>
                    <div class="ach-card-desc">${ach.description}</div>
                    ${!ach.unlocked && ach.progress > 0 ? `
                        <div class="ach-progress-bar">
                            <div class="ach-progress-fill" style="width: ${progressPercent}%"></div>
                        </div>
                    ` : ''}
                </div>
                ${ach.unlocked ? '<div class="ach-check">✓</div>' : ''}
            `;
            grid.appendChild(card);
        });
        
        // Update count
        const countElem = document.getElementById('ach-count');
        if (countElem) {
            countElem.textContent = `${Achievements.getUnlockedCount()}/${Achievements.getTotalCount()}`;
        }
        
        const progressElem = document.getElementById('ach-progress');
        if (progressElem) {
            progressElem.textContent = `${Achievements.getUnlockedCount()}/${Achievements.getTotalCount()}`;
        }
    }

    /**
     * Setup tabs trong settings
     */
    setupTabs() {
        document.querySelectorAll('.tab-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const tab = btn.dataset.tab;
                
                document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
                document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
                
                btn.classList.add('active');
                document.querySelector(`.tab-content[data-tab="${tab}"]`).classList.add('active');
                GameAudio.playClick();
            });
        });
    }

    /**
     * Setup listeners cho tất cả input settings
     */
    setupSettingsListeners() {
        // Audio settings
        this.bindToggle('music-enabled', 'musicEnabled', (v) => GameAudio.setMusicEnabled(v));
        this.bindRange('music-volume', 'musicVolume', 'music-volume-display', 
            (v) => Math.round(v * 100) + '%', (v) => GameAudio.setMusicVolume(v));
        
        this.bindToggle('sfx-enabled', 'sfxEnabled', (v) => GameAudio.setSfxEnabled(v));
        this.bindRange('sfx-volume', 'sfxVolume', 'sfx-volume-display',
            (v) => Math.round(v * 100) + '%', (v) => GameAudio.setSfxVolume(v));
        
        // Visual settings
        this.bindToggle('show-fps', 'showFPS');
        this.bindToggle('show-trail', 'showHandTrail');
        this.bindToggle('screen-shake', 'screenShake');
        this.bindToggle('particle-effects', 'particleEffects');
        
        // Gameplay settings
        this.bindRange('max-lives', 'maxLives', 'max-lives-display', (v) => parseInt(v).toString());
        this.bindRange('spawn-interval', 'spawnInterval', 'spawn-interval-display', (v) => v + 'ms');
        this.bindRange('bomb-chance', 'bombChance', 'bomb-chance-display',
            (v) => Math.round(v * 100) + '%');
        this.bindRange('fruit-speed', 'fruitSpeed', 'fruit-speed-display', (v) => parseFloat(v).toFixed(1) + 'x');
        this.bindToggle('critical-enabled', 'criticalEnabled');
        this.bindRange('combo-time', 'comboTime', 'combo-time-display', (v) => v + 'ms');
        
        // Reset button
        document.getElementById('reset-settings-btn').addEventListener('click', () => {
            if (confirm('Khôi phục tất cả cài đặt về mặc định?')) {
                Settings.reset();
                this.loadSettingsToUI();
                GameAudio.playClick();
            }
        });
    }

    /**
     * Helper: bind toggle checkbox
     */
    bindToggle(elementId, settingKey, callback) {
        const elem = document.getElementById(elementId);
        if (!elem) return;
        
        elem.addEventListener('change', () => {
            Settings.set(settingKey, elem.checked);
            if (callback) callback(elem.checked);
            GameAudio.playClick();
        });
    }

    /**
     * Helper: bind range input
     */
    bindRange(elementId, settingKey, displayId, formatFn, callback) {
        const elem = document.getElementById(elementId);
        const display = document.getElementById(displayId);
        if (!elem) return;
        
        elem.addEventListener('input', () => {
            const value = elem.type === 'range' ? parseFloat(elem.value) : elem.value;
            const finalValue = settingKey === 'maxLives' || settingKey === 'spawnInterval' || 
                              settingKey === 'comboTime' ? parseInt(value) : value;
            
            Settings.set(settingKey, finalValue);
            if (display && formatFn) {
                display.textContent = formatFn(value);
            }
            if (callback) callback(value);
        });
    }

    /**
     * Load settings hiện tại vào UI
     */
    loadSettingsToUI() {
        const s = Settings.getAll();
        
        // Toggles
        document.getElementById('music-enabled').checked = s.musicEnabled;
        document.getElementById('sfx-enabled').checked = s.sfxEnabled;
        document.getElementById('show-fps').checked = s.showFPS;
        document.getElementById('show-trail').checked = s.showHandTrail;
        document.getElementById('screen-shake').checked = s.screenShake;
        document.getElementById('particle-effects').checked = s.particleEffects;
        document.getElementById('critical-enabled').checked = s.criticalEnabled;
        
        // Ranges
        document.getElementById('music-volume').value = s.musicVolume;
        document.getElementById('music-volume-display').textContent = Math.round(s.musicVolume * 100) + '%';
        
        document.getElementById('sfx-volume').value = s.sfxVolume;
        document.getElementById('sfx-volume-display').textContent = Math.round(s.sfxVolume * 100) + '%';
        
        document.getElementById('max-lives').value = s.maxLives;
        document.getElementById('max-lives-display').textContent = s.maxLives;
        
        document.getElementById('spawn-interval').value = s.spawnInterval;
        document.getElementById('spawn-interval-display').textContent = s.spawnInterval + 'ms';
        
        document.getElementById('bomb-chance').value = s.bombChance;
        document.getElementById('bomb-chance-display').textContent = Math.round(s.bombChance * 100) + '%';
        
        document.getElementById('fruit-speed').value = s.fruitSpeed;
        document.getElementById('fruit-speed-display').textContent = s.fruitSpeed.toFixed(1) + 'x';
        
        document.getElementById('combo-time').value = s.comboTime;
        document.getElementById('combo-time-display').textContent = s.comboTime + 'ms';
    }
}

const UI = new UIManager();

if (typeof window !== 'undefined') {
    window.UI = UI;
}

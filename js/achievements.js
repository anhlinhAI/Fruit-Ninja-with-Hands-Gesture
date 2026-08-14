// ===========================================
// ACHIEVEMENTS.JS - Hệ thống thành tích
// ===========================================

class AchievementManager {
    constructor() {
        this.unlocked = this.load();
        this.stats = this.loadStats();
        this.notificationQueue = [];
        this.isShowingNotification = false;
    }

    /**
     * Load achievements đã unlock
     */
    load() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE.ACHIEVEMENTS);
            return saved ? JSON.parse(saved) : {};
        } catch (e) {
            return {};
        }
    }

    /**
     * Save achievements
     */
    save() {
        try {
            localStorage.setItem(CONFIG.STORAGE.ACHIEVEMENTS, JSON.stringify(this.unlocked));
        } catch (e) {}
    }

    /**
     * Load thống kê
     */
    loadStats() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE.STATS);
            return saved ? JSON.parse(saved) : this.getDefaultStats();
        } catch (e) {
            return this.getDefaultStats();
        }
    }

    /**
     * Stats mặc định
     */
    getDefaultStats() {
        return {
            totalFruitsSliced: 0,
            totalBombsHit: 0,
            totalCriticals: 0,
            totalSpecialFruits: 0,
            highestCombo: 0,
            highestSingleGameScore: 0,
            highestTimeAttackScore: 0,
            longestSurvival: 0,
            totalGamesPlayed: 0,
            totalPlayTime: 0,
            modesPlayed: []
        };
    }

    /**
     * Save stats
     */
    saveStats() {
        try {
            localStorage.setItem(CONFIG.STORAGE.STATS, JSON.stringify(this.stats));
        } catch (e) {}
    }

    /**
     * Cập nhật stats và check achievements
     */
    updateStats(updates) {
        // Cập nhật từng key
        for (const key in updates) {
            if (typeof updates[key] === 'number') {
                if (key === 'highestCombo' || key === 'highestSingleGameScore' ||
                    key === 'highestTimeAttackScore' || key === 'longestSurvival') {
                    this.stats[key] = Math.max(this.stats[key] || 0, updates[key]);
                } else {
                    this.stats[key] = (this.stats[key] || 0) + updates[key];
                }
            } else if (Array.isArray(updates[key])) {
                this.stats[key] = updates[key];
            }
        }
        this.saveStats();
        this.checkAchievements();
    }

    /**
     * Track mode played
     */
    addModePlayed(mode) {
        if (!this.stats.modesPlayed.includes(mode)) {
            this.stats.modesPlayed.push(mode);
            this.saveStats();
            this.checkAchievements();
        }
    }

    /**
     * Kiểm tra và unlock achievements
     */
    checkAchievements() {
        for (const ach of CONFIG.ACHIEVEMENTS) {
            if (this.unlocked[ach.id]) continue;
            
            if (this.isConditionMet(ach.condition)) {
                this.unlock(ach);
            }
        }
    }

    /**
     * Kiểm tra điều kiện
     */
    isConditionMet(condition) {
        switch (condition.type) {
            case 'totalFruits':
                return this.stats.totalFruitsSliced >= condition.value;
            case 'combo':
                return this.stats.highestCombo >= condition.value;
            case 'singleGameScore':
                return this.stats.highestSingleGameScore >= condition.value;
            case 'noBombGame':
                return this.stats.completedNoBombGames >= condition.value;
            case 'criticals':
                return this.stats.totalCriticals >= condition.value;
            case 'allFruitTypes':
                return this.stats.allFruitsInOneGame >= condition.value;
            case 'timeAttackScore':
                return this.stats.highestTimeAttackScore >= condition.value;
            case 'survivalTime':
                return this.stats.longestSurvival >= condition.value;
            case 'specialFruits':
                return this.stats.totalSpecialFruits >= condition.value;
            case 'modesPlayed':
                return this.stats.modesPlayed.length >= condition.value;
            default:
                return false;
        }
    }

    /**
     * Unlock achievement
     */
    unlock(achievement) {
        if (this.unlocked[achievement.id]) return;
        
        this.unlocked[achievement.id] = {
            unlockedAt: Date.now()
        };
        this.save();
        this.showNotification(achievement);
        
        // Phát âm thanh
        if (window.GameAudio && window.GameAudio.playAchievement) {
            window.GameAudio.playAchievement();
        }
    }

    /**
     * Hiển thị notification
     */
    showNotification(achievement) {
        this.notificationQueue.push(achievement);
        if (!this.isShowingNotification) {
            this.processQueue();
        }
    }

    processQueue() {
        if (this.notificationQueue.length === 0) {
            this.isShowingNotification = false;
            return;
        }
        
        this.isShowingNotification = true;
        const ach = this.notificationQueue.shift();
        
        const notif = document.createElement('div');
        notif.className = 'achievement-notification';
        notif.innerHTML = `
            <div class="ach-icon">${ach.icon}</div>
            <div class="ach-info">
                <div class="ach-title">🏆 Mở khóa thành tích!</div>
                <div class="ach-name">${ach.name}</div>
                <div class="ach-desc">${ach.description}</div>
            </div>
        `;
        
        document.body.appendChild(notif);
        
        // Animation
        setTimeout(() => notif.classList.add('show'), 50);
        setTimeout(() => {
            notif.classList.remove('show');
            setTimeout(() => {
                notif.remove();
                this.processQueue();
            }, 500);
        }, 3500);
    }

    /**
     * Lấy danh sách achievements với trạng thái
     */
    getAchievementList() {
        return CONFIG.ACHIEVEMENTS.map(ach => ({
            ...ach,
            unlocked: !!this.unlocked[ach.id],
            progress: this.getProgress(ach.condition)
        }));
    }

    /**
     * Lấy progress của 1 achievement (0-1)
     */
    getProgress(condition) {
        let current = 0;
        switch (condition.type) {
            case 'totalFruits':
                current = this.stats.totalFruitsSliced;
                break;
            case 'combo':
                current = this.stats.highestCombo;
                break;
            case 'singleGameScore':
                current = this.stats.highestSingleGameScore;
                break;
            case 'criticals':
                current = this.stats.totalCriticals;
                break;
            case 'specialFruits':
                current = this.stats.totalSpecialFruits;
                break;
            case 'modesPlayed':
                current = this.stats.modesPlayed.length;
                break;
            case 'timeAttackScore':
                current = this.stats.highestTimeAttackScore;
                break;
            case 'survivalTime':
                current = this.stats.longestSurvival;
                break;
            default:
                current = 0;
        }
        return Math.min(1, current / condition.value);
    }

    /**
     * Đếm số achievement đã unlock
     */
    getUnlockedCount() {
        return Object.keys(this.unlocked).length;
    }

    /**
     * Tổng số achievements
     */
    getTotalCount() {
        return CONFIG.ACHIEVEMENTS.length;
    }

    /**
     * Reset tất cả (debug)
     */
    reset() {
        this.unlocked = {};
        this.stats = this.getDefaultStats();
        this.save();
        this.saveStats();
    }
}

const Achievements = new AchievementManager();

if (typeof window !== 'undefined') {
    window.Achievements = Achievements;
    window.AchievementManager = AchievementManager;
}

// ===========================================
// UTILS.JS - Hàm tiện ích
// ===========================================

const Utils = {
    /**
     * Random số nguyên trong khoảng [min, max]
     */
    randomInt(min, max) {
        return Math.floor(Math.random() * (max - min + 1)) + min;
    },

    /**
     * Random số thực trong khoảng [min, max]
     */
    randomFloat(min, max) {
        return Math.random() * (max - min) + min;
    },

    /**
     * Random một phần tử trong array
     */
    randomChoice(array) {
        return array[Math.floor(Math.random() * array.length)];
    },

    /**
     * Tính khoảng cách giữa 2 điểm
     */
    distance(x1, y1, x2, y2) {
        const dx = x2 - x1;
        const dy = y2 - y1;
        return Math.sqrt(dx * dx + dy * dy);
    },

    /**
     * Kiểm tra đoạn thẳng có cắt qua hình tròn không
     * Dùng để phát hiện chém trái cây
     * @param {Object} p1 - điểm đầu {x, y}
     * @param {Object} p2 - điểm cuối {x, y}
     * @param {Object} circle - hình tròn {x, y, radius}
     */
    lineIntersectsCircle(p1, p2, circle) {
        // Vector từ p1 đến p2
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        
        // Vector từ p1 đến tâm hình tròn
        const fx = p1.x - circle.x;
        const fy = p1.y - circle.y;
        
        const a = dx * dx + dy * dy;
        const b = 2 * (fx * dx + fy * dy);
        const c = (fx * fx + fy * fy) - circle.radius * circle.radius;
        
        let discriminant = b * b - 4 * a * c;
        
        if (discriminant < 0) {
            return false;
        }
        
        discriminant = Math.sqrt(discriminant);
        
        const t1 = (-b - discriminant) / (2 * a);
        const t2 = (-b + discriminant) / (2 * a);
        
        // Kiểm tra t có nằm trong đoạn [0, 1] không
        if ((t1 >= 0 && t1 <= 1) || (t2 >= 0 && t2 <= 1)) {
            return true;
        }
        
        // Kiểm tra điểm cuối có trong hình tròn không
        const distP1 = this.distance(p1.x, p1.y, circle.x, circle.y);
        const distP2 = this.distance(p2.x, p2.y, circle.x, circle.y);
        
        return distP1 <= circle.radius || distP2 <= circle.radius;
    },

    /**
     * Clamp giá trị trong khoảng [min, max]
     */
    clamp(value, min, max) {
        return Math.max(min, Math.min(max, value));
    },

    /**
     * Linear interpolation
     */
    lerp(start, end, t) {
        return start + (end - start) * t;
    },

    /**
     * Lưu điểm cao nhất
     */
    saveHighScore(score) {
        const current = this.getHighScore();
        if (score > current) {
            try {
                localStorage.setItem(CONFIG.STORAGE.HIGH_SCORE, score.toString());
                return true;
            } catch (e) {
                console.warn('Không thể lưu điểm cao:', e);
            }
        }
        return false;
    },

    /**
     * Lấy điểm cao nhất
     */
    getHighScore() {
        try {
            const score = localStorage.getItem(CONFIG.STORAGE.HIGH_SCORE);
            return score ? parseInt(score, 10) : 0;
        } catch (e) {
            return 0;
        }
    },

    /**
     * Lưu độ khó
     */
    saveDifficulty(difficulty) {
        try {
            localStorage.setItem(CONFIG.STORAGE.DIFFICULTY, difficulty);
        } catch (e) {
            console.warn('Không thể lưu độ khó:', e);
        }
    },

    /**
     * Lấy độ khó đã lưu
     */
    getDifficulty() {
        try {
            return localStorage.getItem(CONFIG.STORAGE.DIFFICULTY) || 'easy';
        } catch (e) {
            return 'easy';
        }
    },

    /**
     * Vẽ text với viền
     */
    drawTextWithStroke(ctx, text, x, y, fillColor, strokeColor, strokeWidth) {
        ctx.strokeStyle = strokeColor;
        ctx.lineWidth = strokeWidth;
        ctx.strokeText(text, x, y);
        ctx.fillStyle = fillColor;
        ctx.fillText(text, x, y);
    },

    /**
     * Phát âm thanh đơn giản (dùng Web Audio API tự tạo)
     */
    playBeep(frequency = 440, duration = 100, type = 'sine', volume = 0.3) {
        try {
            if (!window.audioCtx) {
                window.audioCtx = new (window.AudioContext || window.webkitAudioContext)();
            }
            const ctx = window.audioCtx;
            
            // Resume context nếu bị suspend (Chrome policy)
            if (ctx.state === 'suspended') {
                ctx.resume();
            }
            
            const oscillator = ctx.createOscillator();
            const gainNode = ctx.createGain();
            
            oscillator.connect(gainNode);
            gainNode.connect(ctx.destination);
            
            oscillator.type = type;
            oscillator.frequency.value = frequency;
            
            gainNode.gain.setValueAtTime(volume, ctx.currentTime);
            gainNode.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + duration / 1000);
            
            oscillator.start(ctx.currentTime);
            oscillator.stop(ctx.currentTime + duration / 1000);
        } catch (e) {
            // Bỏ qua lỗi audio
        }
    },

    /**
     * Âm thanh chém
     */
    playSliceSound() {
        this.playBeep(800, 80, 'sine', 0.2);
        setTimeout(() => this.playBeep(1200, 60, 'sine', 0.15), 30);
    },

    /**
     * Âm thanh nổ bom
     */
    playBombSound() {
        this.playBeep(150, 200, 'sawtooth', 0.4);
        setTimeout(() => this.playBeep(80, 300, 'sawtooth', 0.3), 50);
    },

    /**
     * Âm thanh game over
     */
    playGameOverSound() {
        this.playBeep(400, 200, 'triangle', 0.3);
        setTimeout(() => this.playBeep(300, 200, 'triangle', 0.3), 200);
        setTimeout(() => this.playBeep(200, 400, 'triangle', 0.3), 400);
    },

    /**
     * Âm thanh combo
     */
    playComboSound(level) {
        const freq = 600 + level * 150;
        this.playBeep(freq, 120, 'square', 0.15);
    }
};

if (typeof window !== 'undefined') {
    window.Utils = Utils;
}

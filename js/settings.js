// ===========================================
// SETTINGS.JS - Quản lý cài đặt người chơi
// ===========================================

class SettingsManager {
    constructor() {
        this.settings = this.load();
        this.listeners = [];
    }

    /**
     * Load settings từ localStorage hoặc dùng default
     */
    load() {
        try {
            const saved = localStorage.getItem(CONFIG.STORAGE.SETTINGS);
            if (saved) {
                const parsed = JSON.parse(saved);
                // Merge với default để đảm bảo có đủ các key mới
                return { ...CONFIG.DEFAULT_SETTINGS, ...parsed };
            }
        } catch (e) {
            console.warn('Lỗi load settings:', e);
        }
        return { ...CONFIG.DEFAULT_SETTINGS };
    }

    /**
     * Lưu settings vào localStorage
     */
    save() {
        try {
            localStorage.setItem(CONFIG.STORAGE.SETTINGS, JSON.stringify(this.settings));
        } catch (e) {
            console.warn('Lỗi save settings:', e);
        }
    }

    /**
     * Lấy giá trị setting
     */
    get(key) {
        return this.settings[key];
    }

    /**
     * Set giá trị setting
     */
    set(key, value) {
        this.settings[key] = value;
        this.save();
        this.notifyListeners(key, value);
    }

    /**
     * Set nhiều giá trị cùng lúc
     */
    setMultiple(updates) {
        Object.assign(this.settings, updates);
        this.save();
        Object.keys(updates).forEach(key => {
            this.notifyListeners(key, updates[key]);
        });
    }

    /**
     * Reset về mặc định
     */
    reset() {
        this.settings = { ...CONFIG.DEFAULT_SETTINGS };
        this.save();
        this.notifyListeners('*', null);
    }

    /**
     * Đăng ký callback khi setting thay đổi
     */
    onChange(callback) {
        this.listeners.push(callback);
    }

    /**
     * Thông báo cho listeners
     */
    notifyListeners(key, value) {
        this.listeners.forEach(cb => {
            try {
                cb(key, value, this.settings);
            } catch (e) {
                console.error('Error in settings listener:', e);
            }
        });
    }

    /**
     * Lấy toàn bộ settings
     */
    getAll() {
        return { ...this.settings };
    }
}

const Settings = new SettingsManager();

if (typeof window !== 'undefined') {
    window.Settings = Settings;
    window.SettingsManager = SettingsManager;
}

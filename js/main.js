// ===========================================
// MAIN.JS - Entry point và event handlers (v2)
// ===========================================

let game = null;

document.addEventListener('DOMContentLoaded', async () => {
    console.log('🥷 Fruit Ninja Hand v2.0 - Khởi động...');
    
    // Khởi tạo Audio (cần user gesture sau)
    // GameAudio.init() sẽ được gọi khi user click lần đầu
    
    // Khởi tạo game
    game = new Game();
    
    // Khởi tạo UI
    UI.init();
    
    // Setup event listeners
    setupEventListeners();
    
    // Initialize game (load MediaPipe + camera)
    await game.initialize();
});

// Hàm globals để UI gọi
window.startGame = function(mode) {
    GameAudio.init();
    game.startGame(mode);
};

/**
 * Setup tất cả event listeners
 */
function setupEventListeners() {
    // Menu navigation
    bindClick('achievements-btn', () => {
        GameAudio.playClick();
        UI.renderAchievementsGrid();
        showOverlay('achievements-screen');
    });
    
    bindClick('customize-btn', () => {
        GameAudio.playClick();
        UI.renderSkinGrid();
        UI.renderBackgroundGrid();
        showOverlay('customize-screen');
    });
    
    bindClick('settings-btn', () => {
        GameAudio.playClick();
        UI.loadSettingsToUI();
        showOverlay('settings-screen');
    });
    
    bindClick('help-btn', () => {
        GameAudio.playClick();
        showOverlay('help-screen');
    });
    
    // Close overlay buttons
    document.querySelectorAll('.close-screen-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const screen = btn.closest('.screen');
            if (screen) {
                screen.classList.add('hidden');
                GameAudio.playClick();
            }
        });
    });
    
    // Pause / Resume
    bindClick('pause-btn', () => {
        GameAudio.playClick();
        game.pause();
    });
    
    bindClick('resume-btn', () => {
        GameAudio.playClick();
        game.resume();
    });
    
    bindClick('quit-btn', () => {
        if (confirm('Bạn có chắc muốn thoát? Điểm hiện tại sẽ mất.')) {
            game.quitToMenu();
        }
    });
    
    // Game over
    bindClick('restart-btn', () => {
        GameAudio.playClick();
        game.startGame(game.mode);
    });
    
    bindClick('menu-btn', () => {
        GameAudio.playClick();
        game.quitToMenu();
    });
    
    // Retry from error
    bindClick('retry-btn', () => {
        location.reload();
    });
    
    // Phím tắt
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            // Đóng overlay nếu có
            const overlays = document.querySelectorAll('.screen.overlay:not(.hidden)');
            if (overlays.length > 0) {
                overlays[overlays.length - 1].classList.add('hidden');
                return;
            }
            
            if (game.state === GameState.PLAYING) {
                game.pause();
            } else if (game.state === GameState.PAUSED) {
                game.resume();
            }
        }
        if (e.key === ' ' && game.state === GameState.PAUSED) {
            e.preventDefault();
            game.resume();
        }
    });
    
    // Ngăn context menu trong game
    document.addEventListener('contextmenu', (e) => {
        if (game && game.state === GameState.PLAYING) {
            e.preventDefault();
        }
    });
    
    // Click anywhere để khởi động Audio (chrome policy)
    let audioInitialized = false;
    const initAudio = () => {
        if (!audioInitialized) {
            GameAudio.init();
            audioInitialized = true;
            document.removeEventListener('click', initAudio);
            document.removeEventListener('keydown', initAudio);
        }
    };
    document.addEventListener('click', initAudio);
    document.addEventListener('keydown', initAudio);
}

/**
 * Helper bind click
 */
function bindClick(id, handler) {
    const elem = document.getElementById(id);
    if (elem) {
        elem.addEventListener('click', handler);
    }
}

/**
 * Hiển thị overlay
 */
function showOverlay(screenId) {
    document.getElementById(screenId).classList.remove('hidden');
}

// Console banner
console.log(`
%c🥷 Fruit Ninja Hand v2.0 🍉
%c
Tính năng mới:
  ✓ 5 chế độ chơi: Cổ điển, Time Attack, Zen, Survival, Bomb Storm
  ✓ Trái cây đặc biệt: Slow-mo, Freeze, x2 Score, +Life, Diamond
  ✓ 6 skin trail tay
  ✓ 5 backgrounds
  ✓ 17 thành tích
  ✓ Critical hits với screen shake
  ✓ Settings tùy chỉnh đầy đủ
  
Phím tắt:
  ESC    - Tạm dừng/Đóng overlay
  SPACE  - Tiếp tục
`, 'font-size: 24px; font-weight: bold; color: #c44569;', 'font-size: 12px; color: #666;');

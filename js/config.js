// ===========================================
// CONFIG.JS - Cấu hình game (v2.0)
// ===========================================

const CONFIG = {
    // Cấu hình camera
    CAMERA: {
        WIDTH: 1280,
        HEIGHT: 720,
        FACING_MODE: 'user'
    },

    // Cấu hình MediaPipe Hands
    HAND_TRACKING: {
        MAX_NUM_HANDS: 2,
        MODEL_COMPLEXITY: 1,
        MIN_DETECTION_CONFIDENCE: 0.6,
        MIN_TRACKING_CONFIDENCE: 0.5,
        TRAIL_LENGTH: 10
    },

    // Ngưỡng vận tốc để được tính là "chém"
    SLICE: {
        MIN_VELOCITY: 15,
        CRITICAL_VELOCITY: 50,  // Vận tốc để được tính critical hit
        TRAIL_FADE: 0.85,
        TRAIL_WIDTH: 8
    },

    // Cấu hình trái cây thường
    FRUIT: {
        TYPES: [
            { emoji: '🍎', name: 'apple', color: '#e74c3c', points: 10 },
            { emoji: '🍊', name: 'orange', color: '#f39c12', points: 10 },
            { emoji: '🍌', name: 'banana', color: '#f1c40f', points: 15 },
            { emoji: '🍉', name: 'watermelon', color: '#27ae60', points: 20 },
            { emoji: '🍓', name: 'strawberry', color: '#e91e63', points: 15 },
            { emoji: '🍇', name: 'grape', color: '#9b59b6', points: 15 },
            { emoji: '🥝', name: 'kiwi', color: '#8bc34a', points: 20 },
            { emoji: '🍑', name: 'peach', color: '#ff7979', points: 15 }
        ],
        SIZE: 80,
        GRAVITY: 0.4,
        MIN_VELOCITY_Y: -18,
        MAX_VELOCITY_Y: -25,
        MIN_VELOCITY_X: -5,
        MAX_VELOCITY_X: 5,
        ROTATION_SPEED: 0.05
    },

    // Trái cây đặc biệt với hiệu ứng
    SPECIAL_FRUITS: {
        SPAWN_CHANCE: 0.10,  // 10% chance khi spawn ra special thay vì thường
        TYPES: [
            {
                emoji: '🍍',
                name: 'pineapple',
                color: '#ffd700',
                points: 50,
                effect: 'slowmo',
                effectDuration: 3000,
                description: 'Slow Motion 3 giây',
                chance: 0.30  // 30% trong số special
            },
            {
                emoji: '❄️',
                name: 'ice',
                color: '#74b9ff',
                points: 30,
                effect: 'freeze',
                effectDuration: 2000,
                description: 'Đóng băng trái cây 2s',
                chance: 0.25
            },
            {
                emoji: '⭐',
                name: 'star',
                color: '#fdcb6e',
                points: 30,
                effect: 'doublescore',
                effectDuration: 10000,
                description: 'X2 điểm trong 10s',
                chance: 0.20
            },
            {
                emoji: '❤️',
                name: 'heart',
                color: '#ff7675',
                points: 25,
                effect: 'heal',
                description: 'Hồi 1 mạng',
                chance: 0.15
            },
            {
                emoji: '💎',
                name: 'diamond',
                color: '#a29bfe',
                points: 100,
                effect: 'none',
                description: 'Điểm thưởng lớn',
                chance: 0.10
            }
        ]
    },

    // Cấu hình bom
    BOMB: {
        EMOJI: '💣',
        SIZE: 80,
        SPAWN_RATE: 0.15,
        PENALTY: 30
    },

    // Cấp độ khó (preset)
    DIFFICULTY: {
        easy: {
            name: 'Dễ',
            spawnInterval: 1500,
            maxFruits: 3,
            bombChance: 0.08,
            speedMultiplier: 0.8
        },
        medium: {
            name: 'Trung bình',
            spawnInterval: 1000,
            maxFruits: 5,
            bombChance: 0.15,
            speedMultiplier: 1.0
        },
        hard: {
            name: 'Khó',
            spawnInterval: 700,
            maxFruits: 7,
            bombChance: 0.20,
            speedMultiplier: 1.3
        },
        custom: {
            name: 'Tùy chỉnh',
            spawnInterval: 1000,
            maxFruits: 5,
            bombChance: 0.15,
            speedMultiplier: 1.0
        }
    },

    // Các chế độ chơi
    GAME_MODES: {
        classic: {
            name: 'Cổ điển',
            icon: '🎮',
            description: 'Chế độ truyền thống - chém càng nhiều càng tốt',
            hasLives: true,
            hasTimer: false,
            hasBomb: true,
            spawnSpecials: true
        },
        timeAttack: {
            name: 'Đấu thời gian',
            icon: '⏱️',
            description: 'Ghi nhiều điểm nhất trong 60 giây',
            hasLives: false,
            hasTimer: true,
            duration: 60000,
            hasBomb: true,
            spawnSpecials: true
        },
        zen: {
            name: 'Thư giãn',
            icon: '🧘',
            description: 'Không bom, không mạng - chỉ chill',
            hasLives: false,
            hasTimer: false,
            hasBomb: false,
            spawnSpecials: true,
            slowSpeed: true
        },
        survival: {
            name: 'Sinh tồn',
            icon: '💀',
            description: 'Tốc độ tăng dần theo thời gian, sống càng lâu càng tốt',
            hasLives: true,
            hasTimer: false,
            hasBomb: true,
            spawnSpecials: true,
            difficultyRamp: true,
            rampInterval: 15000  // Tăng độ khó mỗi 15s
        },
        bombStorm: {
            name: 'Bão Bom',
            icon: '💥',
            description: 'Toàn bom! Chỉ chém trái cây hiếm',
            hasLives: true,
            hasTimer: false,
            hasBomb: true,
            spawnSpecials: false,
            bombMultiplier: 3.0  // x3 lượng bom
        }
    },

    // Game state
    GAME: {
        MAX_LIVES: 3,
        COMBO_TIME: 800,
        COMBO_MULTIPLIER: 1.5,
        CRITICAL_BONUS: 3.0,  // Critical x3 điểm
        SCREEN_SHAKE_DURATION: 300
    },

    // Hiệu ứng particle
    PARTICLES: {
        COUNT_PER_SLICE: 12,
        LIFE: 60,
        GRAVITY: 0.3,
        SPEED_MIN: 3,
        SPEED_MAX: 8
    },

    // Skin / Theme cho vệt sáng tay
    HAND_TRAIL_SKINS: {
        default: {
            name: 'Mặc định',
            icon: '✋',
            leftColor: '#00ffff',
            rightColor: '#ff00ff',
            glowSize: 20,
            hasParticles: false,
            description: 'Vệt sáng cyan/magenta cơ bản'
        },
        katana: {
            name: 'Katana',
            icon: '⚔️',
            leftColor: '#ffffff',
            rightColor: '#e0e0e0',
            glowSize: 25,
            hasParticles: true,
            particleColor: '#ffffff',
            description: 'Lưỡi kiếm trắng bạc lấp lánh'
        },
        fire: {
            name: 'Lửa',
            icon: '🔥',
            leftColor: '#ff4500',
            rightColor: '#ff6347',
            glowSize: 30,
            hasParticles: true,
            particleColor: '#ff8c00',
            description: 'Trail lửa cam nóng rực'
        },
        thunder: {
            name: 'Sấm sét',
            icon: '⚡',
            leftColor: '#ffd700',
            rightColor: '#fff700',
            glowSize: 35,
            hasParticles: true,
            particleColor: '#ffff00',
            zigzag: true,
            description: 'Tia chớp vàng zigzag'
        },
        rainbow: {
            name: 'Cầu vồng',
            icon: '🌈',
            leftColor: 'rainbow',
            rightColor: 'rainbow',
            glowSize: 25,
            hasParticles: true,
            description: 'Đổi màu liên tục'
        },
        diamond: {
            name: 'Kim cương',
            icon: '💎',
            leftColor: '#b9f2ff',
            rightColor: '#e0e0ff',
            glowSize: 30,
            hasParticles: true,
            particleColor: '#ffffff',
            sparkle: true,
            description: 'Lấp lánh ánh sáng'
        }
    },

    // Backgrounds / Themes
    BACKGROUNDS: {
        webcam: {
            name: 'Camera',
            icon: '📷',
            type: 'webcam',
            description: 'Hiển thị webcam phía sau (mặc định)'
        },
        dojo: {
            name: 'Dojo Nhật',
            icon: '⛩️',
            type: 'gradient',
            colors: ['#2c3e50', '#8b0000'],
            decorations: 'dojo',
            description: 'Võ đường truyền thống'
        },
        space: {
            name: 'Vũ trụ',
            icon: '🌌',
            type: 'gradient',
            colors: ['#000033', '#000000'],
            decorations: 'stars',
            description: 'Bầu trời sao đêm'
        },
        forest: {
            name: 'Rừng nhiệt đới',
            icon: '🌴',
            type: 'gradient',
            colors: ['#0f5132', '#1a3a2a'],
            decorations: 'leaves',
            description: 'Rừng xanh mát'
        },
        sunset: {
            name: 'Hoàng hôn',
            icon: '🌅',
            type: 'gradient',
            colors: ['#ff6b6b', '#feca57', '#48dbfb'],
            decorations: 'beach',
            description: 'Bãi biển hoàng hôn'
        }
    },

    // Hệ thống thành tích
    ACHIEVEMENTS: [
        {
            id: 'first_slice',
            name: 'Lần đầu chém',
            description: 'Chém trái cây đầu tiên',
            icon: '🥷',
            condition: { type: 'totalFruits', value: 1 }
        },
        {
            id: 'rookie',
            name: 'Tân binh',
            description: 'Chém 50 trái cây',
            icon: '🥉',
            condition: { type: 'totalFruits', value: 50 }
        },
        {
            id: 'expert',
            name: 'Chuyên gia',
            description: 'Chém 200 trái cây',
            icon: '🥈',
            condition: { type: 'totalFruits', value: 200 }
        },
        {
            id: 'master',
            name: 'Bậc thầy',
            description: 'Chém 500 trái cây',
            icon: '🥇',
            condition: { type: 'totalFruits', value: 500 }
        },
        {
            id: 'combo_5',
            name: 'Combo Killer',
            description: 'Đạt combo x5',
            icon: '🔥',
            condition: { type: 'combo', value: 5 }
        },
        {
            id: 'combo_10',
            name: 'Combo Master',
            description: 'Đạt combo x10',
            icon: '💥',
            condition: { type: 'combo', value: 10 }
        },
        {
            id: 'combo_15',
            name: 'Combo Legend',
            description: 'Đạt combo x15',
            icon: '⚡',
            condition: { type: 'combo', value: 15 }
        },
        {
            id: 'score_500',
            name: 'Tay nghề tốt',
            description: 'Đạt 500 điểm trong 1 trận',
            icon: '⭐',
            condition: { type: 'singleGameScore', value: 500 }
        },
        {
            id: 'score_1000',
            name: 'Cao thủ',
            description: 'Đạt 1000 điểm trong 1 trận',
            icon: '🌟',
            condition: { type: 'singleGameScore', value: 1000 }
        },
        {
            id: 'score_2000',
            name: 'Huyền thoại',
            description: 'Đạt 2000 điểm trong 1 trận',
            icon: '👑',
            condition: { type: 'singleGameScore', value: 2000 }
        },
        {
            id: 'no_bomb',
            name: 'Né bom xuất sắc',
            description: 'Hoàn thành 1 trận không chạm bom',
            icon: '💣',
            condition: { type: 'noBombGame', value: 1 }
        },
        {
            id: 'critical_master',
            name: 'Critical Master',
            description: 'Thực hiện 10 cú critical hit',
            icon: '⚔️',
            condition: { type: 'criticals', value: 10 }
        },
        {
            id: 'all_fruits',
            name: 'Cầu vồng trái cây',
            description: 'Chém đủ 8 loại trái cây trong 1 trận',
            icon: '🌈',
            condition: { type: 'allFruitTypes', value: 8 }
        },
        {
            id: 'time_attack_300',
            name: 'Tốc độ ánh sáng',
            description: 'Đạt 300 điểm trong Time Attack',
            icon: '⚡',
            condition: { type: 'timeAttackScore', value: 300 }
        },
        {
            id: 'survival_60',
            name: 'Sinh tồn 1 phút',
            description: 'Sống sót 60 giây trong Survival mode',
            icon: '⏰',
            condition: { type: 'survivalTime', value: 60000 }
        },
        {
            id: 'special_collector',
            name: 'Người sưu tầm',
            description: 'Chém 20 trái cây đặc biệt',
            icon: '💎',
            condition: { type: 'specialFruits', value: 20 }
        },
        {
            id: 'play_5_modes',
            name: 'Khám phá đầy đủ',
            description: 'Chơi đủ 5 chế độ',
            icon: '🎮',
            condition: { type: 'modesPlayed', value: 5 }
        }
    ],

    // Cài đặt mặc định cho người chơi (có thể tùy chỉnh)
    DEFAULT_SETTINGS: {
        // Audio
        musicVolume: 0.4,
        sfxVolume: 0.7,
        musicEnabled: true,
        sfxEnabled: true,
        
        // Visual
        showFPS: true,
        showHandTrail: true,
        screenShake: true,
        particleEffects: true,
        
        // Gameplay
        maxLives: 3,
        spawnInterval: 1000,        // ms
        bombChance: 0.15,
        fruitSpeed: 1.0,
        criticalEnabled: true,
        comboTime: 800,             // ms
        
        // Customization
        trailSkin: 'default',
        background: 'webcam',
        
        // Stats tracking (không phải setting nhưng lưu ở đây)
        firstTime: true
    },

    // LocalStorage keys
    STORAGE: {
        HIGH_SCORE: 'fruit_ninja_high_score',
        HIGH_SCORES_BY_MODE: 'fruit_ninja_high_scores',
        DIFFICULTY: 'fruit_ninja_difficulty',
        SETTINGS: 'fruit_ninja_settings',
        STATS: 'fruit_ninja_stats',
        ACHIEVEMENTS: 'fruit_ninja_achievements',
        MODES_PLAYED: 'fruit_ninja_modes_played'
    },

    // Màu sắc
    COLORS: {
        TRAIL_GRADIENT: ['#ffffff', '#ffd700', '#ff6b6b'],
        SCORE_TEXT: '#ffd700',
        COMBO_TEXT: '#ff6b6b',
        CRITICAL_TEXT: '#ff00ff',
        BOMB_FLASH: '#ff0000',
        FREEZE_FLASH: '#74b9ff',
        SPECIAL_GLOW: '#ffd700'
    }
};

if (typeof window !== 'undefined') {
    window.CONFIG = CONFIG;
}

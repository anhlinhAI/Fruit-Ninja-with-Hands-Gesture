// ===========================================
// PARTICLE.JS - Hệ thống particle (mảnh vỡ, hiệu ứng)
// ===========================================

class Particle {
    constructor(x, y, color, options = {}) {
        this.x = x;
        this.y = y;
        this.color = color;
        
        const angle = options.angle !== undefined ? options.angle : Math.random() * Math.PI * 2;
        const speed = options.speed || Utils.randomFloat(
            CONFIG.PARTICLES.SPEED_MIN,
            CONFIG.PARTICLES.SPEED_MAX
        );
        
        this.vx = Math.cos(angle) * speed;
        this.vy = Math.sin(angle) * speed - 2; // Hơi bay lên
        
        this.size = options.size || Utils.randomFloat(4, 10);
        this.life = options.life || CONFIG.PARTICLES.LIFE;
        this.maxLife = this.life;
        this.gravity = options.gravity !== undefined ? options.gravity : CONFIG.PARTICLES.GRAVITY;
        this.alpha = 1;
        this.rotation = Math.random() * Math.PI * 2;
        this.rotationSpeed = Utils.randomFloat(-0.2, 0.2);
        this.shape = options.shape || 'circle'; // 'circle', 'square', 'splash'
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.vy += this.gravity;
        this.vx *= 0.99; // Air friction
        
        this.rotation += this.rotationSpeed;
        this.life--;
        this.alpha = this.life / this.maxLife;
        
        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.fillStyle = this.color;
        
        if (this.shape === 'square') {
            ctx.fillRect(-this.size / 2, -this.size / 2, this.size, this.size);
        } else if (this.shape === 'splash') {
            // Hình giọt nước
            ctx.beginPath();
            ctx.ellipse(0, 0, this.size, this.size * 0.6, 0, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Hình tròn mặc định
            ctx.beginPath();
            ctx.arc(0, 0, this.size, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    /**
     * Tạo particles khi chém trái cây
     */
    createSliceEffect(x, y, color) {
        const count = CONFIG.PARTICLES.COUNT_PER_SLICE;
        for (let i = 0; i < count; i++) {
            const angle = (Math.PI * 2 * i) / count + Utils.randomFloat(-0.3, 0.3);
            this.particles.push(new Particle(x, y, color, {
                angle: angle,
                speed: Utils.randomFloat(4, 10),
                size: Utils.randomFloat(5, 12),
                shape: 'splash'
            }));
        }
        
        // Thêm vài particle nhỏ
        for (let i = 0; i < 6; i++) {
            this.particles.push(new Particle(x, y, '#ffffff', {
                angle: Math.random() * Math.PI * 2,
                speed: Utils.randomFloat(2, 5),
                size: Utils.randomFloat(2, 4),
                life: 30
            }));
        }
    }

    /**
     * Tạo hiệu ứng nổ bom
     */
    createExplosion(x, y) {
        // Particles đỏ và cam
        const colors = ['#ff0000', '#ff6600', '#ffaa00', '#ffff00'];
        const count = 30;
        
        for (let i = 0; i < count; i++) {
            const color = Utils.randomChoice(colors);
            const angle = (Math.PI * 2 * i) / count + Utils.randomFloat(-0.2, 0.2);
            this.particles.push(new Particle(x, y, color, {
                angle: angle,
                speed: Utils.randomFloat(6, 15),
                size: Utils.randomFloat(8, 16),
                life: 40,
                shape: 'circle'
            }));
        }
        
        // Khói xám
        for (let i = 0; i < 15; i++) {
            this.particles.push(new Particle(x, y, '#444444', {
                angle: Math.random() * Math.PI * 2,
                speed: Utils.randomFloat(2, 5),
                size: Utils.randomFloat(10, 20),
                life: 60,
                gravity: -0.1, // Khói bay lên
                shape: 'circle'
            }));
        }
    }

    /**
     * Cập nhật tất cả particles
     */
    update() {
        this.particles = this.particles.filter(p => p.update());
    }

    /**
     * Vẽ tất cả particles
     */
    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }

    /**
     * Xóa hết particles
     */
    clear() {
        this.particles = [];
    }

    /**
     * Đếm số particles
     */
    count() {
        return this.particles.length;
    }
}

// ===========================================
// Hiệu ứng text bay lên (score popup)
// ===========================================

class TextEffect {
    constructor(x, y, text, color = '#ffd700', size = 32) {
        this.x = x;
        this.y = y;
        this.text = text;
        this.color = color;
        this.size = size;
        this.life = 60;
        this.maxLife = 60;
        this.alpha = 1;
        this.vy = -2;
    }

    update() {
        this.y += this.vy;
        this.vy *= 0.95;
        this.life--;
        this.alpha = this.life / this.maxLife;
        return this.life > 0;
    }

    draw(ctx) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.font = `bold ${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        
        // Stroke
        ctx.strokeStyle = '#000';
        ctx.lineWidth = 4;
        ctx.strokeText(this.text, this.x, this.y);
        
        // Fill
        ctx.fillStyle = this.color;
        ctx.fillText(this.text, this.x, this.y);
        
        ctx.restore();
    }
}

class TextEffectSystem {
    constructor() {
        this.effects = [];
    }

    add(x, y, text, color, size) {
        this.effects.push(new TextEffect(x, y, text, color, size));
    }

    update() {
        this.effects = this.effects.filter(e => e.update());
    }

    draw(ctx) {
        this.effects.forEach(e => e.draw(ctx));
    }

    clear() {
        this.effects = [];
    }
}

if (typeof window !== 'undefined') {
    window.Particle = Particle;
    window.ParticleSystem = ParticleSystem;
    window.TextEffect = TextEffect;
    window.TextEffectSystem = TextEffectSystem;
}

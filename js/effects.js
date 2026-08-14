// ===========================================
// EFFECTS.JS - Hiệu ứng vệt sáng theo tay (v2)
// ===========================================

class HandTrailEffect {
    constructor() {
        this.trails = {
            left: [],
            right: []
        };
        
        this.maxLength = 15;
        this.skin = 'default';
        this.rainbowHue = 0;
        this.sparkleParticles = [];
    }

    /**
     * Đặt skin cho trail
     */
    setSkin(skinKey) {
        this.skin = skinKey;
    }

    /**
     * Cập nhật trail từ HandTracker
     */
    updateFromTracker(handTrails) {
        for (const handType of ['left', 'right']) {
            const trackerTrail = handTrails[handType];
            if (trackerTrail && trackerTrail.length > 0) {
                this.trails[handType] = trackerTrail.map(p => ({
                    ...p,
                    age: 0
                }));
            } else {
                this.trails[handType] = this.trails[handType]
                    .map(p => ({ ...p, age: (p.age || 0) + 1 }))
                    .filter(p => p.age < 10);
            }
        }
        
        this.rainbowHue = (this.rainbowHue + 5) % 360;
        
        // Update sparkle particles
        this.sparkleParticles = this.sparkleParticles.filter(p => {
            p.life--;
            p.x += p.vx;
            p.y += p.vy;
            p.vy += 0.1;
            return p.life > 0;
        });
    }

    /**
     * Lấy màu cho trail
     */
    getColor(handType, index, total) {
        const skin = CONFIG.HAND_TRAIL_SKINS[this.skin] || CONFIG.HAND_TRAIL_SKINS.default;
        const baseColor = handType === 'left' ? skin.leftColor : skin.rightColor;
        
        if (baseColor === 'rainbow') {
            const hue = (this.rainbowHue + (index / total) * 60) % 360;
            return `hsl(${hue}, 100%, 60%)`;
        }
        return baseColor;
    }

    /**
     * Vẽ vệt sáng cho cả 2 tay
     */
    draw(ctx) {
        const skin = CONFIG.HAND_TRAIL_SKINS[this.skin] || CONFIG.HAND_TRAIL_SKINS.default;
        
        this.drawHandTrail(ctx, this.trails.left, 'left', skin);
        this.drawHandTrail(ctx, this.trails.right, 'right', skin);
        
        // Vẽ sparkle particles
        this.drawSparkles(ctx);
    }

    /**
     * Vẽ trail cho 1 tay
     */
    drawHandTrail(ctx, trail, handType, skin) {
        if (trail.length < 2) return;
        
        ctx.save();
        
        // Glow base
        ctx.shadowBlur = skin.glowSize || 20;
        
        // Vẽ qua các điểm
        for (let i = 1; i < trail.length; i++) {
            const p1 = trail[i - 1];
            const p2 = trail[i];
            const ratio = i / trail.length;
            const alpha = ratio * 0.9;
            const width = CONFIG.SLICE.TRAIL_WIDTH * ratio + 2;
            
            const color = this.getColor(handType, i, trail.length);
            ctx.strokeStyle = color;
            ctx.shadowColor = color;
            ctx.globalAlpha = alpha;
            ctx.lineWidth = width;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
            
            if (skin.zigzag) {
                this.drawZigzag(ctx, p1, p2);
            } else {
                ctx.beginPath();
                ctx.moveTo(p1.x, p1.y);
                ctx.lineTo(p2.x, p2.y);
                ctx.stroke();
            }
        }
        
        // Vẽ điểm sáng ở đầu (vị trí tay hiện tại)
        if (trail.length > 0) {
            const last = trail[trail.length - 1];
            const color = this.getColor(handType, trail.length, trail.length);
            
            // Tạo sparkles
            if (skin.hasParticles && trail.length > 1) {
                const prev = trail[trail.length - 2];
                const dx = last.x - prev.x;
                const dy = last.y - prev.y;
                const speed = Math.sqrt(dx * dx + dy * dy);
                
                if (speed > 5 && Math.random() < 0.5) {
                    this.sparkleParticles.push({
                        x: last.x + (Math.random() - 0.5) * 20,
                        y: last.y + (Math.random() - 0.5) * 20,
                        vx: (Math.random() - 0.5) * 3,
                        vy: (Math.random() - 0.5) * 3,
                        life: 20 + Math.random() * 20,
                        maxLife: 40,
                        color: skin.particleColor || color,
                        size: 2 + Math.random() * 3,
                        sparkle: skin.sparkle
                    });
                }
            }
            
            // Glow lớn
            const glowSize = skin.glowSize || 30;
            const gradient = ctx.createRadialGradient(
                last.x, last.y, 0,
                last.x, last.y, glowSize
            );
            gradient.addColorStop(0, 'rgba(255, 255, 255, 0.9)');
            gradient.addColorStop(0.3, color);
            gradient.addColorStop(1, 'rgba(0, 0, 0, 0)');
            
            ctx.globalAlpha = 1;
            ctx.fillStyle = gradient;
            ctx.beginPath();
            ctx.arc(last.x, last.y, glowSize, 0, Math.PI * 2);
            ctx.fill();
            
            // Điểm trắng ở trung tâm
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(last.x, last.y, 6, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }

    /**
     * Vẽ đường zigzag cho thunder skin
     */
    drawZigzag(ctx, p1, p2) {
        const dx = p2.x - p1.x;
        const dy = p2.y - p1.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const segments = Math.max(2, Math.floor(dist / 8));
        
        ctx.beginPath();
        ctx.moveTo(p1.x, p1.y);
        
        for (let i = 1; i < segments; i++) {
            const t = i / segments;
            const x = p1.x + dx * t;
            const y = p1.y + dy * t;
            
            // Perpendicular offset
            const offset = (Math.random() - 0.5) * 8;
            const perpX = -dy / dist * offset;
            const perpY = dx / dist * offset;
            
            ctx.lineTo(x + perpX, y + perpY);
        }
        
        ctx.lineTo(p2.x, p2.y);
        ctx.stroke();
    }

    /**
     * Vẽ sparkle particles
     */
    drawSparkles(ctx) {
        ctx.save();
        this.sparkleParticles.forEach(p => {
            const alpha = p.life / p.maxLife;
            ctx.globalAlpha = alpha;
            ctx.fillStyle = p.color;
            ctx.shadowColor = p.color;
            ctx.shadowBlur = 10;
            
            if (p.sparkle) {
                // Hình sao 4 cánh
                ctx.translate(p.x, p.y);
                ctx.rotate(p.life * 0.1);
                ctx.beginPath();
                ctx.moveTo(0, -p.size);
                ctx.lineTo(p.size * 0.3, -p.size * 0.3);
                ctx.lineTo(p.size, 0);
                ctx.lineTo(p.size * 0.3, p.size * 0.3);
                ctx.lineTo(0, p.size);
                ctx.lineTo(-p.size * 0.3, p.size * 0.3);
                ctx.lineTo(-p.size, 0);
                ctx.lineTo(-p.size * 0.3, -p.size * 0.3);
                ctx.closePath();
                ctx.fill();
                ctx.setTransform(1, 0, 0, 1, 0, 0);
            } else {
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
        });
        ctx.restore();
    }

    clear() {
        this.trails.left = [];
        this.trails.right = [];
        this.sparkleParticles = [];
    }
}

// ===========================================
// FlashEffect - Hiệu ứng flash khi chạm bom, freeze, etc.
// ===========================================

class FlashEffect {
    constructor() {
        this.intensity = 0;
        this.color = '#ff0000';
    }

    flash(color = '#ff0000', intensity = 0.7) {
        this.intensity = intensity;
        this.color = color;
    }

    update() {
        this.intensity *= 0.85;
    }

    draw(ctx, width, height) {
        if (this.intensity > 0.01) {
            ctx.save();
            ctx.globalAlpha = this.intensity;
            ctx.fillStyle = this.color;
            ctx.fillRect(0, 0, width, height);
            ctx.restore();
        }
    }
}

// ===========================================
// ScreenShake - Hiệu ứng rung màn hình
// ===========================================

class ScreenShake {
    constructor() {
        this.intensity = 0;
        this.duration = 0;
        this.elapsed = 0;
        this.offsetX = 0;
        this.offsetY = 0;
    }

    shake(intensity = 10, duration = 300) {
        if (intensity > this.intensity) {
            this.intensity = intensity;
            this.duration = duration;
            this.elapsed = 0;
        }
    }

    update(deltaTime) {
        if (this.duration <= 0) {
            this.offsetX = 0;
            this.offsetY = 0;
            return;
        }
        
        this.elapsed += deltaTime;
        const progress = this.elapsed / this.duration;
        
        if (progress >= 1) {
            this.duration = 0;
            this.offsetX = 0;
            this.offsetY = 0;
            return;
        }
        
        const damping = 1 - progress;
        const angle = Math.random() * Math.PI * 2;
        this.offsetX = Math.cos(angle) * this.intensity * damping;
        this.offsetY = Math.sin(angle) * this.intensity * damping;
    }

    apply(ctx) {
        if (this.duration > 0) {
            ctx.save();
            ctx.translate(this.offsetX, this.offsetY);
        }
    }

    restore(ctx) {
        if (this.duration > 0) {
            ctx.restore();
        }
    }
}

// ===========================================
// SlowMotion - Hiệu ứng slow motion overlay
// ===========================================

class SlowMotionEffect {
    constructor() {
        this.active = false;
        this.duration = 0;
        this.elapsed = 0;
        this.factor = 0.3; // Tốc độ chậm
    }

    activate(duration = 3000) {
        this.active = true;
        this.duration = duration;
        this.elapsed = 0;
    }

    update(deltaTime) {
        if (!this.active) return;
        this.elapsed += deltaTime;
        if (this.elapsed >= this.duration) {
            this.active = false;
        }
    }

    /**
     * Lấy hệ số time cho game
     */
    getTimeMultiplier() {
        return this.active ? this.factor : 1;
    }

    /**
     * Vẽ overlay (viền xanh nhẹ)
     */
    draw(ctx, w, h) {
        if (!this.active) return;
        
        const remaining = (this.duration - this.elapsed) / this.duration;
        const pulse = (Math.sin(this.elapsed * 0.01) + 1) / 2 * 0.3 + 0.4;
        
        ctx.save();
        ctx.globalAlpha = pulse * remaining;
        
        // Vignette xanh
        const grad = ctx.createRadialGradient(w/2, h/2, Math.min(w, h) * 0.3, w/2, h/2, Math.max(w, h) * 0.7);
        grad.addColorStop(0, 'rgba(0, 100, 255, 0)');
        grad.addColorStop(1, 'rgba(0, 100, 255, 0.5)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);
        
        // Text
        if (remaining > 0.2) {
            ctx.globalAlpha = remaining;
            ctx.font = 'bold 32px Arial';
            ctx.textAlign = 'center';
            ctx.fillStyle = '#74b9ff';
            ctx.strokeStyle = '#000';
            ctx.lineWidth = 4;
            ctx.strokeText('🐌 SLOW MOTION', w/2, 60);
            ctx.fillText('🐌 SLOW MOTION', w/2, 60);
        }
        
        ctx.restore();
    }
}

if (typeof window !== 'undefined') {
    window.HandTrailEffect = HandTrailEffect;
    window.FlashEffect = FlashEffect;
    window.ScreenShake = ScreenShake;
    window.SlowMotionEffect = SlowMotionEffect;
}

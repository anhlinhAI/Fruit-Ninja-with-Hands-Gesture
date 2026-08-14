// ===========================================
// FRUIT.JS - Class Trái cây, Bom và Trái cây đặc biệt (v2)
// ===========================================

class Fruit {
    constructor(canvasWidth, canvasHeight, speedMultiplier = 1) {
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.speedMultiplier = speedMultiplier;
        
        // Random vị trí xuất phát
        const spawnFromLeft = Math.random() < 0.5;
        const padding = 100;
        
        if (spawnFromLeft) {
            this.x = Utils.randomFloat(padding, canvasWidth * 0.4);
            this.vx = Utils.randomFloat(2, 6) * speedMultiplier;
        } else {
            this.x = Utils.randomFloat(canvasWidth * 0.6, canvasWidth - padding);
            this.vx = Utils.randomFloat(-6, -2) * speedMultiplier;
        }
        
        this.y = canvasHeight + 50;
        this.vy = Utils.randomFloat(
            CONFIG.FRUIT.MAX_VELOCITY_Y,
            CONFIG.FRUIT.MIN_VELOCITY_Y
        ) * speedMultiplier;
        
        // Random loại trái cây
        this.fruitType = Utils.randomChoice(CONFIG.FRUIT.TYPES);
        this.size = CONFIG.FRUIT.SIZE;
        this.radius = this.size / 2;
        
        // Xoay
        this.rotation = 0;
        this.rotationSpeed = Utils.randomFloat(-0.1, 0.1);
        
        // Trạng thái
        this.sliced = false;
        this.alive = true;
        this.missed = false;
        this.frozen = false;  // Đóng băng
        this.points = this.fruitType.points;
        
        this.sliceAngle = 0;
    }

    update(timeMultiplier = 1) {
        if (!this.alive) return;
        
        if (this.frozen) {
            // Khi đóng băng, không di chuyển
            return;
        }
        
        this.x += this.vx * timeMultiplier;
        this.y += this.vy * timeMultiplier;
        this.vy += CONFIG.FRUIT.GRAVITY * timeMultiplier;
        this.rotation += this.rotationSpeed * timeMultiplier;
        
        if (this.y > this.canvasHeight + 100) {
            this.alive = false;
        }
    }

    draw(ctx) {
        if (!this.alive || this.sliced) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        // Hiệu ứng đóng băng
        if (this.frozen) {
            ctx.shadowColor = '#74b9ff';
            ctx.shadowBlur = 20;
        }
        
        // Shadow
        ctx.beginPath();
        ctx.arc(3, 3, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        ctx.fill();
        
        // Background
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.fruitType.color;
        ctx.globalAlpha = 0.3;
        ctx.fill();
        ctx.globalAlpha = 1;
        
        // Emoji
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.fruitType.emoji, 0, 0);
        
        // Frozen overlay
        if (this.frozen) {
            ctx.fillStyle = 'rgba(116, 185, 255, 0.4)';
            ctx.beginPath();
            ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
            ctx.fill();
        }
        
        ctx.restore();
    }

    contains(x, y) {
        return Utils.distance(this.x, this.y, x, y) <= this.radius;
    }

    getBoundingCircle() {
        return {
            x: this.x,
            y: this.y,
            radius: this.radius
        };
    }

    slice(angle = 0) {
        this.sliced = true;
        this.alive = false;
        this.sliceAngle = angle;
    }

    freeze(duration) {
        this.frozen = true;
        setTimeout(() => {
            this.frozen = false;
        }, duration);
    }

    isBomb() {
        return false;
    }

    isSpecial() {
        return false;
    }
}

// ===========================================
// Bomb - Bom
// ===========================================
class Bomb extends Fruit {
    constructor(canvasWidth, canvasHeight, speedMultiplier = 1) {
        super(canvasWidth, canvasHeight, speedMultiplier);
        
        this.fruitType = {
            emoji: CONFIG.BOMB.EMOJI,
            name: 'bomb',
            color: '#2c3e50',
            points: -CONFIG.BOMB.PENALTY
        };
        
        this.size = CONFIG.BOMB.SIZE;
        this.radius = this.size / 2;
        this.points = -CONFIG.BOMB.PENALTY;
        
        this.flashTimer = 0;
    }

    update(timeMultiplier = 1) {
        super.update(timeMultiplier);
        this.flashTimer += 0.2 * timeMultiplier;
    }

    draw(ctx) {
        if (!this.alive || this.sliced) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        const flashIntensity = (Math.sin(this.flashTimer) + 1) / 2;
        
        // Glow đỏ
        ctx.shadowColor = '#ff0000';
        ctx.shadowBlur = 15 + flashIntensity * 10;
        
        // Background
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 0, 0, ${0.3 + flashIntensity * 0.3})`;
        ctx.fill();
        
        // Emoji bom
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.fruitType.emoji, 0, 0);
        
        // Sparks (tia lửa từ ngòi)
        if (Math.random() < 0.3) {
            const sparkCount = 3;
            for (let i = 0; i < sparkCount; i++) {
                const angle = -Math.PI / 2 + (Math.random() - 0.5) * 0.5;
                const dist = this.radius + Math.random() * 15;
                const sx = Math.cos(angle) * dist;
                const sy = Math.sin(angle) * dist;
                ctx.fillStyle = `hsl(${Math.random() * 60 + 30}, 100%, 60%)`;
                ctx.beginPath();
                ctx.arc(sx, sy, 1 + Math.random() * 2, 0, Math.PI * 2);
                ctx.fill();
            }
        }
        
        ctx.restore();
    }

    isBomb() {
        return true;
    }
}

// ===========================================
// SpecialFruit - Trái cây đặc biệt với hiệu ứng
// ===========================================
class SpecialFruit extends Fruit {
    constructor(canvasWidth, canvasHeight, speedMultiplier = 1) {
        super(canvasWidth, canvasHeight, speedMultiplier);
        
        // Random loại special fruit dựa trên chance
        const specials = CONFIG.SPECIAL_FRUITS.TYPES;
        const totalChance = specials.reduce((sum, s) => sum + s.chance, 0);
        let roll = Math.random() * totalChance;
        
        let chosen = specials[0];
        for (const s of specials) {
            roll -= s.chance;
            if (roll <= 0) {
                chosen = s;
                break;
            }
        }
        
        this.fruitType = chosen;
        this.specialEffect = chosen.effect;
        this.effectDuration = chosen.effectDuration;
        this.size = CONFIG.FRUIT.SIZE * 1.1;  // Lớn hơn 1 chút
        this.radius = this.size / 2;
        this.points = chosen.points;
        
        // Glow timer
        this.glowTimer = 0;
        // Bay chậm hơn để dễ chém
        this.vy *= 0.85;
    }

    update(timeMultiplier = 1) {
        super.update(timeMultiplier);
        this.glowTimer += 0.15 * timeMultiplier;
    }

    draw(ctx) {
        if (!this.alive || this.sliced) return;
        
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        const pulse = (Math.sin(this.glowTimer) + 1) / 2;
        
        // Aura phát sáng (hào quang)
        ctx.shadowColor = this.fruitType.color;
        ctx.shadowBlur = 25 + pulse * 15;
        
        // Vòng aura ngoài
        const auraGrad = ctx.createRadialGradient(0, 0, this.radius, 0, 0, this.radius * 1.8);
        auraGrad.addColorStop(0, this.fruitType.color + 'aa');
        auraGrad.addColorStop(1, this.fruitType.color + '00');
        ctx.fillStyle = auraGrad;
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 1.8, 0, Math.PI * 2);
        ctx.fill();
        
        // Background
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.fruitType.color;
        ctx.globalAlpha = 0.5 + pulse * 0.3;
        ctx.fill();
        ctx.globalAlpha = 1;
        
        // Vòng tròn sáng quay
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.6;
        for (let i = 0; i < 6; i++) {
            const angle = (i / 6) * Math.PI * 2 + this.glowTimer * 0.5;
            const x1 = Math.cos(angle) * (this.radius + 5);
            const y1 = Math.sin(angle) * (this.radius + 5);
            const x2 = Math.cos(angle) * (this.radius + 12);
            const y2 = Math.sin(angle) * (this.radius + 12);
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();
        }
        ctx.globalAlpha = 1;
        
        // Emoji
        ctx.font = `${this.size}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.fruitType.emoji, 0, 0);
        
        ctx.restore();
    }

    isSpecial() {
        return true;
    }
}

if (typeof window !== 'undefined') {
    window.Fruit = Fruit;
    window.Bomb = Bomb;
    window.SpecialFruit = SpecialFruit;
}

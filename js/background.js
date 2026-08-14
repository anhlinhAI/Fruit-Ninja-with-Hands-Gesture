// ===========================================
// BACKGROUND.JS - Render các theme background
// ===========================================

class BackgroundRenderer {
    constructor() {
        this.currentTheme = 'webcam';
        this.particles = []; // Cho stars, leaves, etc.
        this.time = 0;
        this.initialized = {};
    }

    /**
     * Đặt theme
     */
    setTheme(themeKey) {
        this.currentTheme = themeKey;
        this.particles = [];
        this.initialized = {};
        
        const theme = CONFIG.BACKGROUNDS[themeKey];
        if (!theme) return;
        
        // Show/hide webcam
        const video = document.getElementById('webcam');
        if (theme.type === 'webcam') {
            video.style.display = 'block';
        } else {
            video.style.display = 'none';
        }
    }

    /**
     * Khởi tạo particles cho theme
     */
    initParticles(canvasWidth, canvasHeight) {
        const theme = CONFIG.BACKGROUNDS[this.currentTheme];
        if (!theme || theme.type === 'webcam') return;
        if (this.initialized[this.currentTheme]) return;
        
        switch (theme.decorations) {
            case 'stars':
                for (let i = 0; i < 200; i++) {
                    this.particles.push({
                        x: Math.random() * canvasWidth,
                        y: Math.random() * canvasHeight,
                        size: Math.random() * 2 + 0.5,
                        twinkle: Math.random() * Math.PI * 2,
                        twinkleSpeed: 0.02 + Math.random() * 0.03,
                        type: 'star'
                    });
                }
                // Thêm vài planet
                for (let i = 0; i < 3; i++) {
                    this.particles.push({
                        x: Math.random() * canvasWidth,
                        y: Math.random() * canvasHeight,
                        size: 30 + Math.random() * 40,
                        color: ['#ff6b6b', '#ffd93d', '#4ecdc4'][i],
                        type: 'planet'
                    });
                }
                break;
                
            case 'leaves':
                for (let i = 0; i < 30; i++) {
                    this.particles.push({
                        x: Math.random() * canvasWidth,
                        y: Math.random() * canvasHeight,
                        size: 15 + Math.random() * 15,
                        speed: 0.5 + Math.random() * 1.5,
                        sway: Math.random() * Math.PI * 2,
                        swaySpeed: 0.02 + Math.random() * 0.03,
                        rotation: Math.random() * Math.PI * 2,
                        rotSpeed: (Math.random() - 0.5) * 0.05,
                        emoji: ['🍃', '🌿', '🍂'][Math.floor(Math.random() * 3)],
                        type: 'leaf'
                    });
                }
                break;
                
            case 'beach':
                // Mây
                for (let i = 0; i < 8; i++) {
                    this.particles.push({
                        x: Math.random() * canvasWidth,
                        y: Math.random() * canvasHeight * 0.4,
                        size: 60 + Math.random() * 60,
                        speed: 0.2 + Math.random() * 0.3,
                        type: 'cloud'
                    });
                }
                // Chim biển
                for (let i = 0; i < 5; i++) {
                    this.particles.push({
                        x: Math.random() * canvasWidth,
                        y: 100 + Math.random() * 200,
                        speed: 0.5 + Math.random() * 1,
                        flapPhase: Math.random() * Math.PI * 2,
                        type: 'bird'
                    });
                }
                break;
                
            case 'dojo':
                // Cánh hoa anh đào rơi
                for (let i = 0; i < 40; i++) {
                    this.particles.push({
                        x: Math.random() * canvasWidth,
                        y: Math.random() * canvasHeight,
                        size: 8 + Math.random() * 8,
                        speed: 0.5 + Math.random() * 1,
                        sway: Math.random() * Math.PI * 2,
                        swaySpeed: 0.03 + Math.random() * 0.02,
                        rotation: Math.random() * Math.PI * 2,
                        rotSpeed: (Math.random() - 0.5) * 0.04,
                        type: 'sakura'
                    });
                }
                break;
        }
        
        this.initialized[this.currentTheme] = true;
    }

    /**
     * Render background
     */
    render(ctx, canvasWidth, canvasHeight) {
        this.time += 0.016;
        
        const theme = CONFIG.BACKGROUNDS[this.currentTheme];
        if (!theme) return;
        
        if (theme.type === 'webcam') {
            // Webcam đã hiển thị qua <video> element, không cần vẽ gì
            return;
        }
        
        // Init particles nếu chưa
        this.initParticles(canvasWidth, canvasHeight);
        
        // Vẽ gradient background
        this.drawGradient(ctx, canvasWidth, canvasHeight, theme.colors);
        
        // Vẽ decorations
        this.drawDecorations(ctx, canvasWidth, canvasHeight, theme);
    }

    /**
     * Vẽ gradient background
     */
    drawGradient(ctx, w, h, colors) {
        const gradient = ctx.createLinearGradient(0, 0, 0, h);
        if (colors.length === 2) {
            gradient.addColorStop(0, colors[0]);
            gradient.addColorStop(1, colors[1]);
        } else {
            colors.forEach((c, i) => {
                gradient.addColorStop(i / (colors.length - 1), c);
            });
        }
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, w, h);
    }

    /**
     * Vẽ decorations theo theme
     */
    drawDecorations(ctx, w, h, theme) {
        switch (theme.decorations) {
            case 'stars':
                this.drawStars(ctx, w, h);
                break;
            case 'leaves':
                this.drawLeaves(ctx, w, h);
                break;
            case 'beach':
                this.drawBeach(ctx, w, h);
                break;
            case 'dojo':
                this.drawDojo(ctx, w, h);
                break;
        }
    }

    /**
     * Vẽ sao và hành tinh
     */
    drawStars(ctx, w, h) {
        // Vẽ planets trước (phía sau)
        this.particles.filter(p => p.type === 'planet').forEach(p => {
            ctx.save();
            ctx.globalAlpha = 0.6;
            
            // Glow
            const grad = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size * 1.5);
            grad.addColorStop(0, p.color);
            grad.addColorStop(0.5, p.color + '88');
            grad.addColorStop(1, p.color + '00');
            ctx.fillStyle = grad;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size * 1.5, 0, Math.PI * 2);
            ctx.fill();
            
            // Body
            ctx.globalAlpha = 0.8;
            ctx.fillStyle = p.color;
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        });
        
        // Vẽ stars
        this.particles.filter(p => p.type === 'star').forEach(p => {
            p.twinkle += p.twinkleSpeed;
            const alpha = (Math.sin(p.twinkle) + 1) / 2 * 0.8 + 0.2;
            
            ctx.save();
            ctx.globalAlpha = alpha;
            ctx.fillStyle = '#ffffff';
            ctx.beginPath();
            ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            ctx.fill();
            
            // Cross sparkle for big stars
            if (p.size > 1.5) {
                ctx.strokeStyle = '#ffffff';
                ctx.globalAlpha = alpha * 0.5;
                ctx.lineWidth = 0.5;
                ctx.beginPath();
                ctx.moveTo(p.x - p.size * 3, p.y);
                ctx.lineTo(p.x + p.size * 3, p.y);
                ctx.moveTo(p.x, p.y - p.size * 3);
                ctx.lineTo(p.x, p.y + p.size * 3);
                ctx.stroke();
            }
            ctx.restore();
        });
    }

    /**
     * Vẽ lá rơi
     */
    drawLeaves(ctx, w, h) {
        this.particles.forEach(p => {
            // Update
            p.y += p.speed;
            p.sway += p.swaySpeed;
            p.x += Math.sin(p.sway) * 0.5;
            p.rotation += p.rotSpeed;
            
            if (p.y > h + 20) {
                p.y = -20;
                p.x = Math.random() * w;
            }
            
            // Draw
            ctx.save();
            ctx.globalAlpha = 0.7;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            ctx.font = `${p.size}px Arial`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(p.emoji, 0, 0);
            ctx.restore();
        });
    }

    /**
     * Vẽ bãi biển
     */
    drawBeach(ctx, w, h) {
        // Mặt trời
        const sunY = h * 0.4;
        const sunX = w * 0.5;
        const sunSize = 60;
        
        const sunGrad = ctx.createRadialGradient(sunX, sunY, 0, sunX, sunY, sunSize * 2);
        sunGrad.addColorStop(0, '#fff5b8');
        sunGrad.addColorStop(0.3, '#ffd93d');
        sunGrad.addColorStop(1, 'rgba(255, 217, 61, 0)');
        ctx.fillStyle = sunGrad;
        ctx.fillRect(sunX - sunSize * 2, sunY - sunSize * 2, sunSize * 4, sunSize * 4);
        
        ctx.fillStyle = '#fff5b8';
        ctx.beginPath();
        ctx.arc(sunX, sunY, sunSize, 0, Math.PI * 2);
        ctx.fill();
        
        // Mây
        this.particles.filter(p => p.type === 'cloud').forEach(p => {
            p.x += p.speed;
            if (p.x - p.size > w) {
                p.x = -p.size;
                p.y = Math.random() * h * 0.4;
            }
            
            ctx.save();
            ctx.fillStyle = 'rgba(255, 255, 255, 0.7)';
            // Vẽ mây bằng nhiều hình tròn
            for (let i = 0; i < 5; i++) {
                const offsetX = Math.cos(i * 1.2) * p.size * 0.3;
                const offsetY = Math.sin(i * 1.2) * p.size * 0.15;
                ctx.beginPath();
                ctx.arc(p.x + offsetX, p.y + offsetY, p.size * 0.4, 0, Math.PI * 2);
                ctx.fill();
            }
            ctx.restore();
        });
        
        // Chim
        this.particles.filter(p => p.type === 'bird').forEach(p => {
            p.x += p.speed;
            p.flapPhase += 0.1;
            if (p.x > w + 20) {
                p.x = -20;
                p.y = 100 + Math.random() * 200;
            }
            
            ctx.save();
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.beginPath();
            const flap = Math.sin(p.flapPhase) * 5;
            ctx.moveTo(p.x - 10, p.y + flap);
            ctx.quadraticCurveTo(p.x, p.y - 5, p.x + 10, p.y + flap);
            ctx.stroke();
            ctx.restore();
        });
    }

    /**
     * Vẽ Dojo (cánh hoa anh đào rơi + cổng)
     */
    drawDojo(ctx, w, h) {
        // Vẽ cổng torii ở xa (silhouette)
        ctx.save();
        ctx.fillStyle = 'rgba(0, 0, 0, 0.3)';
        const toriiX = w * 0.5;
        const toriiY = h * 0.7;
        const toriiW = 200;
        const toriiH = 120;
        // Cột
        ctx.fillRect(toriiX - toriiW/2 - 10, toriiY, 12, toriiH);
        ctx.fillRect(toriiX + toriiW/2 - 2, toriiY, 12, toriiH);
        // Mái
        ctx.fillRect(toriiX - toriiW/2 - 30, toriiY - 5, toriiW + 60, 8);
        ctx.fillRect(toriiX - toriiW/2 - 25, toriiY - 18, toriiW + 50, 12);
        ctx.restore();
        
        // Cánh hoa anh đào
        this.particles.forEach(p => {
            if (p.type !== 'sakura') return;
            
            p.y += p.speed;
            p.sway += p.swaySpeed;
            p.x += Math.sin(p.sway) * 0.8;
            p.rotation += p.rotSpeed;
            
            if (p.y > h + 20) {
                p.y = -20;
                p.x = Math.random() * w;
            }
            
            ctx.save();
            ctx.globalAlpha = 0.8;
            ctx.translate(p.x, p.y);
            ctx.rotate(p.rotation);
            
            // Vẽ cánh hoa hình bầu dục hồng
            ctx.fillStyle = '#ffb7c5';
            ctx.beginPath();
            ctx.ellipse(0, 0, p.size * 0.6, p.size * 0.4, 0, 0, Math.PI * 2);
            ctx.fill();
            
            ctx.restore();
        });
    }
}

if (typeof window !== 'undefined') {
    window.BackgroundRenderer = BackgroundRenderer;
}

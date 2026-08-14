// ===========================================
// COLLISION.JS - Phát hiện chém trái cây
// ===========================================

class CollisionDetector {
    /**
     * Kiểm tra xem tay có chém trúng trái cây không
     * @param {Object} handSegment - đoạn chuyển động của tay {p1, p2, velocity}
     * @param {Fruit} fruit - trái cây
     * @returns {Object|null} - Thông tin va chạm hoặc null
     */
    static checkSlice(handSegment, fruit) {
        if (!handSegment || !fruit.alive || fruit.sliced) {
            return null;
        }
        
        // Vận tốc tay phải đủ lớn (trừ khi là bom thì cũng tính chạm nhẹ)
        const minVelocity = fruit.isBomb() 
            ? CONFIG.SLICE.MIN_VELOCITY * 0.5 
            : CONFIG.SLICE.MIN_VELOCITY;
        
        if (handSegment.velocity < minVelocity) {
            return null;
        }
        
        // Kiểm tra đường đi của tay có cắt qua trái cây không
        const circle = fruit.getBoundingCircle();
        const intersects = Utils.lineIntersectsCircle(
            handSegment.p1,
            handSegment.p2,
            circle
        );
        
        if (intersects) {
            // Tính góc chém
            const angle = Math.atan2(
                handSegment.p2.y - handSegment.p1.y,
                handSegment.p2.x - handSegment.p1.x
            );
            
            return {
                fruit: fruit,
                position: { x: fruit.x, y: fruit.y },
                angle: angle,
                velocity: handSegment.velocity
            };
        }
        
        return null;
    }

    /**
     * Kiểm tra tất cả trái cây với cả 2 tay
     * @param {HandTracker} handTracker
     * @param {Array<Fruit>} fruits
     * @returns {Array<Object>} - Danh sách va chạm
     */
    static checkAllCollisions(handTracker, fruits) {
        const collisions = [];
        
        // Kiểm tra với cả 2 tay
        for (const handType of ['left', 'right']) {
            const segment = handTracker.getHandSegment(handType);
            if (!segment) continue;
            
            for (const fruit of fruits) {
                const collision = this.checkSlice(segment, fruit);
                if (collision) {
                    collisions.push({
                        ...collision,
                        handType: handType
                    });
                    // Đánh dấu để không kiểm tra trùng
                    fruit.sliced = true;
                }
            }
        }
        
        return collisions;
    }
}

if (typeof window !== 'undefined') {
    window.CollisionDetector = CollisionDetector;
}

// ===========================================
// HANDTRACKER.JS - Module nhận diện tay với MediaPipe
// ===========================================

class HandTracker {
    constructor(videoElement, canvasWidth, canvasHeight) {
        this.video = videoElement;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        
        // Lưu lịch sử vị trí tay để tính vận tốc và vẽ trail
        this.handTrails = {
            left: [],
            right: []
        };
        
        // Vị trí tay hiện tại
        this.hands = {
            left: null,
            right: null
        };
        
        this.hands_model = null;
        this.camera = null;
        this.isReady = false;
        this.onResultsCallback = null;
        
        // FPS counter
        this.lastFrameTime = performance.now();
        this.frameCount = 0;
        this.fps = 0;
    }

    /**
     * Khởi tạo MediaPipe Hands
     */
    async initialize() {
        try {
            // Tạo instance Hands của MediaPipe
            this.hands_model = new Hands({
                locateFile: (file) => {
                    return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
                }
            });

            this.hands_model.setOptions({
                maxNumHands: CONFIG.HAND_TRACKING.MAX_NUM_HANDS,
                modelComplexity: CONFIG.HAND_TRACKING.MODEL_COMPLEXITY,
                minDetectionConfidence: CONFIG.HAND_TRACKING.MIN_DETECTION_CONFIDENCE,
                minTrackingConfidence: CONFIG.HAND_TRACKING.MIN_TRACKING_CONFIDENCE
            });

            this.hands_model.onResults((results) => this.handleResults(results));
            
            console.log('✓ MediaPipe Hands đã khởi tạo');
            return true;
        } catch (error) {
            console.error('Lỗi khởi tạo MediaPipe:', error);
            throw new Error('Không thể khởi tạo mô hình AI. Vui lòng kiểm tra kết nối internet.');
        }
    }

    /**
     * Khởi động camera và bắt đầu xử lý
     */
    async startCamera() {
        try {
            // Kiểm tra browser hỗ trợ
            if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
                throw new Error('Trình duyệt không hỗ trợ camera API');
            }

            // Yêu cầu quyền truy cập camera
            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    width: { ideal: CONFIG.CAMERA.WIDTH },
                    height: { ideal: CONFIG.CAMERA.HEIGHT },
                    facingMode: CONFIG.CAMERA.FACING_MODE
                },
                audio: false
            });

            this.video.srcObject = stream;
            
            // Đợi video sẵn sàng
            await new Promise((resolve) => {
                this.video.onloadedmetadata = () => {
                    this.video.play();
                    resolve();
                };
            });

            console.log(`✓ Camera đã khởi động: ${this.video.videoWidth}x${this.video.videoHeight}`);

            // Khởi tạo MediaPipe Camera helper
            this.camera = new Camera(this.video, {
                onFrame: async () => {
                    if (this.hands_model && this.isReady) {
                        await this.hands_model.send({ image: this.video });
                    }
                },
                width: CONFIG.CAMERA.WIDTH,
                height: CONFIG.CAMERA.HEIGHT
            });

            await this.camera.start();
            this.isReady = true;
            
            return true;
        } catch (error) {
            console.error('Lỗi camera:', error);
            
            let errorMessage = 'Không thể truy cập camera';
            if (error.name === 'NotAllowedError') {
                errorMessage = 'Bạn đã từ chối quyền truy cập camera. Vui lòng cấp quyền và thử lại.';
            } else if (error.name === 'NotFoundError') {
                errorMessage = 'Không tìm thấy camera nào trên thiết bị này.';
            } else if (error.name === 'NotReadableError') {
                errorMessage = 'Camera đang được sử dụng bởi ứng dụng khác.';
            } else if (error.message) {
                errorMessage = error.message;
            }
            
            throw new Error(errorMessage);
        }
    }

    /**
     * Xử lý kết quả từ MediaPipe
     */
    handleResults(results) {
        // Cập nhật FPS
        const now = performance.now();
        this.frameCount++;
        if (now - this.lastFrameTime >= 1000) {
            this.fps = Math.round((this.frameCount * 1000) / (now - this.lastFrameTime));
            this.frameCount = 0;
            this.lastFrameTime = now;
        }

        // Reset hands
        const newHands = { left: null, right: null };

        if (results.multiHandLandmarks && results.multiHandedness) {
            for (let i = 0; i < results.multiHandLandmarks.length; i++) {
                const landmarks = results.multiHandLandmarks[i];
                const handedness = results.multiHandedness[i];
                
                // MediaPipe trả về handedness theo góc nhìn camera
                // Vì ta lật gương video, nên đổi lại
                // 'Left' của MediaPipe = tay phải thực tế của user
                const isLeftHand = handedness.label === 'Right'; // Đảo do flip
                const handType = isLeftHand ? 'left' : 'right';
                
                // Landmark index 8 = đầu ngón trỏ
                // Landmark index 9 = giữa lòng bàn tay (MCP của ngón giữa)
                const indexTip = landmarks[8];
                const palmCenter = landmarks[9];
                
                // Chuyển đổi tọa độ normalized (0-1) sang pixel
                // Vì video bị flip, ta lật x lại
                const x = (1 - indexTip.x) * this.canvasWidth;
                const y = indexTip.y * this.canvasHeight;
                
                const palmX = (1 - palmCenter.x) * this.canvasWidth;
                const palmY = palmCenter.y * this.canvasHeight;
                
                newHands[handType] = {
                    x: x,
                    y: y,
                    palmX: palmX,
                    palmY: palmY,
                    confidence: handedness.score,
                    landmarks: landmarks
                };
                
                // Cập nhật trail
                this.updateTrail(handType, x, y);
            }
        }

        // Reset trails của tay không còn nhìn thấy
        if (!newHands.left) this.handTrails.left = [];
        if (!newHands.right) this.handTrails.right = [];
        
        this.hands = newHands;

        // Gọi callback nếu có
        if (this.onResultsCallback) {
            this.onResultsCallback(this.hands, this.handTrails);
        }
    }

    /**
     * Cập nhật vệt sáng theo tay
     */
    updateTrail(handType, x, y) {
        const trail = this.handTrails[handType];
        trail.push({ x, y, time: performance.now() });
        
        // Giới hạn độ dài trail
        while (trail.length > CONFIG.HAND_TRACKING.TRAIL_LENGTH) {
            trail.shift();
        }
    }

    /**
     * Tính vận tốc tay từ trail
     */
    getHandVelocity(handType) {
        const trail = this.handTrails[handType];
        if (trail.length < 2) return 0;
        
        const last = trail[trail.length - 1];
        const prev = trail[trail.length - 2];
        
        return Utils.distance(last.x, last.y, prev.x, prev.y);
    }

    /**
     * Lấy đoạn thẳng của chuyển động tay (dùng cho phát hiện chém)
     */
    getHandSegment(handType) {
        const trail = this.handTrails[handType];
        if (trail.length < 2) return null;
        
        return {
            p1: trail[trail.length - 2],
            p2: trail[trail.length - 1],
            velocity: this.getHandVelocity(handType)
        };
    }

    /**
     * Đăng ký callback khi có kết quả mới
     */
    onResults(callback) {
        this.onResultsCallback = callback;
    }

    /**
     * Cập nhật kích thước canvas (khi resize)
     */
    updateCanvasSize(width, height) {
        this.canvasWidth = width;
        this.canvasHeight = height;
    }

    /**
     * Tạm dừng tracking
     */
    pause() {
        this.isReady = false;
    }

    /**
     * Tiếp tục tracking
     */
    resume() {
        this.isReady = true;
    }

    /**
     * Dừng hoàn toàn
     */
    async stop() {
        this.isReady = false;
        if (this.camera) {
            this.camera.stop();
        }
        if (this.video.srcObject) {
            this.video.srcObject.getTracks().forEach(track => track.stop());
            this.video.srcObject = null;
        }
    }

    /**
     * Lấy FPS hiện tại
     */
    getFPS() {
        return this.fps;
    }
}

if (typeof window !== 'undefined') {
    window.HandTracker = HandTracker;
}

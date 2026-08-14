// ===========================================
// AUDIO.JS - Quản lý âm thanh và nhạc nền
// ===========================================

class AudioManager {
    constructor() {
        this.ctx = null;
        this.musicGainNode = null;
        this.sfxGainNode = null;
        
        // Cài đặt từ settings
        this.musicVolume = 0.4;
        this.sfxVolume = 0.7;
        this.musicEnabled = true;
        this.sfxEnabled = true;
        
        // Background music
        this.musicOscillators = [];
        this.musicTimeoutIds = [];
        this.isMusicPlaying = false;
        this.currentMusicMode = 'classic';
        
        this.initialized = false;
    }

    /**
     * Khởi tạo Audio Context (cần user gesture)
     */
    init() {
        if (this.initialized) return;
        
        try {
            this.ctx = new (window.AudioContext || window.webkitAudioContext)();
            
            // Tạo gain nodes riêng cho music và sfx
            this.musicGainNode = this.ctx.createGain();
            this.musicGainNode.gain.value = this.musicVolume;
            this.musicGainNode.connect(this.ctx.destination);
            
            this.sfxGainNode = this.ctx.createGain();
            this.sfxGainNode.gain.value = this.sfxVolume;
            this.sfxGainNode.connect(this.ctx.destination);
            
            this.initialized = true;
            
            // Áp dụng settings ngay nếu có
            if (typeof Settings !== 'undefined' && Settings.getAll) {
                this.applySettings(Settings.getAll());
            }
        } catch (e) {
            console.warn('Audio context initialization failed:', e);
        }
    }

    /**
     * Resume context nếu bị suspend
     */
    resume() {
        if (this.ctx && this.ctx.state === 'suspended') {
            this.ctx.resume();
        }
    }

    /**
     * Áp dụng cài đặt từ Settings
     */
    applySettings(settings) {
        this.musicVolume = settings.musicVolume;
        this.sfxVolume = settings.sfxVolume;
        this.musicEnabled = settings.musicEnabled;
        this.sfxEnabled = settings.sfxEnabled;
        
        if (this.musicGainNode) {
            this.musicGainNode.gain.value = this.musicEnabled ? this.musicVolume : 0;
        }
        if (this.sfxGainNode) {
            this.sfxGainNode.gain.value = this.sfxEnabled ? this.sfxVolume : 0;
        }
    }

    // =====================================================
    // SOUND EFFECTS - Hiệu ứng âm thanh chất lượng
    // =====================================================

    /**
     * Tạo một note âm thanh tổng hợp
     */
    createNote(freq, duration, type = 'sine', envelope = null, volume = 1.0) {
        if (!this.initialized || !this.sfxEnabled) return;
        
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            const gain = this.ctx.createGain();
            
            osc.type = type;
            osc.frequency.setValueAtTime(freq, now);
            
            // Envelope: Attack-Decay-Sustain-Release
            const env = envelope || { attack: 0.01, decay: 0.1, sustain: 0.5, release: 0.1 };
            const peakVolume = volume * 0.3;
            
            gain.gain.setValueAtTime(0, now);
            gain.gain.linearRampToValueAtTime(peakVolume, now + env.attack);
            gain.gain.linearRampToValueAtTime(peakVolume * env.sustain, now + env.attack + env.decay);
            gain.gain.linearRampToValueAtTime(0.001, now + duration);
            
            osc.connect(gain);
            gain.connect(this.sfxGainNode);
            
            osc.start(now);
            osc.stop(now + duration + 0.05);
            
            return { osc, gain };
        } catch (e) {
            return null;
        }
    }

    /**
     * Slice sound - âm thanh chém quả (whoosh ngắn)
     */
    playSlice() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        try {
            const now = this.ctx.currentTime;
            
            // Whoosh effect dùng noise + filter
            const bufferSize = this.ctx.sampleRate * 0.15;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
            }
            
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            
            const filter = this.ctx.createBiquadFilter();
            filter.type = 'bandpass';
            filter.frequency.setValueAtTime(2000, now);
            filter.frequency.exponentialRampToValueAtTime(800, now + 0.15);
            filter.Q.value = 5;
            
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.4, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.15);
            
            noise.connect(filter);
            filter.connect(gain);
            gain.connect(this.sfxGainNode);
            
            noise.start(now);
            noise.stop(now + 0.15);
        } catch (e) {}
    }

    /**
     * Combo sound - cao dần theo level
     */
    playCombo(level) {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        const baseFreq = 600 + level * 100;
        const duration = 0.2;
        
        // 2 notes harmonic
        this.createNote(baseFreq, duration, 'square', 
            { attack: 0.01, decay: 0.05, sustain: 0.6, release: 0.1 }, 0.5);
        this.createNote(baseFreq * 1.5, duration, 'sine',
            { attack: 0.01, decay: 0.05, sustain: 0.5, release: 0.1 }, 0.4);
    }

    /**
     * Critical hit sound - nổi bật
     */
    playCritical() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        // Chord rising
        const notes = [400, 600, 800, 1200];
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createNote(freq, 0.3, 'square', null, 0.6);
            }, i * 30);
        });
    }

    /**
     * Bomb explosion - âm trầm dữ dội
     */
    playBomb() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        try {
            const now = this.ctx.currentTime;
            
            // Low frequency boom
            const osc1 = this.ctx.createOscillator();
            osc1.type = 'sawtooth';
            osc1.frequency.setValueAtTime(80, now);
            osc1.frequency.exponentialRampToValueAtTime(20, now + 0.4);
            
            const gain1 = this.ctx.createGain();
            gain1.gain.setValueAtTime(0.6, now);
            gain1.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
            
            osc1.connect(gain1);
            gain1.connect(this.sfxGainNode);
            osc1.start(now);
            osc1.stop(now + 0.4);
            
            // Crash noise
            const bufferSize = this.ctx.sampleRate * 0.3;
            const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
            const data = buffer.getChannelData(0);
            for (let i = 0; i < bufferSize; i++) {
                data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / bufferSize, 2);
            }
            
            const noise = this.ctx.createBufferSource();
            noise.buffer = buffer;
            
            const noiseGain = this.ctx.createGain();
            noiseGain.gain.setValueAtTime(0.5, now);
            noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
            
            noise.connect(noiseGain);
            noiseGain.connect(this.sfxGainNode);
            noise.start(now);
            noise.stop(now + 0.3);
        } catch (e) {}
    }

    /**
     * Special fruit pickup - âm magical
     */
    playSpecial(effectType) {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        // Chord nâng dần
        const baseChord = {
            slowmo: [392, 494, 587, 740],     // G major
            freeze: [440, 554, 659, 880],      // A
            doublescore: [523, 659, 784, 1047], // C
            heal: [349, 440, 523, 698],        // F
            none: [493, 622, 740, 988]         // B
        };
        
        const chord = baseChord[effectType] || baseChord.none;
        chord.forEach((freq, i) => {
            setTimeout(() => {
                this.createNote(freq, 0.5, 'sine', 
                    { attack: 0.02, decay: 0.1, sustain: 0.8, release: 0.3 }, 0.5);
            }, i * 50);
        });
    }

    /**
     * Heart pickup - âm trìu mến
     */
    playHeal() {
        this.playSpecial('heal');
        setTimeout(() => {
            this.createNote(880, 0.3, 'sine', null, 0.4);
        }, 200);
    }

    /**
     * Achievement unlock - âm thanh fanfare
     */
    playAchievement() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        const notes = [523, 659, 784, 1047]; // C-E-G-C
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createNote(freq, 0.4, 'square',
                    { attack: 0.01, decay: 0.05, sustain: 0.7, release: 0.2 }, 0.5);
            }, i * 100);
        });
    }

    /**
     * UI button click
     */
    playClick() {
        this.createNote(800, 0.05, 'square', 
            { attack: 0.001, decay: 0.02, sustain: 0.3, release: 0.02 }, 0.3);
    }

    /**
     * UI hover
     */
    playHover() {
        this.createNote(1200, 0.03, 'sine', 
            { attack: 0.001, decay: 0.01, sustain: 0.3, release: 0.01 }, 0.2);
    }

    /**
     * Game over
     */
    playGameOver() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        const notes = [523, 466, 415, 349]; // C-Bb-Ab-F (descending)
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createNote(freq, 0.5, 'triangle',
                    { attack: 0.05, decay: 0.1, sustain: 0.7, release: 0.3 }, 0.5);
            }, i * 200);
        });
    }

    /**
     * Game start
     */
    playGameStart() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        const notes = [392, 523, 659, 784]; // G-C-E-G
        notes.forEach((freq, i) => {
            setTimeout(() => {
                this.createNote(freq, 0.2, 'square', null, 0.5);
            }, i * 80);
        });
    }

    /**
     * Miss - khi để trái cây rơi
     */
    playMiss() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        this.createNote(220, 0.2, 'sawtooth',
            { attack: 0.01, decay: 0.05, sustain: 0.5, release: 0.15 }, 0.3);
    }

    /**
     * Freeze sound
     */
    playFreeze() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        // Tinkling effect
        for (let i = 0; i < 6; i++) {
            setTimeout(() => {
                const freq = 1500 + Math.random() * 1000;
                this.createNote(freq, 0.1, 'sine', null, 0.3);
            }, i * 30);
        }
    }

    /**
     * Slowmo sound
     */
    playSlowmo() {
        if (!this.initialized || !this.sfxEnabled) return;
        this.resume();
        
        try {
            const now = this.ctx.currentTime;
            const osc = this.ctx.createOscillator();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(800, now);
            osc.frequency.exponentialRampToValueAtTime(200, now + 0.6);
            
            const gain = this.ctx.createGain();
            gain.gain.setValueAtTime(0.4, now);
            gain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
            
            osc.connect(gain);
            gain.connect(this.sfxGainNode);
            osc.start(now);
            osc.stop(now + 0.6);
        } catch (e) {}
    }

    // =====================================================
    // BACKGROUND MUSIC - Nhạc nền procedural
    // =====================================================

    /**
     * Phát nhạc nền theo mode
     */
    playMusic(mode = 'classic') {
        if (!this.initialized || !this.musicEnabled) return;
        this.stopMusic();
        
        this.isMusicPlaying = true;
        this.currentMusicMode = mode;
        this.resume();
        
        // Chọn melody theo mode
        if (mode === 'zen') {
            this.playZenMusic();
        } else if (mode === 'bombStorm') {
            this.playIntenseMusic();
        } else {
            this.playClassicMusic();
        }
    }

    /**
     * Classic music - vui tươi, sôi động
     */
    playClassicMusic() {
        // Bass line + melody
        const bassNotes = [130, 130, 196, 130, 174, 174, 196, 130]; // C-C-G-C-F-F-G-C
        const melodyNotes = [
            [523, 587, 659, 784, 659, 587, 523, 392],  // Pattern 1
            [659, 698, 784, 880, 784, 698, 659, 523],  // Pattern 2
        ];
        
        let beatIndex = 0;
        let measureCount = 0;
        
        const playBeat = () => {
            if (!this.isMusicPlaying) return;
            
            const tempo = 130; // BPM
            const beatDuration = 60000 / tempo / 2; // ms per eighth note
            
            // Bass
            this.createNote(bassNotes[beatIndex % bassNotes.length], 0.4, 'triangle',
                { attack: 0.02, decay: 0.1, sustain: 0.6, release: 0.2 }, 0.3 * (this.musicGainNode ? 1 : 0));
            
            // Melody (mỗi 2 beats)
            if (beatIndex % 2 === 0) {
                const pattern = melodyNotes[Math.floor(measureCount / 8) % melodyNotes.length];
                const noteIdx = (beatIndex / 2) % pattern.length;
                this.createNote(pattern[noteIdx], 0.3, 'square',
                    { attack: 0.01, decay: 0.05, sustain: 0.5, release: 0.15 }, 0.15);
            }
            
            beatIndex++;
            if (beatIndex % 8 === 0) measureCount++;
            
            const id = setTimeout(playBeat, beatDuration);
            this.musicTimeoutIds.push(id);
        };
        
        playBeat();
    }

    /**
     * Zen music - yên tĩnh, êm dịu
     */
    playZenMusic() {
        const ambientNotes = [261, 329, 392, 523, 659]; // C major pentatonic
        
        const playAmbient = () => {
            if (!this.isMusicPlaying) return;
            
            const note = ambientNotes[Math.floor(Math.random() * ambientNotes.length)];
            const octave = Math.random() < 0.3 ? 0.5 : 1;
            
            try {
                const now = this.ctx.currentTime;
                const osc = this.ctx.createOscillator();
                osc.type = 'sine';
                osc.frequency.value = note * octave;
                
                const gain = this.ctx.createGain();
                const peakVol = 0.15;
                gain.gain.setValueAtTime(0, now);
                gain.gain.linearRampToValueAtTime(peakVol, now + 1);
                gain.gain.linearRampToValueAtTime(peakVol, now + 2);
                gain.gain.linearRampToValueAtTime(0, now + 4);
                
                osc.connect(gain);
                gain.connect(this.musicGainNode);
                osc.start(now);
                osc.stop(now + 4.5);
            } catch (e) {}
            
            const id = setTimeout(playAmbient, 1500 + Math.random() * 1500);
            this.musicTimeoutIds.push(id);
        };
        
        playAmbient();
    }

    /**
     * Intense music - cho mode bom storm
     */
    playIntenseMusic() {
        const bassPattern = [82, 82, 110, 82, 82, 82, 98, 110];
        let beatIndex = 0;
        
        const playBeat = () => {
            if (!this.isMusicPlaying) return;
            
            const beatDuration = 200; // 150 BPM, fast
            
            // Heavy bass
            this.createNote(bassPattern[beatIndex % bassPattern.length], 0.2, 'sawtooth',
                { attack: 0.01, decay: 0.05, sustain: 0.6, release: 0.1 }, 0.3);
            
            // Hi-hat
            if (beatIndex % 2 === 1) {
                try {
                    const bufferSize = this.ctx.sampleRate * 0.05;
                    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
                    const data = buffer.getChannelData(0);
                    for (let i = 0; i < bufferSize; i++) {
                        data[i] = (Math.random() * 2 - 1) * 0.3 * (1 - i / bufferSize);
                    }
                    const noise = this.ctx.createBufferSource();
                    noise.buffer = buffer;
                    const ngain = this.ctx.createGain();
                    ngain.gain.value = 0.15;
                    noise.connect(ngain);
                    ngain.connect(this.musicGainNode);
                    noise.start();
                } catch (e) {}
            }
            
            beatIndex++;
            const id = setTimeout(playBeat, beatDuration);
            this.musicTimeoutIds.push(id);
        };
        
        playBeat();
    }

    /**
     * Dừng nhạc nền
     */
    stopMusic() {
        this.isMusicPlaying = false;
        this.musicTimeoutIds.forEach(id => clearTimeout(id));
        this.musicTimeoutIds = [];
        this.musicOscillators.forEach(osc => {
            try { osc.stop(); } catch (e) {}
        });
        this.musicOscillators = [];
    }

    /**
     * Set music volume real-time
     */
    setMusicVolume(volume) {
        this.musicVolume = volume;
        if (this.musicGainNode) {
            this.musicGainNode.gain.value = this.musicEnabled ? volume : 0;
        }
    }

    /**
     * Set sfx volume real-time
     */
    setSfxVolume(volume) {
        this.sfxVolume = volume;
        if (this.sfxGainNode) {
            this.sfxGainNode.gain.value = this.sfxEnabled ? volume : 0;
        }
    }

    setMusicEnabled(enabled) {
        this.musicEnabled = enabled;
        if (this.musicGainNode) {
            this.musicGainNode.gain.value = enabled ? this.musicVolume : 0;
        }
        if (!enabled) this.stopMusic();
    }

    setSfxEnabled(enabled) {
        this.sfxEnabled = enabled;
        if (this.sfxGainNode) {
            this.sfxGainNode.gain.value = enabled ? this.sfxVolume : 0;
        }
    }
}

// Singleton
const GameAudio = new AudioManager();

if (typeof window !== 'undefined') {
    window.GameAudio = GameAudio;
    window.AudioManager = AudioManager;
}

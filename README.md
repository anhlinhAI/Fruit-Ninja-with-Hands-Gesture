# 🥷 Fruit Ninja Hand v2.0 - Phiên bản nâng cấp

Mini game Fruit Ninja điều khiển bằng cử chỉ tay qua webcam, sử dụng AI nhận diện tay (MediaPipe). 

## 🎉 Tính năng mới trong v2.0

### 🎵 Âm thanh chất lượng cao
- Nhạc nền procedural cho từng chế độ (Classic, Zen, Bomb Storm)
- 15+ hiệu ứng âm thanh riêng biệt (slice whoosh, combo, critical, bomb explosion, freeze, slow-mo, achievement fanfare...)
- Điều chỉnh âm lượng riêng cho nhạc nền và SFX

### 🌟 Trái cây đặc biệt (5 loại)
- 🍍 **Dứa vàng** - Slow Motion 3 giây
- ❄️ **Băng** - Đóng băng tất cả trái cây 2 giây
- ⭐ **Sao** - X2 điểm trong 10 giây
- ❤️ **Trái tim** - Hồi 1 mạng (hoặc +50 điểm nếu đã max)
- 💎 **Kim cương** - +100 điểm thưởng

### 💣 Bom được nâng cấp
- Hiển thị tia lửa từ ngòi (sparks effect)
- Hiệu ứng nổ chân thực với khói + pháo hoa
- Screen shake khi chạm bom
- Âm thanh nổ trầm dữ dội

### 🎮 5 chế độ chơi
1. **🎮 Cổ điển** - Chế độ truyền thống
2. **⏱️ Đấu thời gian** - 60 giây ghi điểm tối đa
3. **🧘 Thư giãn** - Không bom, không mạng
4. **💀 Sinh tồn** - Tốc độ tăng dần theo thời gian
5. **💥 Bão Bom** - Toàn bom, chỉ chém trái cây hiếm

### ✨ 6 Skin trail tay
- ✋ Mặc định (cyan/magenta)
- ⚔️ Katana (trắng bạc)
- 🔥 Lửa (cam đỏ + sparks)
- ⚡ Sấm sét (vàng zigzag)
- 🌈 Cầu vồng (đổi màu)
- 💎 Kim cương (lấp lánh)

### 🌅 5 Backgrounds
- 📷 Camera (mặc định)
- ⛩️ Dojo Nhật (hoa anh đào rơi)
- 🌌 Vũ trụ (sao + hành tinh)
- 🌴 Rừng nhiệt đới (lá rơi)
- 🌅 Hoàng hôn (mây + chim biển)

### 🏆 17 Thành tích
- Chia thành các nhóm: Tổng số trái cây, Combo, Điểm số, Critical, Special fruits, Modes
- Notification fanfare đẹp khi unlock
- Theo dõi progress cho mỗi achievement

### ⚡ Critical Hit System
- Vung tay cực nhanh để critical (x3 điểm)
- Screen shake + flash hiệu ứng
- Text "CRITICAL!" nổi bật

### ⚙️ Settings đầy đủ
**Tab Audio:**
- Bật/tắt nhạc nền
- Bật/tắt SFX
- Volume riêng cho từng loại

**Tab Visual:**
- Hiển thị FPS
- Bật/tắt vệt sáng tay
- Bật/tắt rung màn hình
- Bật/tắt particle effects

**Tab Gameplay:**
- Số mạng (1-10)
- Tần suất xuất hiện trái cây (300-2500ms)
- Tỷ lệ bom (0-50%)
- Tốc độ trái cây (0.5x-2.0x)
- Bật/tắt Critical Hit
- Thời gian giữ combo (400-2000ms)

---

## 📁 Cấu trúc source code (v2.0)

```
fruit-ninja-hand/
│
├── index.html                  # File chính - mở để chơi
├── README.md                   # File hướng dẫn này
├── start-server.bat            # Script chạy server (Windows .bat)
├── start-server.ps1            # Script PowerShell
│
├── css/
│   └── style.css               # CSS giao diện
│
└── js/
    ├── config.js               # ⚙️  Cấu hình (modes, skins, achievements)
    ├── utils.js                # 🛠️  Hàm tiện ích chung
    ├── audio.js                # 🎵 [MỚI] Audio Manager với synthesizer
    ├── settings.js             # 🎛️ [MỚI] Quản lý settings
    ├── achievements.js         # 🏆 [MỚI] Hệ thống thành tích
    ├── background.js           # 🌅 [MỚI] Render các theme background
    ├── handTracker.js          # ✋ MediaPipe Hand tracking
    ├── fruit.js                # 🍎 Class Fruit, Bomb, SpecialFruit
    ├── particle.js             # ✨ Particle effects
    ├── effects.js              # 💫 Hand trail, flash, screen shake, slow motion
    ├── collision.js            # 💥 Phát hiện chém
    ├── game.js                 # 🎮 Game logic chính
    ├── ui.js                   # 🎨 [MỚI] Quản lý UI screens
    └── main.js                 # 🚪 Entry point
```

---

## 💻 Yêu cầu hệ thống

- **Hệ điều hành**: Windows 10 / Windows 11 (64-bit)
- **Trình duyệt**: Chrome 90+, Edge 90+, Firefox 88+
- **Webcam**: 720p trở lên
- **CPU**: Intel Core i3 thế hệ 8+ hoặc tương đương
- **RAM**: 4GB+
- **Internet**: Cần để tải mô hình AI lần đầu

---

## 🚀 Cài đặt và chạy

### Cách 1: Dùng file .bat (Đơn giản nhất)
1. Giải nén thư mục `fruit-ninja-hand`
2. Double-click vào `start-server.bat`
3. Trình duyệt tự mở `http://localhost:8000`
4. Cấp quyền camera khi được hỏi

### Cách 2: Python
```bash
cd duong-dan/den/fruit-ninja-hand
python -m http.server 8000
```
Mở `http://localhost:8000`

### Cách 3: VS Code Live Server
1. Cài extension "Live Server"
2. Mở thư mục, chuột phải vào `index.html`
3. Chọn "Open with Live Server"

---

## 🎮 Cách chơi

### Cơ bản
- ✋ Đưa tay vào khung hình camera
- 🍎 Vung tay nhanh để chém trái cây
- 💣 Tránh chạm vào bom!
- ⚡ Vung tay **cực nhanh** để Critical (x3 điểm)

### Combo
Chém liên tục trong 0.8s (có thể tùy chỉnh) để được combo:
- Combo x2: điểm x1.5
- Combo x3: điểm x2.0
- Combo x5: thành tích "Combo Killer"
- Combo x10: thành tích "Combo Master"

### Phím tắt
- **ESC** - Tạm dừng / Tiếp tục / Đóng overlay
- **SPACE** - Tiếp tục khi đang pause

### Hệ thống điểm
| Hành động | Điểm |
|-----------|------|
| Chém táo, cam | +10 |
| Chém chuối, dâu, nho, đào | +15 |
| Chém dưa hấu, kiwi | +20 |
| 🍍 Dứa vàng | +50 + Slow-mo |
| ❄️ Băng | +30 + Freeze |
| ⭐ Sao | +30 + x2 score |
| ❤️ Trái tim | +25 + heal |
| 💎 Kim cương | +100 |
| Chém phải bom | -30 + mất 1 mạng |
| Critical Hit | x3 điểm |

---

## ⚙️ Tùy chỉnh nâng cao

### Thêm trái cây mới
Trong `js/config.js`, mục `FRUIT.TYPES`:
```javascript
{ emoji: '🥭', name: 'mango', color: '#ffaa00', points: 25 }
```

### Thêm skin trail tay mới
Trong `js/config.js`, mục `HAND_TRAIL_SKINS`:
```javascript
mySkin: {
    name: 'Tên skin',
    icon: '⭐',
    leftColor: '#color1',
    rightColor: '#color2',
    glowSize: 25,
    hasParticles: true,
    description: 'Mô tả'
}
```

### Thêm background mới
Trong `js/config.js`, mục `BACKGROUNDS`:
```javascript
myBg: {
    name: 'Tên background',
    icon: '🎨',
    type: 'gradient',
    colors: ['#color1', '#color2'],
    decorations: 'stars', // 'stars', 'leaves', 'sakura', 'beach', null
    description: 'Mô tả'
}
```

### Thêm achievement mới
Trong `js/config.js`, mục `ACHIEVEMENTS`:
```javascript
{
    id: 'my_achievement',
    name: 'Tên thành tích',
    description: 'Mô tả',
    icon: '🎖️',
    condition: { type: 'totalFruits', value: 1000 }
}
```

Các condition types: `totalFruits`, `combo`, `singleGameScore`, `noBombGame`, `criticals`, `allFruitTypes`, `timeAttackScore`, `survivalTime`, `specialFruits`, `modesPlayed`

---

## 🔧 Khắc phục sự cố

### Camera không hoạt động
- Đảm bảo dùng `http://localhost` chứ KHÔNG phải `file://`
- Cấp quyền camera trong trình duyệt
- Đóng các app khác đang dùng camera (Zoom, Skype, etc.)
- Settings → Privacy → Camera → Bật cho trình duyệt (Windows 10/11)

### FPS thấp / Lag
Trong `js/config.js`, đặt:
```javascript
HAND_TRACKING: {
    MODEL_COMPLEXITY: 0,  // Lite mode
}
CAMERA: {
    WIDTH: 640,
    HEIGHT: 480
}
```

Hoặc trong Settings (in-game):
- Tắt Particle Effects
- Tắt Screen Shake
- Tắt Hand Trail

### Không nghe thấy âm thanh
- Click bất kỳ đâu trên trang để khởi động Audio Context
- Kiểm tra Settings → Audio → bật Music/SFX
- Volume slider không ở 0%

### Vung tay không chém được
- Vung **nhanh và dứt khoát** hơn
- Kiểm tra vệt sáng có hiển thị không
- Trong `js/config.js`, giảm `SLICE.MIN_VELOCITY` xuống 10

---

## 🎓 Thông tin kỹ thuật

### Công nghệ
- **MediaPipe Hands** - 21-point hand tracking
- **HTML5 Canvas API** - Render
- **Web Audio API** - Synthesize âm thanh procedural
- **LocalStorage** - Lưu progress, achievements, settings
- **getUserMedia** - Truy cập webcam

### Kiến trúc
- **Module pattern** với từng file đảm nhận 1 vai trò riêng
- **Event-driven** - Settings có observer pattern
- **Singleton** - GameAudio, Settings, Achievements
- **Component-based** - Mỗi entity (Fruit, Bomb, Particle) là class riêng

---

## 🌐 Deploy online

### GitHub Pages (miễn phí)
1. Push code lên GitHub repo
2. Settings → Pages → Branch: main → Save
3. Game tại `https://username.github.io/repo-name/`

### Netlify (miễn phí)
1. Đăng ký netlify.com
2. Drag & drop thư mục `fruit-ninja-hand`
3. Game online ngay lập tức

> ⚠️ Khi deploy online, **PHẢI dùng HTTPS**. Camera không hoạt động qua HTTP.

---

## 📝 License

Tự do sử dụng cho mục đích học tập và phi thương mại.

---

**🎮 Chúc bạn chơi vui và đạt full 17 achievements! 🏆**

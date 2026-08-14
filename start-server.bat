@echo off
chcp 65001 >nul
title Fruit Ninja Hand - Local Server

echo.
echo ===============================================
echo    🥷 FRUIT NINJA HAND - LOCAL SERVER 🍉
echo ===============================================
echo.

REM Kiểm tra Python
where python >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [LỖI] Không tìm thấy Python trên hệ thống!
    echo.
    echo Vui lòng cài đặt Python từ: https://www.python.org/downloads/
    echo Lưu ý: Khi cài đặt, hãy tích chọn "Add Python to PATH"
    echo.
    echo Sau khi cài xong, mở lại file này để chạy game.
    echo.
    pause
    exit /b 1
)

REM Hiển thị phiên bản Python
echo [INFO] Đã tìm thấy Python:
python --version
echo.

REM Chuyển đến thư mục chứa file .bat này
cd /d "%~dp0"

REM Kiểm tra index.html có tồn tại không
if not exist "index.html" (
    echo [LỖI] Không tìm thấy file index.html!
    echo File .bat này phải nằm cùng thư mục với index.html
    echo.
    pause
    exit /b 1
)

REM Tìm port trống (bắt đầu từ 8000)
set PORT=8000
:check_port
netstat -an | findstr ":%PORT% " | findstr "LISTENING" >nul
if %ERRORLEVEL% EQU 0 (
    set /a PORT+=1
    if %PORT% GTR 8010 (
        echo [LỖI] Không tìm thấy port trống từ 8000-8010
        pause
        exit /b 1
    )
    goto check_port
)

echo [INFO] Đang khởi động server trên port %PORT%...
echo [INFO] URL: http://localhost:%PORT%
echo.
echo ===============================================
echo  ⚠️  KHÔNG ĐÓNG CỬA SỔ NÀY KHI ĐANG CHƠI GAME!
echo  Đóng cửa sổ này sẽ tắt server.
echo  Để tắt server: Nhấn Ctrl+C hoặc đóng cửa sổ.
echo ===============================================
echo.

REM Mở trình duyệt sau 2 giây
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:%PORT%"

REM Chạy server Python
python -m http.server %PORT%

echo.
echo [INFO] Server đã dừng.
pause

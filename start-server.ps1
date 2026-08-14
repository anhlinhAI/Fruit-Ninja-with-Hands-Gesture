# Fruit Ninja Hand - Local Server (PowerShell)
# Chạy file này bằng cách: chuột phải -> Run with PowerShell

$Host.UI.RawUI.WindowTitle = "Fruit Ninja Hand - Local Server"

Write-Host ""
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "   FRUIT NINJA HAND - LOCAL SERVER" -ForegroundColor Yellow
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Kiểm tra Python
$python = Get-Command python -ErrorAction SilentlyContinue
if (-not $python) {
    Write-Host "[LỖI] Không tìm thấy Python!" -ForegroundColor Red
    Write-Host ""
    Write-Host "Vui lòng cài đặt Python từ: https://www.python.org/downloads/" -ForegroundColor Yellow
    Write-Host "Lưu ý: Khi cài, tích chọn 'Add Python to PATH'" -ForegroundColor Yellow
    Write-Host ""
    Read-Host "Nhấn Enter để thoát"
    exit 1
}

Write-Host "[INFO] Đã tìm thấy Python:" -ForegroundColor Green
python --version
Write-Host ""

# Chuyển đến thư mục script
Set-Location -Path $PSScriptRoot

# Kiểm tra index.html
if (-not (Test-Path "index.html")) {
    Write-Host "[LỖI] Không tìm thấy index.html!" -ForegroundColor Red
    Read-Host "Nhấn Enter để thoát"
    exit 1
}

# Tìm port trống
$port = 8000
while ($port -le 8010) {
    $tcpConnection = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue
    if (-not $tcpConnection) {
        break
    }
    $port++
}

if ($port -gt 8010) {
    Write-Host "[LỖI] Không tìm thấy port trống" -ForegroundColor Red
    Read-Host "Nhấn Enter để thoát"
    exit 1
}

Write-Host "[INFO] Đang khởi động server trên port $port..." -ForegroundColor Green
Write-Host "[INFO] URL: http://localhost:$port" -ForegroundColor Green
Write-Host ""
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host "  KHÔNG ĐÓNG CỬA SỔ NÀY KHI ĐANG CHƠI!" -ForegroundColor Yellow
Write-Host "  Để tắt server: Nhấn Ctrl+C" -ForegroundColor Yellow
Write-Host "===============================================" -ForegroundColor Cyan
Write-Host ""

# Mở trình duyệt sau 2 giây
Start-Job -ScriptBlock {
    param($p)
    Start-Sleep -Seconds 2
    Start-Process "http://localhost:$p"
} -ArgumentList $port | Out-Null

# Chạy server
python -m http.server $port

Write-Host ""
Write-Host "[INFO] Server đã dừng." -ForegroundColor Yellow
Read-Host "Nhấn Enter để thoát"

# Lottery Program Startup Script
# Xi'an Zhongke Xiguang Aerospace Technology Co., Ltd.

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "   Lottery Program Startup" -ForegroundColor Green
Write-Host "   Xi'an Zhongke Xiguang Aerospace" -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check Node.js
Write-Host "[INFO] Checking Node.js..." -ForegroundColor Yellow
if (!(Get-Command node -ErrorAction SilentlyContinue)) {
    Write-Host "[ERROR] Node.js not found!" -ForegroundColor Red
    Write-Host "Please install Node.js from: https://nodejs.org/" -ForegroundColor Red
    Read-Host "Press Enter to exit"
    exit 1
}

$nodeVersion = node -v
Write-Host "[SUCCESS] Node.js version: $nodeVersion" -ForegroundColor Green
Write-Host ""

# Check pnpm
Write-Host "[INFO] Checking pnpm..." -ForegroundColor Yellow
if (!(Get-Command pnpm -ErrorAction SilentlyContinue)) {
    Write-Host "[INFO] pnpm not found, installing..." -ForegroundColor Yellow
    npm install -g pnpm
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to install pnpm" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host "[SUCCESS] pnpm installed" -ForegroundColor Green
}

$pnpmVersion = pnpm -v
Write-Host "[SUCCESS] pnpm version: $pnpmVersion" -ForegroundColor Green
Write-Host ""

# Check dependencies
if (!(Test-Path "node_modules")) {
    Write-Host "[INFO] First run detected, installing dependencies..." -ForegroundColor Yellow
    Write-Host "This may take a few minutes, please wait..." -ForegroundColor Yellow
    Write-Host ""
    pnpm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "[ERROR] Failed to install dependencies" -ForegroundColor Red
        Read-Host "Press Enter to exit"
        exit 1
    }
    Write-Host ""
    Write-Host "[SUCCESS] Dependencies installed successfully" -ForegroundColor Green
    Write-Host ""
}

# Start development server
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "[STARTING] Launching lottery program..." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "Browser will open automatically" -ForegroundColor Yellow
Write-Host "If not, please visit: http://localhost:5173" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the program" -ForegroundColor Yellow
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

pnpm dev

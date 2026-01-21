@echo off
chcp 65001 >nul
cls
echo ========================================
echo    Lottery Program Startup
echo    Xi'an Zhongke Xiguang Aerospace
echo ========================================
echo.

:: Check if Node.js is installed
where node >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Node.js not detected, please install Node.js first
    echo Download: https://nodejs.org/
    pause
    exit /b 1
)

echo [INFO] Node.js version:
node -v
echo.

:: Check if pnpm is installed
where pnpm >nul 2>nul
if %ERRORLEVEL% NEQ 0 (
    echo [INFO] pnpm not detected, installing...
    npm install -g pnpm
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] pnpm installation failed
        pause
        exit /b 1
    )
    echo [SUCCESS] pnpm installed
    echo.
)

echo [INFO] pnpm version:
pnpm -v
echo.

:: Check if node_modules exists
if not exist "node_modules\" (
    echo [INFO] First run, installing dependencies...
    echo This may take a few minutes, please wait...
    echo.
    pnpm install
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Dependency installation failed
        pause
        exit /b 1
    )
    echo.
    echo [SUCCESS] Dependencies installed
    echo.
)

:: Start development server
echo ========================================
echo [STARTING] Launching lottery program...
echo ========================================
echo.
echo Browser will open automatically
echo If not, please visit: http://localhost:5173
echo.
echo Press Ctrl+C to stop the program
echo ========================================
echo.

pnpm dev

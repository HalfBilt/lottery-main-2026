@echo off
chcp 65001 >nul
title 停止抽奖程序

echo ========================================
echo   停止抽奖程序后台服务
echo ========================================
echo.

echo [处理] 正在查找并停止 pnpm dev 进程...
echo.

:: 查找并终止 node.exe 进程（通常是 Vite 开发服务器）
tasklist /FI "IMAGENAME eq node.exe" 2>NUL | find /I /N "node.exe">NUL
if "%ERRORLEVEL%"=="0" (
    echo 找到 Node.js 进程，正在停止...
    taskkill /F /IM node.exe /T >nul 2>&1
    echo.
    echo [✓] 抽奖程序已停止！
) else (
    echo [!] 未找到运行中的程序
)

echo.
echo 按任意键关闭...
pause >nul

@echo off
chcp 65001 >nul
title 抽奖程序启动

echo ========================================
echo   抽奖程序自动启动
echo ========================================
echo.

:: 检查 pnpm 是否安装
where pnpm >nul 2>nul
if %errorlevel% neq 0 (
    echo [错误] 未检测到 pnpm，正在安装...
    powershell -Command "iwr https://get.pnpm.io/install.ps1 -useb | iex"
    echo.
    echo pnpm 安装完成！
    echo.
    pause
)

:: 检查 node_modules 是否存在
if not exist "node_modules" (
    echo [信息] 首次运行，正在安装依赖...
    echo 这可能需要几分钟时间，请耐心等待...
    echo.
    call pnpm install
    if %errorlevel% neq 0 (
        echo.
        echo [错误] 依赖安装失败！
        echo.
        pause
        exit /b 1
    )
    echo.
    echo 依赖安装完成！
    echo.
)

:: 启动开发服务器
echo [启动] 正在启动抽奖程序...
echo.
echo 程序启动中，请稍候...
echo 浏览器会自动打开，请保持此窗口！
echo.
start pnpm dev --open

echo.
echo ========================================
echo   提示：请保持此窗口打开
echo ========================================
echo.
echo 如果浏览器没有自动打开，请手动访问:
echo http://localhost:5173
echo.
echo 按 Ctrl+C 可停止程序
echo.

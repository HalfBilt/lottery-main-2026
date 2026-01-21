@echo off
chcp 65001 >nul
title 抽奖程序后台运行

echo ========================================
echo   抽奖程序 - 后台启动脚本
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
)

:: 检查 node_modules 是否存在
if not exist "node_modules" (
    echo [信息] 首次运行，正在安装依赖...
    echo 这可能需要几分钟时间，请耐心等待...
    echo.
    call pnpm install
    echo.
    echo 依赖安装完成！
    echo.
)

:: 启动开发服务器（后台运行）
echo [启动] 正在后台启动抽奖程序...
echo.
start /B "抽奖程序服务器" pnpm dev

:: 等待服务启动
timeout /t 5 /nobreak >nul

:: 自动打开浏览器
echo [提示] 正在打开浏览器...
timeout /t 3 /nobreak >nul
start http://localhost:5173

echo.
echo ========================================
echo   程序已在后台运行！
echo ========================================
echo.
echo 浏览器地址: http://localhost:5173
echo.
echo [重要提示]
echo - 程序正在后台运行，关闭此窗口不会停止程序
echo - 如需停止程序，请使用 "停止后台.bat"
echo - 或者打开任务管理器结束 node.exe 进程
echo.
echo 按任意键关闭此窗口（程序继续运行）...
pause >nul

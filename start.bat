@echo off
echo ===================================
echo 仓储管理系统 - 快速启动脚本
echo ===================================
echo.

echo 正在检查 Node.js 环境...
node --version >nul 2>&1
if errorlevel 1 (
    echo [错误] 未检测到 Node.js，请先安装 Node.js ^(版本 >= 16.0.0^)
    echo 下载地址: https://nodejs.org/
    pause
    exit /b 1
)

echo [信息] Node.js 版本:
node --version

echo.
echo 正在进入前端目录...
cd /d "%~dp0frontend"

if not exist "package.json" (
    echo [错误] 未找到 package.json 文件，请确认目录结构正确
    pause
    exit /b 1
)

echo.
echo 正在检查依赖...
if not exist "node_modules" (
    echo [信息] 首次启动，正在安装依赖包...
    echo 这可能需要几分钟时间，请耐心等待...
    npm install
    if errorlevel 1 (
        echo [错误] 依赖安装失败，请检查网络连接或尝试手动安装
        pause
        exit /b 1
    )
    echo [成功] 依赖安装完成
) else (
    echo [信息] 依赖已存在，跳过安装
)

echo.
echo ===================================
echo 启动开发服务器...
echo ===================================
echo [信息] 应用将在 http://localhost:3000 启动
echo [信息] 默认登录账号:
echo   用户名: admin
echo   密码: 123456
echo.
echo [提示] 按 Ctrl+C 可以停止服务器
echo ===================================

npm run dev

echo.
echo 开发服务器已停止
pause
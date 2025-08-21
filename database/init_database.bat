@echo off
chcp 65001 > nul
echo ========================================
echo 仓储管理系统数据库初始化工具
echo ========================================
echo.

:input_info
set /p MYSQL_HOST="请输入MySQL主机地址 (默认: localhost): "
if "%MYSQL_HOST%"=="" set MYSQL_HOST=localhost

set /p MYSQL_PORT="请输入MySQL端口 (默认: 3306): "
if "%MYSQL_PORT%"=="" set MYSQL_PORT=3306

set /p MYSQL_USER="请输入MySQL用户名 (默认: root): "
if "%MYSQL_USER%"=="" set MYSQL_USER=root

set /p MYSQL_PASSWORD="请输入MySQL密码: "

echo.
echo 连接信息确认:
echo 主机: %MYSQL_HOST%
echo 端口: %MYSQL_PORT%
echo 用户: %MYSQL_USER%
echo.

:menu
echo 请选择操作:
echo 1. 完整初始化数据库 (推荐)
echo 2. 仅创建表结构
echo 3. 重置数据库到初始状态
echo 4. 测试数据库连接
echo 5. 退出
echo.
set /p choice="请输入选项 (1-5): "

if "%choice%"=="1" goto full_init
if "%choice%"=="2" goto structure_only
if "%choice%"=="3" goto reset_db
if "%choice%"=="4" goto test_connection
if "%choice%"=="5" goto exit
echo 无效选项，请重新选择
goto menu

:test_connection
echo.
echo 正在测试数据库连接...
mysql -h%MYSQL_HOST% -P%MYSQL_PORT% -u%MYSQL_USER% -p%MYSQL_PASSWORD% -e "SELECT 'MySQL连接成功!' as message, VERSION() as version;"
if %errorlevel% equ 0 (
    echo 数据库连接测试成功！
) else (
    echo 数据库连接失败，请检查连接信息！
)
echo.
pause
goto menu

:full_init
echo.
echo 开始完整初始化数据库...
echo 这将创建warehouse_management数据库并初始化所有数据
echo.
pause

echo 执行初始化脚本...
mysql -h%MYSQL_HOST% -P%MYSQL_PORT% -u%MYSQL_USER% -p%MYSQL_PASSWORD% < init\setup.sql

if %errorlevel% equ 0 (
    echo.
    echo ✅ 数据库初始化成功！
    echo.
    echo 默认登录账户:
    echo ===================================
    echo 用户名: admin     密码: 123456   (系统管理员)
    echo 用户名: manager   密码: 123456   (仓库经理)  
    echo 用户名: operator  密码: 123456   (操作员)
    echo ===================================
    echo.
    echo 数据库名: warehouse_management
    echo 连接地址: jdbc:mysql://%MYSQL_HOST%:%MYSQL_PORT%/warehouse_management
    echo.
) else (
    echo ❌ 数据库初始化失败！请检查错误信息。
)
pause
goto menu

:structure_only
echo.
echo 开始创建表结构...
mysql -h%MYSQL_HOST% -P%MYSQL_PORT% -u%MYSQL_USER% -p%MYSQL_PASSWORD% < scripts\01_create_tables.sql

if %errorlevel% equ 0 (
    echo ✅ 表结构创建成功！
) else (
    echo ❌ 表结构创建失败！
)
pause
goto menu

:reset_db
echo.
echo ⚠️  警告：重置操作将删除所有现有数据！
echo 确定要继续吗？
set /p confirm="输入 YES 确认重置，其他任意键取消: "
if not "%confirm%"=="YES" (
    echo 操作已取消
    pause
    goto menu
)

echo 执行数据库重置...
mysql -h%MYSQL_HOST% -P%MYSQL_PORT% -u%MYSQL_USER% -p%MYSQL_PASSWORD% < init\reset.sql

if %errorlevel% equ 0 (
    echo ✅ 数据库重置成功！
) else (
    echo ❌ 数据库重置失败！
)
pause
goto menu

:exit
echo.
echo 感谢使用仓储管理系统数据库初始化工具！
echo.
pause
exit

:error
echo.
echo 发生错误，请检查：
echo 1. MySQL服务是否正常运行
echo 2. 连接信息是否正确
echo 3. 用户是否有足够的权限
echo.
pause
goto menu
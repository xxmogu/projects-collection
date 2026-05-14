@echo off
chcp 65001 >nul
title 电商评论分析系统

:: ===== Python 路径配置（如已加入 PATH 可自行修改为 python） =====
set PYTHON=D:\python\python.exe

echo ========================================
echo    电商评论分析系统 - 启动中...
echo ========================================
echo.

:: 检查 Python
%PYTHON% --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未找到 Python (%PYTHON%)
    echo        请修改 start.bat 中的 PYTHON 路径或安装 Python
    pause
    exit /b 1
)

%PYTHON% --version

:: 检查依赖
echo [检查] 验证依赖...
%PYTHON% -c "import flask" 2>nul
if %errorlevel% neq 0 (
    echo [提示] 首次运行，正在安装依赖...
    %PYTHON% -m pip install -r requirements.txt
    if %errorlevel% neq 0 (
        echo [错误] 依赖安装失败
        pause
        exit /b 1
    )
)

echo [启动] 正在启动服务器...
echo [访问] http://localhost:5000
echo [提示] 按 Ctrl+C 停止服务
echo.

%PYTHON% app.py

pause

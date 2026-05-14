@echo off
chcp 65001 >nul
title 电商评论分析系统 - 一键部署

:: ===== Python 路径配置（如已加入 PATH 可自行修改为 python） =====
set PYTHON=D:\python\python.exe

echo ========================================
echo    电商评论分析系统 - 一键部署
echo ========================================
echo.

:: 检查 Python
%PYTHON% --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [错误] 未找到 Python (%PYTHON%)
    echo        请修改一键部署.bat 中的 PYTHON 路径或安装 Python
    pause
    exit /b 1
)

%PYTHON% --version

:: 创建目录
if not exist "uploads" mkdir uploads
if not exist "output" mkdir output
echo [OK] 目录检查完成

:: 安装依赖
echo [安装] 正在安装依赖...
%PYTHON% -m pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo [警告] 部分依赖安装可能失败
) else (
    echo [OK] 依赖安装完成
)

:: 启动
echo.
echo [启动] 正在启动服务器...
echo [访问] http://localhost:5000
echo [提示] 按 Ctrl+C 停止服务
echo.

%PYTHON% app.py

pause

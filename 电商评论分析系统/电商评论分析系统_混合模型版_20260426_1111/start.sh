#!/bin/bash
# 电商评论分析系统 - Linux/Mac 启动脚本

set -e

echo "========================================"
echo "  电商评论分析系统 - 启动中..."
echo "========================================"
echo ""

# 检查 Python
if ! command -v python3 &> /dev/null; then
    echo "[错误] 未找到 Python3，请安装 Python 3.7+"
    exit 1
fi

# 检查依赖
echo "[检查] 验证依赖..."
python3 -c "import flask" 2>/dev/null || {
    echo "[提示] 首次运行，正在安装依赖..."
    pip3 install -r requirements.txt
}

echo "[启动] 正在启动服务器..."
echo "[访问] http://localhost:5000"
echo "[提示] 按 Ctrl+C 停止服务"
echo ""

python3 app.py

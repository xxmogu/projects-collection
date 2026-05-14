# -*- coding: utf-8 -*-
"""
test_imports.py — 导入冒烟测试

直接运行: python tests/test_imports.py
一键验证所有依赖模块是否能正常导入。
"""

import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))


def test_import(name, source=None):
    """测试模块导入，打印结果"""
    try:
        if source:
            exec(f"import {source} as _mod")
        else:
            __import__(name)
        print(f"  [OK] {name}")
        return True
    except ImportError as e:
        print(f"  [FAIL] {name}: {e}")
        return False
    except Exception as e:
        print(f"  [WARN] {name}: 导入但出现异常: {e}")
        return True


def main():
    print("=" * 50)
    print("  电商评论分析系统 - 导入冒烟测试")
    print("=" * 50)
    print(f"  Python: {sys.version.split()[0]}")
    print()

    tests = [
        ("flask", "flask"),
        ("flask_cors", "flask_cors"),
        ("pandas", "pandas"),
        ("numpy", "numpy"),
        ("openpyxl", "openpyxl"),
        ("jieba", "jieba"),
        ("json", "json"),
        ("os", "os"),
        ("re", "re"),
        ("collections.Counter", "collections"),
        ("datetime", "datetime"),
    ]

    results = []
    for name, source in tests:
        ok = test_import(name, source)
        results.append(ok)

    # 可选依赖
    print()
    print("--- 可选依赖 ---")
    optional = [
        ("gensim", "gensim"),
        ("sklearn", "sklearn"),
        ("torch", "torch"),
    ]
    for name, source in optional:
        test_import(name, source)

    # 项目模块
    print()
    print("--- 项目模块 ---")
    try:
        import config as cfg
        print(f"  [OK] config (UPLOAD_FOLDER={cfg.UPLOAD_FOLDER})")
        results.append(True)
    except Exception as e:
        print(f"  [FAIL] config: {e}")
        results.append(False)

    try:
        from models import LexiconSentiment, HybridSentiment, HybridSentimentV2, LSTMSentiment
        print(f"  [OK] models (LexiconSentiment, HybridSentiment, HybridSentimentV2, LSTMSentiment)")
        results.append(True)
    except Exception as e:
        print(f"  [FAIL] models: {e}")
        results.append(False)

    # 汇总
    passed = sum(1 for r in results if r)
    total = len(results)
    print()
    print(f"结果: {passed}/{total} 通过")
    if passed == total:
        print("所有核心依赖导入正常！")
    else:
        print(f"有 {total - passed} 个模块导入失败，请检查安装。")
        sys.exit(1)


if __name__ == '__main__':
    main()

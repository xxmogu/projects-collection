"""
集成适配层 — Python ↔ TypeScript 框架桥接
==========================================

提供 iching_engine (Python) 与 iching-framework (TypeScript)
之间的数据序列化/反序列化、格式转换、行为等价验证。

核心功能：
1. 数据模型 → JSON 序列化（Python → TS 兼容格式）
2. JSON → 数据模型 反序列化（TS → Python 兼容格式）
3. 跨语言行为等价验证
4. 爻辞数据导出（供 TS 框架使用）
"""

import json
import hashlib
from dataclasses import asdict, is_dataclass
from datetime import date, datetime
from typing import Any, Optional

from .models import (
    YinYang, Wuxing, TrigramSymbol,
    Trigram, Line, ChangingLine, Hexagram,
    DivinationResult, HexagramReading,
)
from .engine import IChingEngine
from .daily import DailyHexagram
from .divination import DateBasedDivination, TimeBasedDivination, NumberBasedDivination
from .interfaces import IDivinationMethod, IInterpretationPlugin, IStorageBackend


# ============================================================
# 自定义 JSON 编码器（处理 dataclass、枚举、date 等）
# ============================================================

class IChingEncoder(json.JSONEncoder):
    """自定义 JSON 编码器，支持 iching 特有类型"""

    def default(self, obj):
        if is_dataclass(obj):
            result = {}
            for field_name in obj.__dataclass_fields__:
                value = getattr(obj, field_name)
                result[field_name] = self._serialize_value(value)
            return result
        if isinstance(obj, (YinYang, Wuxing, TrigramSymbol)):
            return obj.value if isinstance(obj, YinYang) else str(obj.value)
        if isinstance(obj, (date, datetime)):
            return obj.isoformat()
        if isinstance(obj, tuple):
            return list(obj)
        if isinstance(obj, (set, frozenset)):
            return list(obj)
        return super().default(obj)

    def _serialize_value(self, value):
        if is_dataclass(value):
            return self.default(value)
        if isinstance(value, (YinYang, Wuxing, TrigramSymbol)):
            return value.value if isinstance(value, YinYang) else str(value.value)
        if isinstance(value, (date, datetime)):
            return value.isoformat()
        if isinstance(value, tuple):
            return [self._serialize_value(v) for v in value]
        if isinstance(value, list):
            return [self._serialize_value(v) for v in value]
        if isinstance(value, dict):
            return {str(k): self._serialize_value(v) for k, v in value.items()}
        return value


def to_json(obj, indent: int = None) -> str:
    """将 iching 对象序列化为 JSON 字符串"""
    return json.dumps(obj, cls=IChingEncoder, ensure_ascii=False, indent=indent)


def to_dict(obj) -> dict:
    """将 iching 对象序列化为 Python dict"""
    return json.loads(to_json(obj))


# ============================================================
# DivinationResult → JSON（TS 框架兼容格式）
# ============================================================

def result_to_json(result: DivinationResult) -> dict:
    """将 DivinationResult 转换为 TS 框架兼容的 JSON dict"""
    return to_dict(result)


def reading_to_json(reading: HexagramReading) -> dict:
    """将 HexagramReading 转换为 TS 框架兼容的 JSON dict"""
    return to_dict(reading)


def hexagram_to_json(hexagram: Hexagram) -> dict:
    """将 Hexagram 转换为 TS 框架兼容的 JSON dict"""
    return to_dict(hexagram)


def trigram_to_json(trigram: Trigram) -> dict:
    """将 Trigram 转换为 TS 框架兼容的 JSON dict"""
    return to_dict(trigram)


# ============================================================
# 起卦结果导出（供 TS 框架对比验证）
# ============================================================

def divine_date_export(date_str: str) -> dict:
    """以指定日期起卦并导出为 JSON

    Args:
        date_str: 日期字符串 YYYY-MM-DD

    Returns:
        包含 hexagram_index, changing_lines, hash_info 等信息的 dict
    """
    d = date.fromisoformat(date_str)
    hash_bytes = hashlib.sha256(date_str.encode()).digest()

    result = DateBasedDivination.divine(d)

    return {
        "date": date_str,
        "sha256_hash": hash_bytes.hex(),
        "hexagram_index": result.original_hexagram.index,
        "hexagram_name": result.original_hexagram.name,
        "hexagram_name_cn": result.original_hexagram.name_cn,
        "hexagram_symbol": result.original_hexagram.symbol,
        "changing_lines": [cl.position for cl in result.changing_lines],
        "is_static": len(result.changing_lines) == 0,
        "changed_hexagram_index": (
            result.changed_hexagram.index if result.changed_hexagram else None
        ),
        "mutual_hexagram_index": (
            result.mutual_hexagram.index if result.mutual_hexagram else None
        ),
        "full_result": result_to_json(result),
    }


def divine_date_batch(dates: list[str]) -> list[dict]:
    """批量日期起卦并导出"""
    return [divine_date_export(d) for d in dates]


def divine_time_export(year: int, month: int, day: int, hour: int) -> dict:
    """时间起卦并导出"""
    dt = datetime(year, month, day, hour)
    result = TimeBasedDivination.divine(dt)

    return {
        "input": {"year": year, "month": month, "day": day, "hour": hour},
        "hexagram_index": result.original_hexagram.index,
        "hexagram_name_cn": result.original_hexagram.name_cn,
        "changing_lines": [cl.position for cl in result.changing_lines],
        "seed_info": result.seed_info,
        "full_result": result_to_json(result),
    }


def divine_numbers_export(n1: int, n2: int = None, n3: int = None) -> dict:
    """数字起卦并导出"""
    result = NumberBasedDivination.divine(n1, n2, n3)

    return {
        "input": {"n1": n1, "n2": n2, "n3": n3},
        "hexagram_index": result.original_hexagram.index,
        "hexagram_name_cn": result.original_hexagram.name_cn,
        "changing_lines": [cl.position for cl in result.changing_lines],
        "seed_info": result.seed_info,
        "full_result": result_to_json(result),
    }


# ============================================================
# 等价性验证
# ============================================================

def verify_date_equivalence(date_str: str, ts_hexagram_index: int,
                            ts_changing_lines: list[int]) -> dict:
    """验证指定日期 Python 引擎与 TS 框架结果是否等价

    Args:
        date_str: 日期 YYYY-MM-DD
        ts_hexagram_index: TypeScript 框架产生的卦序
        ts_changing_lines: TypeScript 框架产生的变爻位置列表

    Returns:
        {"equivalent": bool, "py_index": int, "ts_index": int, ...}
    """
    py_result = divine_date_export(date_str)
    py_index = py_result["hexagram_index"]
    py_changing = py_result["changing_lines"]

    same_index = py_index == ts_hexagram_index
    same_changing = py_changing == ts_changing_lines
    equivalent = same_index and same_changing

    return {
        "equivalent": equivalent,
        "date": date_str,
        "py_index": py_index,
        "ts_index": ts_hexagram_index,
        "py_changing_lines": py_changing,
        "ts_changing_lines": ts_changing_lines,
        "py_hexagram_name": py_result["hexagram_name_cn"],
        "message": (
            f"✅ 等价通过: {date_str} → 卦#{py_index}"
            if equivalent else
            f"❌ 不等价: PY=卦#{py_index}[{py_changing}], TS=卦#{ts_hexagram_index}[{ts_changing_lines}]"
        ),
    }


def verify_date_batch(test_cases: list[dict]) -> list[dict]:
    """批量验证日期等价性

    Args:
        test_cases: [{"date": "YYYY-MM-DD", "ts_index": int, "ts_changing": [int]}, ...]
    """
    results = []
    for case in test_cases:
        result = verify_date_equivalence(
            case["date"],
            case.get("ts_index", -1),
            case.get("ts_changing", []),
        )
        results.append(result)
    return results


# ============================================================
# 爻辞数据导出（供 TS 框架 hexagramDataLoader 使用）
# ============================================================

def export_line_data(output_path: str = None) -> dict:
    """导出全部 64 卦的爻辞数据为 JSON 格式

    供 TypeScript 框架的 hexagramDataLoader 加载使用。
    """
    from .hexagram_data import HEXAGRAM_MAP as HM

    line_data = {}
    for index, hexagram in HM.items():
        lines = []
        for line in hexagram.lines:
            lines.append({
                "position": line.position,
                "nature": line.nature.value,
                "text": line.text,
                "text_cn": line.text_cn,
                "is_central": line.is_central,
            })
        line_data[str(index)] = lines

    if output_path:
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(line_data, f, ensure_ascii=False, indent=2)

    return line_data


def export_all_hexagrams(output_path: str = None) -> dict:
    """导出全部 64 卦完整数据（含爻辞）为 JSON"""
    from .hexagram_data import HEXAGRAM_MAP as HM

    hexagrams = []
    for index, h in HM.items():
        hexagram_data = {
            "index": h.index,
            "name": h.name,
            "name_cn": h.name_cn,
            "pinyin": h.pinyin,
            "upper_trigram": trigram_to_json(h.upper_trigram),
            "lower_trigram": trigram_to_json(h.lower_trigram),
            "binary": h.binary,
            "judgment": h.judgment,
            "judgment_cn": h.judgment_cn,
            "image": h.image,
            "image_cn": h.image_cn,
            "lines": [
                {
                    "position": l.position,
                    "nature": l.nature.value,
                    "text": l.text,
                    "text_cn": l.text_cn,
                    "is_central": l.is_central,
                }
                for l in h.lines
            ],
            "attribute": h.attribute,
            "element": h.element,
            "direction": h.direction,
        }
        hexagrams.append(hexagram_data)

    result = {"hexagrams": hexagrams}

    if output_path:
        with open(output_path, 'w', encoding='utf-8') as f:
            json.dump(result, f, ensure_ascii=False, indent=2)

    return result


# ============================================================
# 集成检查
# ============================================================

def check_data_integrity() -> dict:
    """检查数据完整性，验证 Python 引擎内部一致性"""
    from .hexagram_data import HEXAGRAM_MAP, HEXAGRAM_BINARY_MAP
    from .trigrams import TRIGRAMS

    issues = []

    # 1. 检查 64 卦完整性
    if len(HEXAGRAM_MAP) != 64:
        issues.append(f"卦象数量异常: {len(HEXAGRAM_MAP)} (期望 64)")

    # 2. 检查每卦 6 爻
    for idx, h in HEXAGRAM_MAP.items():
        if len(h.lines) != 6:
            issues.append(f"卦#{idx} 爻数异常: {len(h.lines)} (期望 6)")

    # 3. 检查二进制一致性
    for idx, h in HEXAGRAM_MAP.items():
        expected_binary = "".join(
            str(l.nature.value) for l in reversed(h.lines)
        )
        if h.binary != expected_binary:
            issues.append(
                f"卦#{idx} 二进制不一致: actual={h.binary}, expected={expected_binary}"
            )

    # 4. 检查八卦数据
    if len(TRIGRAMS) != 8:
        issues.append(f"八卦数量异常: {len(TRIGRAMS)} (期望 8)")

    # 5. 检查 SHA-256 确定性
    test_date = "2026-05-08"
    r1 = DateBasedDivination.divine(date.fromisoformat(test_date))
    r2 = DateBasedDivination.divine(date.fromisoformat(test_date))
    if r1.original_hexagram.index != r2.original_hexagram.index:
        issues.append("SHA-256 确定性验证失败: 同一日期两次起卦结果不同")

    return {
        "status": "ok" if not issues else "issues_found",
        "hexagram_count": len(HEXAGRAM_MAP),
        "trigram_count": len(TRIGRAMS),
        "issues": issues,
    }

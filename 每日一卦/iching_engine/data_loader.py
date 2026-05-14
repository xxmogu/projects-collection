"""
统一数据加载器
--------------
从 data/ 目录加载 JSON 数据文件，转换为 Python 模型对象。
消除硬编码数据，实现数据与代码的分离。

数据目录位置：
  <project_root>/data/

支持的加载函数：
  - load_hexagrams()  → 从 data/zhouyi_64_hexagrams.json 加载 64 卦
"""

import json
import os
from pathlib import Path
from typing import Optional

from .models import Hexagram, Line, YinYang
from .trigrams import TRIGRAMS


def _get_data_dir() -> Path:
    """获取 data/ 目录的绝对路径"""
    # iching_engine/ 目录 → 项目根目录 → data/
    engine_dir = Path(__file__).resolve().parent
    project_root = engine_dir.parent
    return project_root / "data"


def _parse_trigram_name(json_value: str) -> str:
    """从 JSON 的上下卦字段提取八卦名。

    JSON 格式: "乾(天)", "坤(地)", "震(雷)"...
    提取纯卦名: "乾", "坤", "震"...
    """
    return json_value.split("(")[0]


def _yin_yang_from_str(s: str) -> YinYang:
    """将 JSON 中的 '阳'/'阴' 字符串转换为 YinYang 枚举"""
    if s == "阳":
        return YinYang.YANG
    if s == "阴":
        return YinYang.YIN
    raise ValueError(f"无效的阴阳值: {s!r}，期望 '阳' 或 '阴'")


def load_hexagrams() -> list[Hexagram]:
    """从 data/zhouyi_64_hexagrams.json 加载全部 64 卦。

    返回按卦序排列的 Hexagram 对象列表。
    """
    data_path = _get_data_dir() / "zhouyi_64_hexagrams.json"

    with open(data_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    hexagrams: list[Hexagram] = []

    for item in data["hexagrams"]:
        upper_name = _parse_trigram_name(item["upper_trigram"])
        lower_name = _parse_trigram_name(item["lower_trigram"])
        upper_trigram = TRIGRAMS[upper_name]
        lower_trigram = TRIGRAMS[lower_name]

        lines = tuple(
            Line(
                position=line["position"],
                nature=_yin_yang_from_str(line["yin_yang"]),
                text=line["original"],
                text_cn=line["explanation"],
                is_central=line["position"] in (2, 5),
            )
            for line in item["lines"]
        )

        hexagrams.append(
            Hexagram(
                index=item["index"],
                name=item["name"],
                name_cn=item["name_cn"],
                pinyin=item["pinyin"],
                upper_trigram=upper_trigram,
                lower_trigram=lower_trigram,
                binary=item["binary"],
                judgment=item["judgment"],
                judgment_cn=item["judgment_cn"],
                image=item["image"],
                image_cn=item["image_cn"],
                lines=lines,
                attribute=item["attribute"],
                element=item["element"],
                direction=item["direction"],
            )
        )

    # 按卦序排列
    hexagrams.sort(key=lambda h: h.index)
    return hexagrams


# 模块级缓存
_hexagrams_cache: Optional[list[Hexagram]] = None


def get_hexagrams() -> list[Hexagram]:
    """获取全部 64 卦（带缓存）。"""
    global _hexagrams_cache
    if _hexagrams_cache is None:
        _hexagrams_cache = load_hexagrams()
    return _hexagrams_cache

"""
六十四卦完整数据
----------------
包含周易六十四卦的卦名、卦辞、爻辞、彖传、大象传等完整数据。
爻辞排列：索引0=初爻, 1=二爻, 2=三爻, 3=四爻, 4=五爻, 5=上爻

数据来源：data/zhouyi_64_hexagrams.json（统一共享数据文件）
"""

from .models import Hexagram
from .data_loader import get_hexagrams

# 便捷引用八卦（保持向后兼容）
from .trigrams import TRIGRAMS

QIAN = TRIGRAMS["乾"]
KUN = TRIGRAMS["坤"]
ZHEN = TRIGRAMS["震"]
XUN = TRIGRAMS["巽"]
KAN = TRIGRAMS["坎"]
LI = TRIGRAMS["离"]
GEN = TRIGRAMS["艮"]
DUI = TRIGRAMS["兑"]

# ============ 从 data/ JSON 加载六十四卦 ============

HEXAGRAMS: list[Hexagram] = get_hexagrams()

# ============ 索引与查询 ============

# 卦序号 -> Hexagram
HEXAGRAM_MAP: dict[int, Hexagram] = {h.index: h for h in HEXAGRAMS}

# 卦名 -> Hexagram
HEXAGRAM_NAME_MAP: dict[str, Hexagram] = {h.name: h for h in HEXAGRAMS}

# 二进制 -> Hexagram（上→下）
HEXAGRAM_BINARY_MAP: dict[str, Hexagram] = {h.binary: h for h in HEXAGRAMS}

# 上下卦组合 -> Hexagram
HEXAGRAM_TRIGRAM_MAP: dict[tuple, Hexagram] = {
    (h.lower_trigram.name, h.upper_trigram.name): h for h in HEXAGRAMS
}


def get_hexagram(index: int = None, name: str = None,
                 binary: str = None) -> Hexagram:
    """多方式查询获取卦象"""
    if index is not None:
        return HEXAGRAM_MAP.get(index)
    if name is not None:
        return HEXAGRAM_NAME_MAP.get(name)
    if binary is not None:
        return HEXAGRAM_BINARY_MAP.get(binary)
    raise ValueError("至少需要提供 index、name 或 binary 之一")


def get_hexagram_by_trigrams(lower: str, upper: str) -> Hexagram:
    """根据上下卦名获取六十四卦"""
    return HEXAGRAM_TRIGRAM_MAP.get((lower, upper))


# 用九/用六特殊爻辞
YOUNG_JIU_TEXT = "用九：见群龙无首，吉"
YOUNG_JIU_CN = "群龙出现而没有一个自居为首，吉祥。天德不可为首，刚而能柔。"
YOUNG_LIU_TEXT = "用六：利永贞"
YOUNG_LIU_CN = "利于永远坚守正道。坤德在于柔顺持久。"

"""
八卦基础数据
-----------
包含先天八卦的基础信息，是构建六十四卦的基石。
八卦由阴阳三爻组合而成，代表自然界八种基本现象。
"""

from .models import Trigram, YinYang, Wuxing

# 八卦基础数据
# 爻序从上到下: (上爻, 中爻, 初爻)

TRIGRAMS: dict[str, Trigram] = {
    "乾": Trigram(
        name="乾",
        symbol="☰",
        element=Wuxing.JIN,
        direction="西北",
        attribute="健",
        nature="天",
        body_part="首",
        family="父",
        upper=YinYang.YANG,
        middle=YinYang.YANG,
        lower=YinYang.YANG,
    ),
    "兑": Trigram(
        name="兑",
        symbol="☱",
        element=Wuxing.JIN,
        direction="西",
        attribute="悦",
        nature="泽",
        body_part="口",
        family="少女",
        upper=YinYang.YIN,
        middle=YinYang.YANG,
        lower=YinYang.YANG,
    ),
    "离": Trigram(
        name="离",
        symbol="☲",
        element=Wuxing.HUO,
        direction="南",
        attribute="丽",
        nature="火",
        body_part="目",
        family="中女",
        upper=YinYang.YANG,
        middle=YinYang.YIN,
        lower=YinYang.YANG,
    ),
    "震": Trigram(
        name="震",
        symbol="☳",
        element=Wuxing.MU,
        direction="东",
        attribute="动",
        nature="雷",
        body_part="足",
        family="长男",
        upper=YinYang.YIN,
        middle=YinYang.YIN,
        lower=YinYang.YANG,
    ),
    "巽": Trigram(
        name="巽",
        symbol="☴",
        element=Wuxing.MU,
        direction="东南",
        attribute="入",
        nature="风",
        body_part="股",
        family="长女",
        upper=YinYang.YANG,
        middle=YinYang.YANG,
        lower=YinYang.YIN,
    ),
    "坎": Trigram(
        name="坎",
        symbol="☵",
        element=Wuxing.SHUI,
        direction="北",
        attribute="陷",
        nature="水",
        body_part="耳",
        family="中男",
        upper=YinYang.YIN,
        middle=YinYang.YANG,
        lower=YinYang.YIN,
    ),
    "艮": Trigram(
        name="艮",
        symbol="☶",
        element=Wuxing.TU,
        direction="东北",
        attribute="止",
        nature="山",
        body_part="手",
        family="少男",
        upper=YinYang.YANG,
        middle=YinYang.YIN,
        lower=YinYang.YIN,
    ),
    "坤": Trigram(
        name="坤",
        symbol="☷",
        element=Wuxing.TU,
        direction="西南",
        attribute="顺",
        nature="地",
        body_part="腹",
        family="母",
        upper=YinYang.YIN,
        middle=YinYang.YIN,
        lower=YinYang.YIN,
    ),
}

# 八卦序号（先天八卦数：乾1 兑2 离3 震4 巽5 坎6 艮7 坤8）
TRIGRAM_NUMBER: dict[int, str] = {
    1: "乾", 2: "兑", 3: "离", 4: "震",
    5: "巽", 6: "坎", 7: "艮", 8: "坤",
}

TRIGRAM_NUMBER_REVERSE: dict[str, int] = {
    v: k for k, v in TRIGRAM_NUMBER.items()
}

# 八卦五行相生相克关系
WUXING_CYCLE = {
    Wuxing.MU: Wuxing.HUO,    # 木生火
    Wuxing.HUO: Wuxing.TU,    # 火生土
    Wuxing.TU: Wuxing.JIN,    # 土生金
    Wuxing.JIN: Wuxing.SHUI,  # 金生水
    Wuxing.SHUI: Wuxing.MU,   # 水生木
}

WUXING_RESTRICT = {
    Wuxing.MU: Wuxing.TU,     # 木克土
    Wuxing.TU: Wuxing.SHUI,   # 土克水
    Wuxing.SHUI: Wuxing.HUO,  # 水克火
    Wuxing.HUO: Wuxing.JIN,   # 火克金
    Wuxing.JIN: Wuxing.MU,    # 金克木
}

TRIGRAM_MAP: dict[str, Trigram] = TRIGRAMS


def get_trigram_by_number(num: int) -> Trigram:
    """根据先天八卦数（1-8）获取八卦"""
    name = TRIGRAM_NUMBER.get(num)
    if name:
        return TRIGRAMS[name]
    raise ValueError(f"八卦序号需在1-8之间，收到: {num}")


def get_trigram_by_binary(binary: str) -> Trigram:
    """根据三爻二进制获取八卦（从上到下）"""
    for trigram in TRIGRAMS.values():
        if trigram.binary == binary:
            return trigram
    raise ValueError(f"无效的三爻二进制: {binary}")


def generate_wuxing_relation(a: Trigram, b: Trigram) -> str:
    """分析两卦五行关系（用于体用生克）"""
    ae, be = a.element, b.element
    if ae == be:
        return "比和"
    if WUXING_CYCLE.get(ae) == be:
        return "生"
    if WUXING_CYCLE.get(be) == ae:
        return "被生"
    if WUXING_RESTRICT.get(ae) == be:
        return "克"
    if WUXING_RESTRICT.get(be) == ae:
        return "被克"
    return "未知"

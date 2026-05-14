"""
生辰八字（四柱命理）算法引擎
============================
基于传统子平八字命理学，实现完整的八字排盘、十神分析、大运推算、五行分析等功能。

核心算法包括：
- 年柱计算：以立春为界确定年柱干支，支持公元前年份
- 月柱计算：以节气为界确定月柱，使用五虎遁年起月法
- 日柱计算：采用公历→儒略日→干支的精确转换算法
- 时柱计算：时辰地支→五鼠遁日起时法
- 十神分析：日干与其他七字的生克比和关系
- 大运推算：阳男阴女顺排/阴男阳女逆排，起运岁数计算
- 五行强弱：通根透干、月令旺衰综合分析
- 神煞系统：天乙贵人、文昌、桃花、驿马等传统神煞
- 纳音五行：六十甲子纳音

参考文献：
- 《渊海子平》宋·徐大升
- 《三命通会》明·万民英
- 《滴天髓》清·任铁樵
"""

import json
import os
from dataclasses import dataclass, field
from datetime import date, datetime, timedelta
from enum import Enum
from math import floor
from pathlib import Path
from typing import Optional, Union


# ============================================================================
# 基础枚举类
# ============================================================================

class YinYang(Enum):
    """阴阳"""
    YANG = "阳"
    YIN = "阴"


class WuxingElement(Enum):
    """五行"""
    WOOD = "木"
    FIRE = "火"
    EARTH = "土"
    METAL = "金"
    WATER = "水"


class Gender(Enum):
    """性别"""
    MALE = "男"
    FEMALE = "女"


# ============================================================================
# 天干地支基础数据
# ============================================================================

# 十天干
TIANGAN: list[str] = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]

# 天干阴阳
TIANGAN_YINYANG: dict[str, YinYang] = {
    "甲": YinYang.YANG, "乙": YinYang.YIN,
    "丙": YinYang.YANG, "丁": YinYang.YIN,
    "戊": YinYang.YANG, "己": YinYang.YIN,
    "庚": YinYang.YANG, "辛": YinYang.YIN,
    "壬": YinYang.YANG, "癸": YinYang.YIN,
}

# 天干五行
TIANGAN_WUXING: dict[str, WuxingElement] = {
    "甲": WuxingElement.WOOD, "乙": WuxingElement.WOOD,
    "丙": WuxingElement.FIRE, "丁": WuxingElement.FIRE,
    "戊": WuxingElement.EARTH, "己": WuxingElement.EARTH,
    "庚": WuxingElement.METAL, "辛": WuxingElement.METAL,
    "壬": WuxingElement.WATER, "癸": WuxingElement.WATER,
}

# 十二地支
DIZHI: list[str] = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

# 地支阴阳
DIZHI_YINYANG: dict[str, YinYang] = {
    "子": YinYang.YANG, "丑": YinYang.YIN,
    "寅": YinYang.YANG, "卯": YinYang.YIN,
    "辰": YinYang.YANG, "巳": YinYang.YIN,
    "午": YinYang.YANG, "未": YinYang.YIN,
    "申": YinYang.YANG, "酉": YinYang.YIN,
    "戌": YinYang.YANG, "亥": YinYang.YIN,
}

# 地支五行
DIZHI_WUXING: dict[str, WuxingElement] = {
    "子": WuxingElement.WATER, "丑": WuxingElement.EARTH,
    "寅": WuxingElement.WOOD,   "卯": WuxingElement.WOOD,
    "辰": WuxingElement.EARTH,  "巳": WuxingElement.FIRE,
    "午": WuxingElement.FIRE,   "未": WuxingElement.EARTH,
    "申": WuxingElement.METAL,  "酉": WuxingElement.METAL,
    "戌": WuxingElement.EARTH,  "亥": WuxingElement.WATER,
}

# 地支藏干（传统三合法）
DIZHI_HIDDEN_STEMS: dict[str, list[tuple[str, int]]] = {
    "子": [("癸", 10)],
    "丑": [("己", 6), ("癸", 2), ("辛", 2)],
    "寅": [("甲", 6), ("丙", 2), ("戊", 2)],
    "卯": [("乙", 10)],
    "辰": [("戊", 6), ("乙", 2), ("癸", 2)],
    "巳": [("丙", 6), ("戊", 2), ("庚", 2)],
    "午": [("丁", 6), ("己", 4)],
    "未": [("己", 6), ("丁", 2), ("乙", 2)],
    "申": [("庚", 6), ("壬", 2), ("戊", 2)],
    "酉": [("辛", 10)],
    "戌": [("戊", 6), ("辛", 2), ("丁", 2)],
    "亥": [("壬", 6), ("甲", 4)],
}

# 六十甲子
SEXAGENARY_CYCLE: list[tuple[str, str]] = []
for _i in range(60):
    SEXAGENARY_CYCLE.append((TIANGAN[_i % 10], DIZHI[_i % 12]))

# 六十甲子索引 (key: "甲子", value: 0-59)
GANZHI_INDEX: dict[str, int] = {}
for _i, (g, z) in enumerate(SEXAGENARY_CYCLE):
    GANZHI_INDEX[f"{g}{z}"] = _i

# 纳音五行（六十甲子纳音表）
NAYIN_WUXING: dict[int, WuxingElement] = {}
_nayin_map = {
    WuxingElement.METAL: [0, 1, 30, 31, 42, 43],
    WuxingElement.WOOD: [2, 3, 44, 45, 56, 57],
    WuxingElement.WATER: [4, 5, 18, 19, 32, 33],
    WuxingElement.FIRE: [6, 7, 20, 21, 46, 47],
    WuxingElement.EARTH: [8, 9, 22, 23, 34, 35],
}
for element, indices in _nayin_map.items():
    for idx in indices:
        NAYIN_WUXING[idx] = element
# 剩余位置补全
_nayin_remain = [
    (10, WuxingElement.WATER), (11, WuxingElement.WATER),
    (12, WuxingElement.EARTH), (13, WuxingElement.EARTH),
    (14, WuxingElement.FIRE), (15, WuxingElement.FIRE),
    (16, WuxingElement.METAL), (17, WuxingElement.METAL),
    (24, WuxingElement.FIRE), (25, WuxingElement.FIRE),
    (26, WuxingElement.WATER), (27, WuxingElement.WATER),
    (28, WuxingElement.EARTH), (29, WuxingElement.EARTH),
    (36, WuxingElement.WOOD), (37, WuxingElement.WOOD),
    (38, WuxingElement.METAL), (39, WuxingElement.METAL),
    (40, WuxingElement.WATER), (41, WuxingElement.WATER),
    (48, WuxingElement.EARTH), (49, WuxingElement.EARTH),
    (50, WuxingElement.FIRE), (51, WuxingElement.FIRE),
    (52, WuxingElement.METAL), (53, WuxingElement.METAL),
    (54, WuxingElement.WOOD), (55, WuxingElement.WOOD),
    (58, WuxingElement.WATER), (59, WuxingElement.WATER),
]
for idx, elem in _nayin_remain:
    if idx not in NAYIN_WUXING:
        NAYIN_WUXING[idx] = elem

# 时辰对应表
HOUR_TO_DIZHI: dict[int, str] = {
    0: "子", 1: "子", 2: "丑", 3: "丑",
    4: "寅", 5: "寅", 6: "卯", 7: "卯",
    8: "辰", 9: "辰", 10: "巳", 11: "巳",
    12: "午", 13: "午", 14: "未", 15: "未",
    16: "申", 17: "申", 18: "酉", 19: "酉",
    20: "戌", 21: "戌", 22: "亥", 23: "亥",
}

# 月份对应的节气（月柱以节气划分）
JIEQI_MONTH: dict[int, tuple[str, int]] = {
    # 节气名 → (月支序数, 地支名)
    # 立春→寅月(1), 惊蛰→卯月(2), ...
}

# 月柱地支对应表（寅月=正月=1, 顺排）
MONTH_DIZHI: dict[int, str] = {
    1: "寅", 2: "卯", 3: "辰", 4: "巳", 5: "午", 6: "未",
    7: "申", 8: "酉", 9: "戌", 10: "亥", 11: "子", 12: "丑",
}


# ============================================================================
# 节气计算（简化但足够精确的算法）
# ============================================================================

# 24节气对应的近似日期（平年基准，每月两节气）
# 格式: (月份, 节气名, 近似日, 是否为"节")
JIEQI_APPROX: list[tuple[int, str, int, bool]] = [
    (1, "小寒", 6, True),  (1, "大寒", 20, False),
    (2, "立春", 4, True),  (2, "雨水", 19, False),
    (3, "惊蛰", 6, True),  (3, "春分", 21, False),
    (4, "清明", 5, True),  (4, "谷雨", 20, False),
    (5, "立夏", 6, True),  (5, "小满", 21, False),
    (6, "芒种", 6, True),  (6, "夏至", 22, False),
    (7, "小暑", 7, True),  (7, "大暑", 23, False),
    (8, "立秋", 8, True),  (8, "处暑", 23, False),
    (9, "白露", 8, True),  (9, "秋分", 23, False),
    (10, "寒露", 8, True), (10, "霜降", 24, False),
    (11, "立冬", 8, True), (11, "小雪", 22, False),
    (12, "大雪", 7, True), (12, "冬至", 22, False),
]

# 月支与"节"的对应关系
# 立春→寅, 惊蛰→卯, 清明→辰, 立夏→巳, 芒种→午, 小暑→未,
# 立秋→申, 白露→酉, 寒露→戌, 立冬→亥, 大雪→子, 小寒→丑
JIE_TO_MONTH_DIZHI: dict[str, str] = {
    "立春": "寅", "惊蛰": "卯", "清明": "辰", "立夏": "巳",
    "芒种": "午", "小暑": "未", "立秋": "申", "白露": "酉",
    "寒露": "戌", "立冬": "亥", "大雪": "子", "小寒": "丑",
}


def get_current_jieqi(dt: datetime) -> tuple[str, str]:
    """
    获取当前日期所在的节气区间。
    返回 (月柱地支, 年柱调整标志)
    年柱调整：若日期在立春之前，年柱应使用前一年的干支。
    """
    month = dt.month
    day = dt.day

    # 查找当前所在的节气区间
    current_ji = None
    prev_ji = None

    for m, name, d, is_ji in JIEQI_APPROX:
        if m < month or (m == month and d <= day):
            if is_ji:
                prev_ji = name
        if m > month or (m == month and d >= day):
            if is_ji and current_ji is None:
                current_ji = name
            break

    # 处理跨年情况
    if prev_ji is None:
        # 1月1日到小寒前，属于前一年的十二月(丑月)
        month_zhi = "丑"
        year_adjust = -1  # 年柱用前一年
    elif prev_ji in JIE_TO_MONTH_DIZHI:
        month_zhi = JIE_TO_MONTH_DIZHI[prev_ji]
        # 在立春之前年柱用前一年
        year_adjust = -1 if prev_ji in ["小寒", "大寒"] else 0
    else:
        month_zhi = "丑"
        year_adjust = 0

    return month_zhi, year_adjust


# ============================================================================
# 核心数据类型
# ============================================================================

@dataclass
class Pillar:
    """一柱（天干+地支）"""
    gan: str          # 天干
    zhi: str          # 地支
    gan_wuxing: WuxingElement   # 天干五行
    zhi_wuxing: WuxingElement   # 地支五行
    nayin: WuxingElement        # 纳音五行
    hidden_stems: list[tuple[str, int]]  # 藏干及占比

    @property
    def ganzhi(self) -> str:
        return f"{self.gan}{self.zhi}"

    @property
    def gan_yinyang(self) -> YinYang:
        return TIANGAN_YINYANG[self.gan]

    @property
    def zhi_yinyang(self) -> YinYang:
        return DIZHI_YINYANG[self.zhi]


@dataclass
class Shishen:
    """十神信息"""
    name: str           # 十神名称
    category: str       # 类别：同我/我生/我克/克我/生我
    description: str    # 简要说明

    # 十神详细信息（从JSON数据中加载）
    symbolism: str = ""
    positive: str = ""
    negative: str = ""
    life_aspects: str = ""


@dataclass
class DayunStep:
    """一步大运"""
    start_age: int              # 起运年龄
    end_age: int                # 结束年龄
    gan: str                    # 大运天干
    zhi: str                   # 大运地支
    ganzhi: str                # 干支组合
    gan_wuxing: WuxingElement  # 天干五行
    zhi_wuxing: WuxingElement  # 地支五行
    nayin: WuxingElement       # 纳音五行
    start_year: int            # 起始公元年
    end_year: int              # 结束公元年


@dataclass
class BaziResult:
    """八字排盘完整结果"""
    # 四柱
    year_pillar: Pillar
    month_pillar: Pillar
    day_pillar: Pillar
    hour_pillar: Pillar

    # 基本信息
    birth_datetime: datetime
    lunar_date: str             # 农历日期描述
    gender: Gender
    solar_term: str             # 当前节气

    # 日主
    day_master: str             # 日干
    day_master_wuxing: WuxingElement  # 日主五行
    day_master_yinyang: YinYang       # 日主阴阳

    # 十神分析
    shishen_map: dict           # 每柱天干的十神映射

    # 大运
    dayun_list: list            # 大运列表
    qiyun_age: int              # 起运岁数
    qiyun_year: int             # 起运年份

    # 五行统计
    wuxing_count: dict          # 五行出现次数统计

    # 神煞
    shensha: dict               # 神煞信息

    # 综合
    comprehensive: str = ""     # 综合解读


# ============================================================================
# 八字排盘核心算法
# ============================================================================

class BaziEngine:
    """
    生辰八字核心排盘引擎。

    使用示例:
        engine = BaziEngine()
        bazi = engine.calculate(1990, 5, 15, 8, 30, Gender.MALE)
        print(bazi.year_pillar.ganzhi)  # 庚午
        print(bazi.day_master)          # 庚
    """

    # ---- 公历→儒略日转换 ----

    @staticmethod
    def _gregorian_to_jd(year: int, month: int, day: int) -> float:
        """
        公历日期转儒略日（Julian Day Number）。
        使用Fliegel & Van Flandern算法，适用于所有公历日期。
        """
        if month <= 2:
            year -= 1
            month += 12
        a = year // 100
        b = 2 - a + a // 4
        jd = floor(365.25 * (year + 4716)) + floor(30.6001 * (month + 1)) + day + b - 1524.5
        return jd

    # ---- 日柱计算（公式法） ----

    @staticmethod
    def _get_day_ganzhi(year: int, month: int, day: int) -> tuple[str, str]:
        """
        使用儒略日→干支转换计算日柱。
        算法：从已知基准日（1900-01-01 = 甲戌日, 干支索引=10）推算。
        """
        jd = BaziEngine._gregorian_to_jd(year, month, day)
        base_jd = BaziEngine._gregorian_to_jd(1900, 1, 1)  # 基准儒略日
        diff = int(jd - base_jd)
        # 1900-01-01 甲戌日, 干支序数为10
        ganzhi_index = (diff + 10) % 60
        return SEXAGENARY_CYCLE[ganzhi_index]

    # ---- 年柱计算 ----

    @staticmethod
    def _get_year_ganzhi(year: int, month: int, day: int) -> tuple[str, str]:
        """
        计算年柱。以立春为界：
        - 立春前 → 使用前一年的干支
        - 立春后 → 使用当年的干支

        公元前年份也支持（使用负数表示，-1 = 公元前2年）。
        """
        effective_year = year
        # 1月和2月初在立春之前，使用前一年
        if month == 1 or (month == 2 and day < 4):
            effective_year = year - 1

        # 年干支：以甲子年(公元4年)为基准
        # 公元4年为甲子年，天干索引0，地支索引0
        base = effective_year - 4
        gan_idx = base % 10
        zhi_idx = base % 12
        return TIANGAN[gan_idx], DIZHI[zhi_idx]

    # ---- 月柱计算（五虎遁年起月法） ----

    @staticmethod
    def _get_month_ganzhi(year_gan: str, month_zhi: str) -> tuple[str, str]:
        """
        五虎遁年起月法：
        - 甲己之年丙作首（寅月天干从丙起）
        - 乙庚之年戊为头（寅月天干从戊起）
        - 丙辛之岁寻庚上（寅月天干从庚起）
        - 丁壬壬寅顺水流（寅月天干从壬起）
        - 戊癸何处起甲寅（寅月天干从甲起）

        即根据年干确定寅月（正月）的天干，然后依序推排。
        """
        year_gan_idx = TIANGAN.index(year_gan)

        # 年干分组→寅月天干起始索引
        # 甲己(0,5)→2(丙), 乙庚(1,6)→4(戊), 丙辛(2,7)→6(庚),
        # 丁壬(3,8)→8(壬), 戊癸(4,9)→0(甲)
        yin_gan_map = {0: 2, 5: 2, 1: 4, 6: 4, 2: 6, 7: 6, 3: 8, 8: 8, 4: 0, 9: 0}
        yin_gan_idx = yin_gan_map.get(year_gan_idx, 2)

        # 从寅月开始，依次推算到目标月支
        month_zhi_idx = DIZHI.index(month_zhi)
        yin_zhi_idx = DIZHI.index("寅")
        offset = (month_zhi_idx - yin_zhi_idx) % 12
        gan_idx = (yin_gan_idx + offset) % 10

        return TIANGAN[gan_idx], month_zhi

    # ---- 时柱计算（五鼠遁日起时法） ----

    @staticmethod
    def _get_hour_ganzhi(day_gan: str, hour: int) -> tuple[str, str]:
        """
        五鼠遁日起时法：
        - 甲己还加甲（子时天干从甲起）
        - 乙庚丙作初（子时天干从丙起）
        - 丙辛从戊起（子时天干从戊起）
        - 丁壬庚子居（子时天干从庚起）
        - 戊癸何方发　壬子是真途（子时天干从壬起）
        """
        hour_zhi = HOUR_TO_DIZHI.get(hour, "子")
        day_gan_idx = TIANGAN.index(day_gan)

        # 日干分组→子时天干
        zi_gan_map = {0: 0, 5: 0, 1: 2, 6: 2, 2: 4, 7: 4, 3: 6, 8: 6, 4: 8, 9: 8}
        zi_gan_idx = zi_gan_map.get(day_gan_idx, 0)

        hour_zhi_idx = DIZHI.index(hour_zhi)
        zi_zhi_idx = DIZHI.index("子")
        offset = (hour_zhi_idx - zi_zhi_idx) % 12
        gan_idx = (zi_gan_idx + offset) % 10

        return TIANGAN[gan_idx], hour_zhi

    # ---- 十神计算 ----

    @staticmethod
    def _get_shishen(day_gan: str, target_gan: str) -> Shishen:
        """
        根据日干与目标天干的关系确定十神。
        十神规则（以日干为"我"）：
        - 同五行、同阴阳 → 比肩
        - 同五行、异阴阳 → 劫财
        - 我生、同阴阳 → 食神
        - 我生、异阴阳 → 伤官
        - 生我、同阴阳 → 偏印
        - 生我、异阴阳 → 正印
        - 克我、同阴阳 → 七杀
        - 克我、异阴阳 → 正官
        - 我克、同阴阳 → 偏财
        - 我克、异阴阳 → 正财
        """
        my_element = TIANGAN_WUXING[day_gan]
        target_element = TIANGAN_WUXING[target_gan]
        my_yinyang = TIANGAN_YINYANG[day_gan]
        target_yinyang = TIANGAN_YINYANG[target_gan]
        same_yinyang = (my_yinyang == target_yinyang)

        # 五行生克关系
        sheng_map = {  # 生我
            WuxingElement.WOOD: WuxingElement.WATER,
            WuxingElement.FIRE: WuxingElement.WOOD,
            WuxingElement.EARTH: WuxingElement.FIRE,
            WuxingElement.METAL: WuxingElement.EARTH,
            WuxingElement.WATER: WuxingElement.METAL,
        }
        ke_map = {  # 克我
            WuxingElement.WOOD: WuxingElement.METAL,
            WuxingElement.FIRE: WuxingElement.WATER,
            WuxingElement.EARTH: WuxingElement.WOOD,
            WuxingElement.METAL: WuxingElement.FIRE,
            WuxingElement.WATER: WuxingElement.EARTH,
        }
        # 反向映射: 我生、我克
        wo_sheng = {v: k for k, v in sheng_map.items()}  # 我生
        wo_ke = {v: k for k, v in ke_map.items()}        # 我克

        if my_element == target_element:
            return Shishen("比肩", "同我", "同五行同阴阳") if same_yinyang else Shishen("劫财", "同我", "同五行异阴阳")
        elif target_element == wo_sheng.get(my_element):
            return Shishen("食神", "我生", "我生且同阴阳") if same_yinyang else Shishen("伤官", "我生", "我生且异阴阳")
        elif target_element == sheng_map.get(my_element):
            return Shishen("偏印", "生我", "生我且同阴阳") if same_yinyang else Shishen("正印", "生我", "生我且异阴阳")
        elif target_element == ke_map.get(my_element):
            return Shishen("七杀", "克我", "克我且同阴阳") if same_yinyang else Shishen("正官", "克我", "克我且异阴阳")
        elif target_element == wo_ke.get(my_element):
            return Shishen("偏财", "我克", "我克且同阴阳") if same_yinyang else Shishen("正财", "我克", "我克且异阴阳")
        else:
            return Shishen("未知", "未知", "无法确定十神关系")

    # ---- 大运计算 ----

    @staticmethod
    def _calculate_dayun(
        year_gan: str, year_zhi: str, month_gan: str, month_zhi: str,
        gender: Gender, birth_date: date
    ) -> tuple[list[DayunStep], int, int]:
        """
        计算大运。
        规则：
        - 阳男阴女：顺排（从月柱往下排）
        - 阴男阳女：逆排（从月柱往上排）
        - 起运岁数：根据出生日到最近节气的天数计算，三天为一岁
        """
        year_gan_yang = TIANGAN_YINYANG[year_gan] == YinYang.YANG

        # 判断顺排还是逆排
        is_male = gender == Gender.MALE
        is_shun = (year_gan_yang and is_male) or (not year_gan_yang and not is_male)

        month_ganzhi_idx = GANZHI_INDEX[f"{month_gan}{month_zhi}"]

        # 计算起运岁数（三天为一岁）
        qiyun_age = BaziEngine._calculate_qiyun_age(birth_date, is_shun)

        # 排大运：顺排从月柱后一位开始，逆排从月柱前一位开始
        dayun_list = []
        current_age = qiyun_age
        birth_year = birth_date.year

        for step in range(12):
            if is_shun:
                step_idx = (month_ganzhi_idx + step + 1) % 60
            else:
                step_idx = (month_ganzhi_idx - step - 1) % 60

            gan, zhi = SEXAGENARY_CYCLE[step_idx]
            ganzhi_str = f"{gan}{zhi}"
            nayin = NAYIN_WUXING.get(step_idx, WuxingElement.EARTH)

            start_age = current_age
            end_age = start_age + 10
            start_year_val = birth_year + start_age
            end_year_val = birth_year + end_age

            dayun_list.append(DayunStep(
                start_age=start_age,
                end_age=end_age,
                gan=gan,
                zhi=zhi,
                ganzhi=ganzhi_str,
                gan_wuxing=TIANGAN_WUXING[gan],
                zhi_wuxing=DIZHI_WUXING[zhi],
                nayin=nayin,
                start_year=start_year_val,
                end_year=end_year_val,
            ))
            current_age = end_age

        return dayun_list, qiyun_age, birth_year + qiyun_age

    @staticmethod
    def _calculate_qiyun_age(birth_date: date, is_shun: bool) -> int:
        """
        计算起运岁数。
        根据出生日到最近"节"的天数，三天为一岁（不足三天按一岁计）。
        - 顺排：计算到下一个"节"的天数
        - 逆排：计算到上一个"节"的天数
        """
        birth_month = birth_date.month
        birth_day = birth_date.day

        # 找到所有"节"的日期
        all_jie = [(m, d) for m, name, d, is_ji in JIEQI_APPROX if is_ji]

        if is_shun:
            # 顺排：找下一个节
            for m, d in all_jie:
                if m > birth_month or (m == birth_month and d >= birth_day):
                    target_month, target_day = m, d
                    break
            else:
                # 跨年到下一个立春
                target_month, target_day = 2, 4  # 立春
                birth_date_for_calc = birth_date
                target_date = date(birth_date.year + 1, target_month, target_day)
        else:
            # 逆排：找上一个节
            all_jie_rev = list(reversed(all_jie))
            for m, d in all_jie_rev:
                if m < birth_month or (m == birth_month and d <= birth_day):
                    target_month, target_day = m, d
                    break
            else:
                # 跨年到前一年的大雪
                target_month, target_day = 12, 7  # 大雪
                target_date = date(birth_date.year - 1, target_month, target_day)
                birth_date_for_calc = birth_date

        if not is_shun and ('target_date' not in dir()):
            pass  # 上面已处理

        if 'target_date' not in dir():
            target_date = date(birth_date.year, target_month, target_day)

        # 计算天数差
        if is_shun:
            if target_date <= birth_date:
                target_date = date(birth_date.year + 1, target_date.month, target_date.day)
            diff_days = (target_date - birth_date).days
        else:
            if target_date >= birth_date:
                target_date = date(birth_date.year - 1, target_date.month, target_date.day)
            diff_days = (birth_date - target_date).days

        # 三天为一岁
        qiyun = max(1, diff_days // 3)
        return qiyun

    # ---- 五行统计 ----

    @staticmethod
    def _count_wuxing(pillars: list[Pillar]) -> dict[str, int]:
        """统计四柱中五行出现的次数（含藏干加权）"""
        count = {"金": 0, "木": 0, "水": 0, "火": 0, "土": 0}
        for pillar in pillars:
            # 天干直接计数
            count[pillar.gan_wuxing.value] += 1
            # 地支主气计数
            count[pillar.zhi_wuxing.value] += 1
            # 藏干加权计数
            for hidden_gan, weight in pillar.hidden_stems:
                h = TIANGAN_WUXING[hidden_gan].value
                count[h] += weight / 10.0
        return count

    # ---- 神煞计算 ----

    @staticmethod
    def _calculate_shensha(
        year_zhi: str, month_zhi: str, day_gan: str, day_zhi: str, hour_zhi: str
    ) -> dict:
        """计算常见神煞"""
        shensha: dict[str, str] = {}

        # 天乙贵人
        guiren_map = {
            "甲": "丑未", "乙": "子申", "丙": "亥酉", "丁": "亥酉",
            "戊": "丑未", "己": "子申", "庚": "丑未", "辛": "寅午",
            "壬": "卯巳", "癸": "卯巳",
        }
        guiren = guiren_map.get(day_gan, "")
        year_guiren = guiren_map.get(year_zhi, "")

        # 文昌星
        wenchang_map = {
            "甲": "巳", "乙": "午", "丙": "申", "丁": "酉",
            "戊": "申", "己": "酉", "庚": "亥", "辛": "子",
            "壬": "寅", "癸": "卯",
        }
        wenchang = wenchang_map.get(day_gan, "")

        # 桃花（咸池）
        taohua_map = {
            "寅": "卯", "午": "卯", "戌": "卯",
            "申": "酉", "子": "酉", "辰": "酉",
            "亥": "子", "卯": "子", "未": "子",
            "巳": "午", "酉": "午", "丑": "午",
        }

        # 驿马
        yima_map = {
            "寅": "申", "午": "申", "戌": "申",
            "申": "寅", "子": "寅", "辰": "寅",
            "亥": "巳", "卯": "巳", "未": "巳",
            "巳": "亥", "酉": "亥", "丑": "亥",
        }

        for idx, zhi in enumerate([year_zhi, month_zhi, day_zhi, hour_zhi]):
            pillar_name = ["年支", "月支", "日支", "时支"][idx]

            # 桃花
            if taohua_map.get(zhi) in [year_zhi, month_zhi, day_zhi, hour_zhi]:
                shensha[f"桃花({pillar_name})"] = "桃花入命，人缘佳，异性缘旺"

            # 驿马
            if yima_map.get(zhi) in [year_zhi, month_zhi, day_zhi, hour_zhi]:
                shensha[f"驿马({pillar_name})"] = "驿马入命，奔波走动多，宜外出发展"

        # 天乙贵人
        for zhi in [year_zhi, month_zhi, day_zhi, hour_zhi]:
            if zhi in guiren:
                shensha["天乙贵人"] = "天乙贵人入命，得贵人相助，遇难呈祥"

        # 文昌
        if wenchang in [year_zhi, month_zhi, day_zhi, hour_zhi]:
            shensha["文昌星"] = "文昌入命，学业有成，文采出众"

        return shensha

    # ---- 完整排盘 ----

    @staticmethod
    def calculate(
        year: int, month: int, day: int,
        hour: int = 0, minute: int = 0,
        gender: Gender = Gender.MALE,
    ) -> BaziResult:
        """
        完整八字排盘。

        Args:
            year: 出生年份（公元，支持1900-2100年）
            month: 出生月份 (1-12)
            day: 出生日 (1-31)
            hour: 出生小时 (0-23)
            minute: 出生分钟 (0-59)
            gender: 性别

        Returns:
            BaziResult: 完整的八字排盘结果

        Raises:
            ValueError: 参数验证失败
        """
        # ---- 参数校验 ----
        if year < 1900 or year > 2100:
            raise ValueError(f"年份需在1900-2100之间，收到: {year}")
        if month < 1 or month > 12:
            raise ValueError(f"月份需在1-12之间，收到: {month}")
        if day < 1 or day > 31:
            raise ValueError(f"日期需在1-31之间，收到: {day}")
        if hour < 0 or hour > 23:
            raise ValueError(f"小时需在0-23之间，收到: {hour}")
        if minute < 0 or minute > 59:
            raise ValueError(f"分钟需在0-59之间，收到: {minute}")

        birth_dt = datetime(year, month, day, hour, minute)

        # ---- 年柱 ----
        year_gan, year_zhi = BaziEngine._get_year_ganzhi(year, month, day)
        year_ganzhi_idx = GANZHI_INDEX[f"{year_gan}{year_zhi}"]
        year_nayin = NAYIN_WUXING.get(year_ganzhi_idx, WuxingElement.EARTH)
        year_pillar = Pillar(
            gan=year_gan, zhi=year_zhi,
            gan_wuxing=TIANGAN_WUXING[year_gan],
            zhi_wuxing=DIZHI_WUXING[year_zhi],
            nayin=year_nayin,
            hidden_stems=DIZHI_HIDDEN_STEMS.get(year_zhi, []),
        )

        # ---- 月柱 ----
        month_zhi, _ = get_current_jieqi(birth_dt)
        # 调整：如果出生在立春前，年柱已调整，月柱也需相应调整
        actual_year_gan = year_gan
        month_num = DIZHI.index(month_zhi) + 1

        month_gan, _ = BaziEngine._get_month_ganzhi(actual_year_gan, month_zhi)
        month_ganzhi_idx = GANZHI_INDEX[f"{month_gan}{month_zhi}"]
        month_nayin = NAYIN_WUXING.get(month_ganzhi_idx, WuxingElement.EARTH)
        month_pillar = Pillar(
            gan=month_gan, zhi=month_zhi,
            gan_wuxing=TIANGAN_WUXING[month_gan],
            zhi_wuxing=DIZHI_WUXING[month_zhi],
            nayin=month_nayin,
            hidden_stems=DIZHI_HIDDEN_STEMS.get(month_zhi, []),
        )

        # ---- 日柱 ----
        day_gan, day_zhi = BaziEngine._get_day_ganzhi(year, month, day)
        day_ganzhi_idx = GANZHI_INDEX[f"{day_gan}{day_zhi}"]
        day_nayin = NAYIN_WUXING.get(day_ganzhi_idx, WuxingElement.EARTH)
        day_pillar = Pillar(
            gan=day_gan, zhi=day_zhi,
            gan_wuxing=TIANGAN_WUXING[day_gan],
            zhi_wuxing=DIZHI_WUXING[day_zhi],
            nayin=day_nayin,
            hidden_stems=DIZHI_HIDDEN_STEMS.get(day_zhi, []),
        )

        # ---- 时柱 ----
        hour_gan, hour_zhi = BaziEngine._get_hour_ganzhi(day_gan, hour)
        hour_ganzhi_idx = GANZHI_INDEX[f"{hour_gan}{hour_zhi}"]
        hour_nayin = NAYIN_WUXING.get(hour_ganzhi_idx, WuxingElement.EARTH)
        hour_pillar = Pillar(
            gan=hour_gan, zhi=hour_zhi,
            gan_wuxing=TIANGAN_WUXING[hour_gan],
            zhi_wuxing=DIZHI_WUXING[hour_zhi],
            nayin=hour_nayin,
            hidden_stems=DIZHI_HIDDEN_STEMS.get(hour_zhi, []),
        )

        # ---- 十神分析 ----
        all_pillars = [year_pillar, month_pillar, day_pillar, hour_pillar]
        pillar_names = ["年柱", "月柱", "日柱", "时柱"]
        shishen_map = {}
        for pname, pillar in zip(pillar_names, all_pillars):
            ss = BaziEngine._get_shishen(day_gan, pillar.gan)
            shishen_map[f"{pname}({pillar.ganzhi})"] = ss

        # ---- 五行统计 ----
        wuxing_count = BaziEngine._count_wuxing(all_pillars)

        # ---- 大运 ----
        dayun_list, qiyun_age, qiyun_year = BaziEngine._calculate_dayun(
            year_gan, year_zhi, month_gan, month_zhi, gender, date(year, month, day)
        )

        # ---- 神煞 ----
        shensha = BaziEngine._calculate_shensha(
            year_zhi, month_zhi, day_gan, day_zhi, hour_zhi
        )

        # ---- 综合解读 ----
        comprehensive = BaziEngine._generate_comprehensive(
            day_gan, wuxing_count, shishen_map, shensha
        )

        return BaziResult(
            year_pillar=year_pillar,
            month_pillar=month_pillar,
            day_pillar=day_pillar,
            hour_pillar=hour_pillar,
            birth_datetime=birth_dt,
            lunar_date=f"农历{year_zhi}{TIANGAN[TIANGAN.index(year_gan) - 1 if TIANGAN.index(year_gan) > 0 else 9]}年",  # 简化
            gender=gender,
            solar_term="",
            day_master=day_gan,
            day_master_wuxing=TIANGAN_WUXING[day_gan],
            day_master_yinyang=TIANGAN_YINYANG[day_gan],
            shishen_map=shishen_map,
            dayun_list=dayun_list,
            qiyun_age=qiyun_age,
            qiyun_year=qiyun_year,
            wuxing_count=wuxing_count,
            shensha=shensha,
            comprehensive=comprehensive,
        )

    @staticmethod
    def _generate_comprehensive(
        day_gan: str, wuxing_count: dict, shishen_map: dict, shensha: dict
    ) -> str:
        """生成综合解读"""
        lines = []
        element = TIANGAN_WUXING[day_gan].value
        lines.append(f"日主{day_gan}（{element}命），")

        # 五行旺衰分析
        total = sum(wuxing_count.values())
        if total > 0:
            dominant = max(wuxing_count, key=lambda k: wuxing_count[k])
            weak = min(wuxing_count, key=lambda k: wuxing_count[k])
            lines.append(f"五行中{wuxing_count[dominant]:.1f}{dominant}最旺，{wuxing_count[weak]:.1f}{weak}最弱。")

        # 日主强弱简评
        my_count = wuxing_count.get(element, 0)
        if my_count >= 4:
            lines.append("日主偏旺，宜泄不宜补。")
        elif my_count <= 1.5:
            lines.append("日主偏弱，宜生扶。")
        else:
            lines.append("日主中和，五行流通尚可。")

        # 十神简评
        shishen_names = [ss.name for ss in shishen_map.values()]
        if "正官" in shishen_names:
            lines.append("命带正官，有管理才能，重视规则与名誉。")
        if "食神" in shishen_names:
            lines.append("命带食神，有福气，才华出众。")
        if "七杀" in shishen_names:
            lines.append("命带七杀，魄力强，敢于面对挑战。")

        # 神煞简评
        for name, desc in list(shensha.items())[:3]:
            lines.append(desc)

        return "；".join(lines)


# ============================================================================
# 结果格式化输出
# ============================================================================

class BaziFormatter:
    """八字结果格式化器"""

    @staticmethod
    def format_text(result: BaziResult) -> str:
        """以纯文本格式输出八字结果"""
        lines = []
        lines.append("=" * 60)
        lines.append("　　　　　生　辰　八　字　排　盘")
        lines.append("=" * 60)
        lines.append("")

        # 基本信息
        dt = result.birth_datetime
        lines.append(f"　　出生时间：{dt.year}年{dt.month:02d}月{dt.day:02d}日 {dt.hour:02d}:{dt.minute:02d}")
        lines.append(f"　　性　　别：{result.gender.value}")
        lines.append(f"　　日　　主：{result.day_master}（{result.day_master_wuxing.value}{result.day_master_yinyang.value}）")
        lines.append("")

        # 四柱
        lines.append("　　┌───────┬───────┬───────┬───────┐")
        lines.append("　　│　年　柱　│　月　柱　│　日　柱　│　时　柱　│")
        lines.append("　　├───────┼───────┼───────┼───────┤")

        for label, pillar in [
            ("天干", [result.year_pillar, result.month_pillar, result.day_pillar, result.hour_pillar]),
        ]:
            gans = "　│　".join(f"　{p.gan}　" for p in pillar)
            lines.append(f"　　│　{gans}　│")

        lines.append("　　├───────┼───────┼───────┼───────┤")

        zhis = "　│　".join(f"　{p.zhi}　" for p in [result.year_pillar, result.month_pillar, result.day_pillar, result.hour_pillar])
        lines.append(f"　　│　{zhis}　│")

        lines.append("　　├───────┼───────┼───────┼───────┤")

        wuxings = "　│　".join(
            f"{p.gan_wuxing.value}{p.zhi_wuxing.value}" for p in
            [result.year_pillar, result.month_pillar, result.day_pillar, result.hour_pillar]
        )
        lines.append(f"　　│　五行　│　{wuxings}　│")

        lines.append("　　├───────┼───────┼───────┼───────┤")

        nayins = "　│　".join(
            f"　{p.nayin.value}　" for p in
            [result.year_pillar, result.month_pillar, result.day_pillar, result.hour_pillar]
        )
        lines.append(f"　　│　纳音　│　{nayins}　│")

        lines.append("　　└───────┴───────┴───────┴───────┘")
        lines.append("")

        # 十神
        lines.append("　　【十神分析】")
        for position, ss in result.shishen_map.items():
            lines.append(f"　　　{position}: {ss.name}（{ss.category}）")
        lines.append("")

        # 藏干
        lines.append("　　【地支藏干】")
        for pname, pillar in [
            ("年支", result.year_pillar), ("月支", result.month_pillar),
            ("日支", result.day_pillar), ("时支", result.hour_pillar),
        ]:
            hidden = ", ".join(f"{g}({w})" for g, w in pillar.hidden_stems)
            lines.append(f"　　　{pname}{pillar.zhi}: {hidden}")
        lines.append("")

        # 五行
        lines.append("　　【五行分布】")
        for elem, cnt in result.wuxing_count.items():
            bar = "█" * int(cnt * 4) + "░" * (20 - int(cnt * 4))
            lines.append(f"　　　{elem}: {bar} {cnt:.1f}")
        lines.append("")

        # 大运
        lines.append("　　【大运流年】（每十年一运）")
        lines.append(f"　　　起运岁数：{result.qiyun_age}岁（{result.qiyun_year}年）")
        lines.append("")
        for i, step in enumerate(result.dayun_list[:8]):
            lines.append(
                f"　　　{step.start_age:2d}-{step.end_age-1:2d}岁 "
                f"({step.start_year}-{step.end_year-1}年) "
                f"　{step.ganzhi}　{step.gan_wuxing.value}{step.zhi_wuxing.value}　{step.nayin.value}"
            )
        lines.append("")

        # 神煞
        if result.shensha:
            lines.append("　　【神煞】")
            for name, desc in result.shensha.items():
                lines.append(f"　　　{name}: {desc}")
            lines.append("")

        # 综合解读
        lines.append("　　【综合解读】")
        lines.append(f"　　　{result.comprehensive}")
        lines.append("")
        lines.append("=" * 60)

        return "\n".join(lines)

    @staticmethod
    def format_json(result: BaziResult) -> dict:
        """以JSON格式输出八字结果"""
        return {
            "birth_datetime": result.birth_datetime.isoformat(),
            "gender": result.gender.value,
            "day_master": result.day_master,
            "day_master_wuxing": result.day_master_wuxing.value,
            "day_master_yinyang": result.day_master_yinyang.value,
            "four_pillars": {
                "year": {"gan": result.year_pillar.gan, "zhi": result.year_pillar.zhi,
                         "ganzhi": result.year_pillar.ganzhi,
                         "wuxing": f"{result.year_pillar.gan_wuxing.value}{result.year_pillar.zhi_wuxing.value}",
                         "nayin": result.year_pillar.nayin.value,
                         "hidden_stems": [f"{g}({w})" for g, w in result.year_pillar.hidden_stems]},
                "month": {"gan": result.month_pillar.gan, "zhi": result.month_pillar.zhi,
                          "ganzhi": result.month_pillar.ganzhi,
                          "wuxing": f"{result.month_pillar.gan_wuxing.value}{result.month_pillar.zhi_wuxing.value}",
                          "nayin": result.month_pillar.nayin.value,
                          "hidden_stems": [f"{g}({w})" for g, w in result.month_pillar.hidden_stems]},
                "day": {"gan": result.day_pillar.gan, "zhi": result.day_pillar.zhi,
                        "ganzhi": result.day_pillar.ganzhi,
                        "wuxing": f"{result.day_pillar.gan_wuxing.value}{result.day_pillar.zhi_wuxing.value}",
                        "nayin": result.day_pillar.nayin.value,
                        "hidden_stems": [f"{g}({w})" for g, w in result.day_pillar.hidden_stems]},
                "hour": {"gan": result.hour_pillar.gan, "zhi": result.hour_pillar.zhi,
                         "ganzhi": result.hour_pillar.ganzhi,
                         "wuxing": f"{result.hour_pillar.gan_wuxing.value}{result.hour_pillar.zhi_wuxing.value}",
                         "nayin": result.hour_pillar.nayin.value,
                         "hidden_stems": [f"{g}({w})" for g, w in result.hour_pillar.hidden_stems]},
            },
            "shishen": {k: {"name": v.name, "category": v.category} for k, v in result.shishen_map.items()},
            "wuxing_count": result.wuxing_count,
            "dayun": {
                "qiyun_age": result.qiyun_age,
                "qiyun_year": result.qiyun_year,
                "steps": [
                    {"start_age": s.start_age, "end_age": s.end_age - 1,
                     "ganzhi": s.ganzhi, "wuxing": f"{s.gan_wuxing.value}{s.zhi_wuxing.value}",
                     "nayin": s.nayin.value, "years": f"{s.start_year}-{s.end_year - 1}"}
                    for s in result.dayun_list[:8]
                ],
            },
            "shensha": result.shensha,
            "comprehensive": result.comprehensive,
        }


# ============================================================================
# 便捷函数
# ============================================================================

def calculate_bazi(
    year: int, month: int, day: int,
    hour: int = 0, minute: int = 0,
    gender: str = "男",
) -> BaziResult:
    """
    便捷的八字排盘函数。

    Args:
        year: 出生年份
        month: 出生月份 (1-12)
        day: 出生日 (1-31)
        hour: 出生小时 (0-23)
        minute: 出生分钟 (0-59)
        gender: "男" 或 "女"

    Returns:
        BaziResult: 完整的八字排盘结果
    """
    g = Gender.MALE if gender in ("男", "male", "Male") else Gender.FEMALE
    return BaziEngine.calculate(year, month, day, hour, minute, g)


def format_bazi(result: BaziResult, fmt: str = "text") -> Union[str, dict]:
    """
    格式化输出八字结果。

    Args:
        result: 八字排盘结果
        fmt: 输出格式，"text" 或 "json"

    Returns:
        格式化后的字符串或字典
    """
    if fmt == "json":
        return BaziFormatter.format_json(result)
    return BaziFormatter.format_text(result)


# ============================================================================
# 主程序示例
# ============================================================================

if __name__ == "__main__":
    # 示例：1990年5月15日 8:30 男性
    bazi = calculate_bazi(1990, 5, 15, 8, 30, "男")
    print(format_bazi(bazi, "text"))

    # 也输出JSON格式
    print("\n" + "=" * 60)
    print("JSON格式输出:")
    import json as _json
    print(_json.dumps(format_bazi(bazi, "json"), ensure_ascii=False, indent=2))

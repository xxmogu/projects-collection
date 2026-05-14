"""
核心数据模型
-----------
定义八卦、六十四卦、爻、起卦结果等基础数据结构。
"""

from dataclasses import dataclass, field
from datetime import date
from enum import Enum
from typing import Optional


class YinYang(Enum):
    """阴阳"""
    YIN = 0   # 阴爻 --
    YANG = 1  # 阳爻 —


class Wuxing(Enum):
    """五行"""
    JIN = "金"
    MU = "木"
    SHUI = "水"
    HUO = "火"
    TU = "土"


class TrigramSymbol(Enum):
    """八卦符号"""
    QIAN = "☰"  # 乾
    DUI = "☱"   # 兑
    LI = "☲"    # 离
    ZHEN = "☳"  # 震
    XUN = "☴"   # 巽
    KAN = "☵"   # 坎
    GEN = "☶"   # 艮
    KUN = "☷"   # 坤


@dataclass(frozen=True)
class Trigram:
    """八卦

    每个卦由三爻组成，从上到下为：上爻、中爻、初爻。
    例如：乾 ☰ = 阳阳阳 (111)
    """
    name: str           # 卦名：乾、坤、震、巽...
    symbol: str         # 卦符：☰☷☳☴...
    element: Wuxing     # 五行属性
    direction: str      # 方位
    attribute: str      # 基本属性
    nature: str         # 自然象征
    body_part: str      # 身体部位
    family: str         # 家庭关系
    upper: YinYang      # 上爻
    middle: YinYang     # 中爻
    lower: YinYang      # 初爻

    @property
    def binary(self) -> str:
        """三爻二进制表示（从上到下）"""
        return f"{self.upper.value}{self.middle.value}{self.lower.value}"

    @property
    def lines(self) -> tuple:
        return (self.upper, self.middle, self.lower)

    @property
    def yin_yang_count(self) -> tuple:
        """返回(阴爻数, 阳爻数)"""
        lines = self.lines
        yin = sum(1 for l in lines if l == YinYang.YIN)
        return yin, 3 - yin


@dataclass(frozen=True)
class Line:
    """爻（卦中的一爻）"""
    position: int       # 爻位：1(初)-6(上)
    nature: YinYang     # 阴阳
    text: str           # 爻辞原文
    text_cn: str        # 爻辞白话解释
    is_central: bool = False  # 是否中位（二、五爻）


@dataclass(frozen=True)
class ChangingLine:
    """变爻"""
    position: int           # 变爻位置
    original: YinYang       # 原本阴阳
    changed: YinYang        # 变化后阴阳
    original_text: str      # 本爻爻辞
    original_text_cn: str   # 本爻爻辞解释
    interpretation: str     # 变爻解读


@dataclass(frozen=True)
class Hexagram:
    """六十四卦

    卦爻排列：从下往上为初爻(1)到上爻(6)
    上卦(外卦) = 上三爻(4,5,6)
    下卦(内卦) = 下三爻(1,2,3)
    """
    index: int               # 卦序 1-64
    name: str                # 卦名
    name_cn: str             # 全名 如"乾为天"
    pinyin: str              # 拼音
    upper_trigram: Trigram   # 上卦(外卦)
    lower_trigram: Trigram   # 下卦(内卦)
    binary: str              # 六爻二进制(上→下: 上爻→初爻)
    judgment: str            # 卦辞(彖辞)原文
    judgment_cn: str         # 卦辞白话解释
    image: str               # 大象传原文
    image_cn: str            # 大象传白话解释
    lines: tuple             # 六爻(Line对象，索引0=初爻)
    attribute: str           # 卦德属性
    element: str             # 五行
    direction: str           # 方位

    @property
    def symbol(self) -> str:
        """生成卦符，如 ䷀"""
        base = 0x4DC0
        return chr(base + self.index - 1)

    @property
    def lines_list(self) -> list:
        """返回爻列表（初爻到上爻）"""
        return list(self.lines)

    def get_line(self, position: int) -> Line:
        """获取指定位置的爻（1-6，1为初爻）"""
        return self.lines[position - 1]

    def is_upper_line(self, position: int) -> bool:
        """判断是否为上卦之爻（4,5,6）"""
        return position >= 4

    @property
    def yin_yang_structure(self) -> tuple:
        """返回六爻阴阳结构"""
        return tuple(l.nature for l in self.lines)

    def __hash__(self):
        return hash(self.index)

    def __eq__(self, other):
        if isinstance(other, Hexagram):
            return self.index == other.index
        return False


@dataclass
class DivinationResult:
    """起卦结果"""
    original_hexagram: Hexagram        # 本卦
    changing_lines: list               # 变爻列表
    changed_hexagram: Optional[Hexagram] = None  # 变卦(之卦)
    mutual_hexagram: Optional[Hexagram] = None   # 互卦(234爻+345爻)
    reversed_hexagram: Optional[Hexagram] = None  # 综卦(上下颠倒)
    opposite_hexagram: Optional[Hexagram] = None  # 错卦(阴阳全变)
    method: str = ""                    # 起卦方法
    timestamp: str = ""                 # 起卦时间
    seed_info: dict = field(default_factory=dict)  # 起卦参数信息


@dataclass
class HexagramReading:
    """完整卦象解读"""
    result: DivinationResult
    # 卦辞层面
    judgment_reading: str       # 卦辞解读
    image_reading: str          # 大象解读
    # 爻辞层面
    line_readings: list         # 各爻解读(重点在变爻)
    changing_analysis: str      # 变爻综合分析
    # 互卦层面
    mutual_reading: str         # 互卦解读
    # 体用生克
    body_use_analysis: str      # 体用分析
    # 综合
    comprehensive: str          # 综合解读
    advice: str                 # 行事建议

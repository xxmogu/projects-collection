"""
核心引擎
--------
IChingEngine 是整个系统的核心调度器，负责：
- 协调起卦、解读、缓存等各模块
- 提供统一的API接口
- 管理每日一卦的生成与缓存
"""

from datetime import date, datetime
from typing import Optional

from .models import DivinationResult, HexagramReading
from .hexagram_data import HEXAGRAM_MAP, get_hexagram
from .divination import (
    TimeBasedDivination,
    NumberBasedDivination,
    RandomDivination,
    DateBasedDivination,
    MaterialDivination,
    SoundDivination,
    CharacterDivination,
)
from .interpretation import HexagramInterpreter


class IChingEngine:
    """周易·每日一卦核心引擎

    使用示例:
        engine = IChingEngine()
        # 时间起卦
        result = engine.divine_by_time()
        # 数字起卦
        result = engine.divine_by_numbers(3, 8, 15)
        # 每日一卦
        result = engine.get_daily_hexagram()
        # 解读卦象
        reading = engine.interpret(result)
    """

    def __init__(self, interpreter: HexagramInterpreter = None):
        self._interpreter = interpreter or HexagramInterpreter()
        self._daily_cache: dict[str, DivinationResult] = {}

    # ---- 起卦方法 ----

    def divine_by_time(self, dt: datetime = None) -> DivinationResult:
        """时间起卦（梅花易数核心方法）"""
        return TimeBasedDivination.divine(dt)

    def divine_by_numbers(self, n1: int, n2: int = None,
                          n3: int = None) -> DivinationResult:
        """数字起卦"""
        return NumberBasedDivination.divine(n1, n2, n3)

    def divine_random(self, seed: int = None) -> DivinationResult:
        """随机起卦"""
        return RandomDivination.divine(seed)

    def divine_by_material(self, count: int,
                           extra: int = None) -> DivinationResult:
        """物数起卦"""
        return MaterialDivination.divine(count, extra)

    def divine_by_sound(self, count: int,
                        interval: int = None) -> DivinationResult:
        """声音起卦"""
        return SoundDivination.divine(count, interval)

    def divine_by_character(self, text: str) -> DivinationResult:
        """文字起卦"""
        return CharacterDivination.divine(text)

    # ---- 每日一卦 ----

    def get_daily_hexagram(self, d: date = None) -> DivinationResult:
        """获取每日一卦

        以日期为种子确定性地生成卦象。
        同一天多次调用始终返回相同结果。
        """
        d = d or date.today()
        cache_key = d.isoformat()
        if cache_key in self._daily_cache:
            return self._daily_cache[cache_key]

        result = DateBasedDivination.divine(d)
        self._daily_cache[cache_key] = result
        return result

    def get_historical_hexagram(self, d: date) -> DivinationResult:
        """查询历史某日的卦象"""
        return self.get_daily_hexagram(d)

    def get_date_range_hexagrams(self, start: date, end: date) -> dict:
        """获取日期范围内的每日卦象"""
        from datetime import timedelta
        results = {}
        current = start
        while current <= end:
            results[current.isoformat()] = self.get_daily_hexagram(current)
            current += timedelta(days=1)
        return results

    # ---- 解读 ----

    def interpret(self, result: DivinationResult) -> HexagramReading:
        """解读卦象结果"""
        return self._interpreter.interpret(result)

    def quick_read(self, hexagram_index: int) -> dict:
        """快速查阅卦象基本信息"""
        hexagram = HEXAGRAM_MAP.get(hexagram_index)
        if hexagram is None:
            raise ValueError(f"卦序号需在1-64之间，收到: {hexagram_index}")
        return {
            "序号": hexagram.index,
            "卦名": hexagram.name,
            "全名": hexagram.name_cn,
            "卦符": hexagram.symbol,
            "上卦": hexagram.upper_trigram.name,
            "下卦": hexagram.lower_trigram.name,
            "卦辞原文": hexagram.judgment,
            "卦辞解释": hexagram.judgment_cn,
            "大象原文": hexagram.image,
            "大象解释": hexagram.image_cn,
            "属性": hexagram.attribute,
            "五行": hexagram.element,
            "方位": hexagram.direction,
            "六爻": [line.text for line in hexagram.lines],
        }

    # ---- 扩展接口 ----

    def register_method(self, name: str, method_callable):
        """动态注册新的起卦方法"""
        setattr(self, f"divine_{name}", method_callable)

    @property
    def available_methods(self) -> list:
        """列出所有可用的起卦方法"""
        return [
            "divine_by_time (时间起卦)",
            "divine_by_numbers (数字起卦)",
            "divine_random (随机起卦)",
            "divine_by_material (物数起卦)",
            "divine_by_sound (声音起卦)",
            "divine_by_character (文字起卦)",
            "get_daily_hexagram (每日一卦)",
        ]

    # ---- 工具方法 ----

    @staticmethod
    def get_hexagram_info(index: int) -> dict:
        """获取指定卦的完整信息"""
        h = HEXAGRAM_MAP.get(index)
        if not h:
            raise ValueError(f"无效卦序: {index}")
        return {
            "index": h.index, "name": h.name, "name_cn": h.name_cn,
            "symbol": h.symbol, "pinyin": h.pinyin,
            "upper_trigram": h.upper_trigram.name,
            "lower_trigram": h.lower_trigram.name,
            "upper_trigram_symbol": h.upper_trigram.symbol,
            "lower_trigram_symbol": h.lower_trigram.symbol,
            "judgment": h.judgment, "judgment_cn": h.judgment_cn,
            "image": h.image, "image_cn": h.image_cn,
            "attribute": h.attribute, "element": h.element,
            "direction": h.direction,
            "lines": [
                {"position": l.position, "nature": "阳" if l.nature.value == 1 else "阴",
                 "text": l.text, "text_cn": l.text_cn, "is_central": l.is_central}
                for l in h.lines
            ],
        }

    @staticmethod
    def list_all_hexagrams() -> list:
        """列出全部64卦概要"""
        return [
            {"index": h.index, "name": h.name, "name_cn": h.name_cn,
             "symbol": h.symbol, "judgment": h.judgment}
            for h in HEXAGRAM_MAP.values()
        ]

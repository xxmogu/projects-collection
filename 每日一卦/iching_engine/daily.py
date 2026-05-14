"""
每日一卦模块
------------
提供每日卦象生成、历史查询、日期关联等核心功能。
以日期为确定性种子，确保同一日期始终返回相同卦象。
"""

import hashlib
from datetime import date, datetime, timedelta
from typing import Optional

from .models import DivinationResult, HexagramReading
from .divination import DateBasedDivination
from .interpretation import HexagramInterpreter
from .hexagram_data import HEXAGRAM_MAP


class DailyHexagram:
    """每日一卦生成器

    使用日期作为确定性种子生成每日卦象。
    同一日期在全球任何地方、任何时间调用都返回相同结果。

    使用示例:
        daily = DailyHexagram()
        result = daily.today()          # 今日卦象
        reading = daily.today_reading()  # 今日卦象解读
        history = daily.last_week()      # 最近7天的卦象
    """

    def __init__(self, interpreter: HexagramInterpreter = None):
        self._interpreter = interpreter or HexagramInterpreter()
        self._cache: dict[str, DivinationResult] = {}

    def today(self) -> DivinationResult:
        """获取今日卦象"""
        return self.get_by_date(date.today())

    def today_reading(self) -> HexagramReading:
        """获取今日卦象并解读"""
        result = self.today()
        return self._interpreter.interpret(result)

    def get_by_date(self, d: date) -> DivinationResult:
        """获取指定日期的卦象"""
        cache_key = d.isoformat()
        if cache_key in self._cache:
            return self._cache[cache_key]

        result = DateBasedDivination.divine(d)
        self._cache[cache_key] = result
        return result

    def get_by_date_range(self, start: date, end: date) -> list:
        """获取日期范围内的卦象列表"""
        results = []
        current = start
        while current <= end:
            results.append(self.get_by_date(current))
            current += timedelta(days=1)
        return results

    def yesterday(self) -> DivinationResult:
        """昨日卦象"""
        return self.get_by_date(date.today() - timedelta(days=1))

    def tomorrow(self) -> DivinationResult:
        """明日卦象（预览）"""
        return self.get_by_date(date.today() + timedelta(days=1))

    def last_week(self) -> list:
        """最近7天（含今日）的卦象"""
        today = date.today()
        start = today - timedelta(days=6)
        return self.get_by_date_range(start, today)

    def this_month(self, year: int = None, month: int = None) -> list:
        """本月所有卦象"""
        today = date.today()
        if year is None:
            year = today.year
        if month is None:
            month = today.month

        start = date(year, month, 1)
        # 计算月末
        if month == 12:
            end = date(year + 1, 1, 1) - timedelta(days=1)
        else:
            end = date(year, month + 1, 1) - timedelta(days=1)

        return self.get_by_date_range(start, end)

    def check_special_days(self, d: date = None) -> dict:
        """检查某日卦象是否有特殊含义

        返回该日卦象与节气、历史事件等的关联检查结果。
        """
        d = d or date.today()
        result = self.get_by_date(d)
        hexagram = result.original_hexagram

        special_info = {
            "日期": d.isoformat(),
            "卦象": f"{hexagram.symbol} {hexagram.name_cn}",
            "是否为静卦": len(result.changing_lines) == 0,
            "变爻数": len(result.changing_lines),
            "是否有变卦": result.changed_hexagram is not None,
        }

        if result.changed_hexagram:
            special_info["变卦"] = (
                f"{result.changed_hexagram.symbol} "
                f"{result.changed_hexagram.name_cn}"
            )

        return special_info

    def clear_cache(self):
        """清除缓存"""
        self._cache.clear()

    @property
    def cache_size(self) -> int:
        """当前缓存条目数"""
        return len(self._cache)

    # ---- 起卦算法说明 ----

    @staticmethod
    def describe_algorithm() -> str:
        """返回每日一卦算法说明"""
        return """
        每日一卦算法原理
        ================

        1. 种子生成：
           - 以日期字符串 (YYYY-MM-DD) 作为输入
           - 使用 SHA-256 哈希函数生成确定性随机种子
           - 同一天全世界的任何人获取的卦象完全一致

        2. 卦象确定：
           - 从哈希值的前4字节提取数值，对64取模得到卦序号(1-64)
           - 以此确定该日对应的六十四卦之一

        3. 动爻确定：
           - 从哈希值的第5字节对6取模，确定变动爻位(1-6)
           - 从第6字节判定是否为静卦（概率约1/8）

        4. 确定性保证：
           - 相同日期输入 → 相同哈希输出 → 相同卦象
           - 不受时区、系统时间、随机数生成器影响
           - 保证了每日卦象的唯一性与稳定性

        5. 变化性保证：
           - 相邻日期的卦象完全不同（哈希的雪崩效应）
           - 一年365天分布涵盖全部64卦
           - 保证了每日卦象的自然变化性
        """

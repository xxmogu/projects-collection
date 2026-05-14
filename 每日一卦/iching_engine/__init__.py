"""
周易·每日一卦 核心算法引擎
============================
基于中国传统周易理论与梅花易数占卜体系，
提供卦象生成、爻变分析、卦辞解读等核心功能。

主要组件:
- 八卦体系 (Trigrams)
- 六十四卦 (Hexagrams)
- 起卦方法 (Divination Methods)
- 卦象解读 (Interpretation)
- 每日一卦 (Daily Hexagram)
"""

from .models import (
    Trigram, Hexagram, Line, ChangingLine,
    DivinationResult, HexagramReading
)
from .trigrams import TRIGRAMS, TRIGRAM_MAP
from .hexagram_data import HEXAGRAMS, HEXAGRAM_MAP, get_hexagram
from .divination import (
    DivinationMethod,
    TimeBasedDivination,
    NumberBasedDivination,
    RandomDivination,
    DateBasedDivination,
)
from .engine import IChingEngine
from .interpretation import HexagramInterpreter
from .daily import DailyHexagram
from .interfaces import IDivinationMethod, IInterpretationPlugin

__version__ = "1.0.0"
__all__ = [
    # Models
    "Trigram", "Hexagram", "Line", "ChangingLine",
    "DivinationResult", "HexagramReading",
    # Data
    "TRIGRAMS", "TRIGRAM_MAP",
    "HEXAGRAMS", "HEXAGRAM_MAP", "get_hexagram",
    # Divination
    "DivinationMethod",
    "TimeBasedDivination",
    "NumberBasedDivination",
    "RandomDivination",
    "DateBasedDivination",
    # Engine
    "IChingEngine",
    # Interpretation
    "HexagramInterpreter",
    # Daily
    "DailyHexagram",
    # Interfaces
    "IDivinationMethod", "IInterpretationPlugin",
]

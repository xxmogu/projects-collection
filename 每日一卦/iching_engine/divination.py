"""
起卦方法
--------
实现梅花易数等多种传统起卦方式。
梅花易数核心原理：以数起卦，数分两仪，配以八卦，成六十四卦。
"""

import random
import hashlib
from datetime import datetime, date
from typing import Optional

from .models import DivinationResult, Hexagram, Line, YinYang, ChangingLine
from .hexagram_data import (
    HEXAGRAM_MAP, HEXAGRAM_BINARY_MAP,
    get_hexagram_by_trigrams
)
from .trigrams import (
    TRIGRAMS, TRIGRAM_NUMBER, TRIGRAM_NUMBER_REVERSE,
    get_trigram_by_number
)

# 八卦序数与八卦名的映射（先天八卦数：乾1兑2离3震4巽5坎6艮7坤8）
_XIANTIAN_NUMBERS = TRIGRAM_NUMBER  # {1: "乾", 2: "兑", ...}
_XIANTIAN_NAMES = TRIGRAM_NUMBER_REVERSE  # {"乾": 1, "兑": 2, ...}

# 地支与八卦的对应关系（后天八卦）
_DIZHI_TRIGRAM = {
    "子": "坎", "丑": "艮", "寅": "艮",
    "卯": "震", "辰": "巽", "巳": "巽",
    "午": "离", "未": "坤", "申": "坤",
    "酉": "兑", "戌": "乾", "亥": "乾",
}

# 八卦与地支的对应关系
_TRIGRAM_DIZHI = {v: k for k, v in _DIZHI_TRIGRAM.items()}

# 地支序数
DIZHI = ["子", "丑", "寅", "卯", "辰", "巳", "午", "未", "申", "酉", "戌", "亥"]

# 天干
TIANGAN = ["甲", "乙", "丙", "丁", "戊", "己", "庚", "辛", "壬", "癸"]


class DivinationMethod:
    """起卦方法基类"""

    name: str = "base"

    @staticmethod
    def _build_result(hexagram: Hexagram, changing_positions: list,
                      method: str, seed_info: dict = None) -> DivinationResult:
        """构建完整的起卦结果，包含变卦、互卦、综卦、错卦"""
        result = DivinationResult(
            original_hexagram=hexagram,
            changing_lines=[],
            method=method,
            timestamp=datetime.now().isoformat(),
            seed_info=seed_info or {},
        )

        # 生成变卦（之卦）
        if changing_positions:
            # binary 存储顺序为 上→下（pos6,pos5,pos4,pos3,pos2,pos1）
            changed_binary = list(hexagram.binary)
            for pos in changing_positions:
                original_line = hexagram.get_line(pos)
                new_nature = YinYang.YIN if original_line.nature == YinYang.YANG else YinYang.YANG
                idx = 6 - pos  # pos1→idx5, pos6→idx0
                result.changing_lines.append(ChangingLine(
                    position=pos,
                    original=original_line.nature,
                    changed=new_nature,
                    original_text=original_line.text,
                    original_text_cn=original_line.text_cn,
                    interpretation="",
                ))
            changed_binary_str = "".join(changed_binary)
            result.changed_hexagram = HEXAGRAM_BINARY_MAP.get(changed_binary_str)

        # 生成互卦
        # binary 存储为 上→下 (pos6,pos5,pos4,pos3,pos2,pos1)
        # 互卦上三爻 = 原卦三四五爻; 互卦下三爻 = 原卦二三四爻
        binary = hexagram.binary
        mutual_top = binary[1] + binary[2] + binary[3]    # pos5,pos4,pos3
        mutual_bottom = binary[2] + binary[3] + binary[4]  # pos4,pos3,pos2
        mutual_binary = mutual_top + mutual_bottom
        result.mutual_hexagram = HEXAGRAM_BINARY_MAP.get(mutual_binary)

        # 生成综卦（上下颠倒）
        reversed_binary = binary[::-1]
        result.reversed_hexagram = HEXAGRAM_BINARY_MAP.get(reversed_binary)

        # 生成错卦（阴阳全变）
        opposite_binary = "".join(
            "1" if b == "0" else "0" for b in binary
        )
        result.opposite_hexagram = HEXAGRAM_BINARY_MAP.get(opposite_binary)

        return result


class TimeBasedDivination(DivinationMethod):
    """时间起卦法（梅花易数核心方法）

    原理：以年月日时之数起卦。
    - 上卦：(年+月+日) % 8，取先天八卦数
    - 下卦：(年+月+日+时) % 8
    - 动爻：(年+月+日+时) % 6
    """

    name = "time"

    @staticmethod
    def divine(dt: datetime = None) -> DivinationResult:
        """以时间起卦"""
        dt = dt or datetime.now()

        # 年月日时的数值
        year_num = dt.year % 100  # 取年份后两位
        month_num = dt.month
        day_num = dt.day

        # 时辰转换为地支序数（子时=1, 丑时=2, ...）
        hour = dt.hour
        # 0-1点为子时，1-3丑时... 每2小时一个时辰
        shichen = ((hour + 1) // 2) % 12
        if shichen == 0:
            shichen = 12
        shichen_num = shichen

        # 上卦数 = (年 + 月 + 日) % 8
        upper_num = ((year_num + month_num + day_num) % 8) or 8
        # 下卦数 = (年 + 月 + 日 + 时) % 8
        lower_num = ((year_num + month_num + day_num + shichen_num) % 8) or 8
        # 动爻 = (年 + 月 + 日 + 时) % 6
        moving_num = ((year_num + month_num + day_num + shichen_num) % 6) or 6

        upper_trigram = get_trigram_by_number(upper_num)
        lower_trigram = get_trigram_by_number(lower_num)
        hexagram = get_hexagram_by_trigrams(lower_trigram.name, upper_trigram.name)

        if hexagram is None:
            raise ValueError(f"无法生成卦象: 上{lower_trigram.name}下{upper_trigram.name}")

        seed_info = {
            "year": dt.year, "month": month_num, "day": day_num,
            "shichen": shichen, "地支配时": f"{DIZHI[shichen - 1]}时",
            "上卦数": upper_num, "下卦数": lower_num, "动爻数": moving_num,
        }

        return DivinationMethod._build_result(
            hexagram, [moving_num], "time", seed_info
        )


class NumberBasedDivination(DivinationMethod):
    """数字起卦法

    用户提供三个数字：
    - 第一个数 % 8 = 上卦
    - 第二个数 % 8 = 下卦
    - 第三个数 % 6 = 动爻

    若只提供一个数：以此数起卦
    - 上卦 = 数 % 8
    - 下卦 = 数 // 8 % 8 (或使用另一种算法)
    - 动爻 = 数 % 6
    """

    name = "number"

    @staticmethod
    def divine(n1: int, n2: int = None, n3: int = None) -> DivinationResult:
        """以数字起卦"""
        if n2 is None and n3 is None:
            # 单数起卦：以该数推演三数
            n = n1
            upper_n = (n % 8) or 8
            lower_n = ((n // 8) % 8) or 8
            moving_n = (n % 6) or 6
        elif n3 is None:
            # 两数起卦
            upper_n = (n1 % 8) or 8
            lower_n = (n2 % 8) or 8
            moving_n = ((n1 + n2) % 6) or 6
        else:
            # 三数起卦
            upper_n = (n1 % 8) or 8
            lower_n = (n2 % 8) or 8
            moving_n = (n3 % 6) or 6

        upper_trigram = get_trigram_by_number(upper_n)
        lower_trigram = get_trigram_by_number(lower_n)
        hexagram = get_hexagram_by_trigrams(lower_trigram.name, upper_trigram.name)

        if hexagram is None:
            raise ValueError(f"无法生成卦象: 上{lower_trigram.name}下{upper_trigram.name}")

        seed_info = {
            "输入数": [n1, n2, n3],
            "上卦数": upper_n, "下卦数": lower_n, "动爻数": moving_n,
        }

        return DivinationMethod._build_result(
            hexagram, [moving_n], "number", seed_info
        )


class RandomDivination(DivinationMethod):
    """随机起卦法（模拟大衍筮法或金钱卦）

    使用加密安全的随机数生成卦象，模拟传统起卦的随机性。
    """

    name = "random"

    @staticmethod
    def divine(seed: int = None) -> DivinationResult:
        """随机起卦"""
        rng = random.Random(seed) if seed is not None else random.SystemRandom()

        # 随机生成六爻（从下往上：初爻到上爻）
        binary_builder = []
        for _ in range(6):
            yao = rng.randint(0, 1)  # 0=阴, 1=阳
            binary_builder.append(str(yao))
        binary = "".join(binary_builder)

        hexagram = HEXAGRAM_BINARY_MAP.get(binary)
        if hexagram is None:
            raise ValueError(f"未找到卦象: {binary}")

        # 随机确定动爻（0-6个动爻，最多3个）
        num_changing = rng.randint(0, 3)
        changing_positions = []
        if num_changing > 0:
            all_positions = list(range(1, 7))
            rng.shuffle(all_positions)
            changing_positions = sorted(all_positions[:num_changing])

        return DivinationMethod._build_result(
            hexagram, changing_positions, "random",
            seed_info={"seed": seed, "变动爻数": num_changing}
        )


class DateBasedDivination(DivinationMethod):
    """日期起卦法（用于每日一卦）

    以日期为种子确定性地生成卦象，保证同一天得到相同结果。
    使用日期哈希值作为随机种子，兼具确定性与随机性。

    算法：
    1. 将日期格式化为 YYYY-MM-DD
    2. 使用 SHA256 哈希得到确定性数值
    3. 从哈希值提取索引确定卦象
    4. 从哈希值确定变动爻
    """

    name = "date"

    @staticmethod
    def divine(d: date = None) -> DivinationResult:
        """以日期起卦"""
        d = d or date.today()
        date_str = d.isoformat()

        # 使用哈希确保确定性和唯一性
        hash_bytes = hashlib.sha256(date_str.encode()).digest()

        # 从哈希中提取卦序号（1-64）
        hexagram_index = (int.from_bytes(hash_bytes[:4], 'big') % 64) + 1
        hexagram = HEXAGRAM_MAP[hexagram_index]

        # 从哈希中提取动爻（1-6）
        moving_line = (hash_bytes[4] % 6) + 1

        # 是否为静卦（无动爻的概率约为1/8）
        is_static = (hash_bytes[5] % 8) == 0
        changing = [] if is_static else [moving_line]

        seed_info = {
            "日期": date_str,
            "农历年": _get_lunar_year_info(d),
            "干支": _get_ganzhi_info(d),
        }

        return DivinationMethod._build_result(
            hexagram, changing, "date", seed_info
        )


class MaterialDivination(DivinationMethod):
    """物数起卦法

    以所见物之数量起卦。如见三鸟飞过，以此数起卦。
    """

    name = "material"

    @staticmethod
    def divine(count: int, extra_count: int = None) -> DivinationResult:
        """以物数起卦"""
        return NumberBasedDivination.divine(count, extra_count)


class SoundDivination(DivinationMethod):
    """声音起卦法

    以听到的声音次数起卦。
    """

    name = "sound"

    @staticmethod
    def divine(sound_count: int, interval_count: int = None) -> DivinationResult:
        """以声音数起卦"""
        return NumberBasedDivination.divine(sound_count, interval_count)


class CharacterDivination(DivinationMethod):
    """字占起卦法（梅花易数字占）

    以汉字的笔画数、结构等起卦。
    """

    name = "character"

    @staticmethod
    def divine(text: str) -> DivinationResult:
        """以文字起卦"""
        # 计算汉字笔画（简化处理：用Unicode码点）
        strokes = []
        for ch in text:
            if '一' <= ch <= '鿿':
                # 用Unicode码点模拟笔画数
                stroke = (ord(ch) - 0x4e00) % 30 + 1
                strokes.append(stroke)

        if not strokes:
            # 无汉字时，以字符长度计算
            total = len(text)
            strokes = [total]

        # 第一个字(或前半部分)为上卦
        n1 = strokes[0] if strokes else 1
        # 第二个字(或后半部分)为下卦
        if len(strokes) > 1:
            n2 = strokes[1]
            n3 = sum(strokes)
        else:
            n2 = strokes[0]
            n3 = strokes[0]

        return NumberBasedDivination.divine(n1, n2, n3)


def _get_lunar_year_info(d: date) -> str:
    """获取农历年信息（简化版生肖）"""
    shengxiao = ["鼠", "牛", "虎", "兔", "龙", "蛇",
                 "马", "羊", "猴", "鸡", "狗", "猪"]
    return shengxiao[(d.year - 4) % 12] + "年"


def _get_ganzhi_info(d: date) -> str:
    """获取干支信息（简化版）"""
    gan = TIANGAN[(d.year - 4) % 10]
    zhi = DIZHI[(d.year - 4) % 12]
    return f"{gan}{zhi}年"

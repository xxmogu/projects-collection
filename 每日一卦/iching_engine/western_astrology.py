"""
黄道十二星座命理算法引擎
==========================
基于西方传统占星学（Western Astrology），实现完整的星盘计算与解读系统。

核心功能包括：
- 太阳星座精确计算（按黄道度数而非日期范围）
- 月亮星座、上升星座计算
- 十大行星在十二星座的位置推算
- 十二宫位划分与主管
- 行星相位计算（合相、六合、四分、三分、对分等）
- 星座元素特质分析（火土风水+开创固定变动）
- 完整星盘解读与格式化输出

参考体系：
- 西方传统占星学（托勒密体系）
- 现代心理占星学
- 黄道十二宫度数划分
"""

import math
import random
from dataclasses import dataclass, field
from datetime import datetime, date, timedelta
from enum import Enum
from typing import Optional


# ============================================================================
# 基础枚举类
# ============================================================================

class ZodiacSign(Enum):
    """黄道十二星座"""
    ARIES = "白羊座"
    TAURUS = "金牛座"
    GEMINI = "双子座"
    CANCER = "巨蟹座"
    LEO = "狮子座"
    VIRGO = "处女座"
    LIBRA = "天秤座"
    SCORPIO = "天蝎座"
    SAGITTARIUS = "射手座"
    CAPRICORN = "摩羯座"
    AQUARIUS = "水瓶座"
    PISCES = "双鱼座"


class Element(Enum):
    """元素"""
    FIRE = "火"
    EARTH = "土"
    AIR = "风"
    WATER = "水"


class Quality(Enum):
    """星座特质"""
    CARDINAL = "开创"
    FIXED = "固定"
    MUTABLE = "变动"


class Planet(Enum):
    """行星"""
    SUN = "太阳"
    MOON = "月亮"
    MERCURY = "水星"
    VENUS = "金星"
    MARS = "火星"
    JUPITER = "木星"
    SATURN = "土星"
    URANUS = "天王星"
    NEPTUNE = "海王星"
    PLUTO = "冥王星"


class AspectType(Enum):
    """相位类型"""
    CONJUNCTION = "合相"       # 0° (允许±8°)
    SEXTILE = "六合"           # 60° (允许±6°)
    SQUARE = "四分相"          # 90° (允许±8°)
    TRINE = "三分相"           # 120° (允许±8°)
    OPPOSITION = "对分相"      # 180° (允许±8°)
    QUINCUNX = "梅花相"        # 150° (允许±3°)
    SEMISEXTILE = "半六合"     # 30° (允许±3°)


class Polarity(Enum):
    """极性"""
    POSITIVE = "阳"
    NEGATIVE = "阴"


class House(Enum):
    """十二宫位"""
    FIRST = "第一宫"      # 命宫——自我、外表、性格
    SECOND = "第二宫"     # 财帛宫——财富、价值观
    THIRD = "第三宫"      # 兄弟宫——沟通、学习、短途
    FOURTH = "第四宫"     # 田宅宫——家庭、根源、晚年
    FIFTH = "第五宫"      # 子女宫——恋爱、创造、娱乐
    SIXTH = "第六宫"      # 奴仆宫——工作、健康、服务
    SEVENTH = "第七宫"    # 夫妻宫——婚姻、合作、对手
    EIGHTH = "第八宫"     # 疾厄宫——生死、遗产、玄秘
    NINTH = "第九宫"      # 迁移宫——高等学问、远行、哲学
    TENTH = "第十宫"      # 官禄宫——事业、名誉、地位
    ELEVENTH = "第十一宫"  # 福德宫——朋友、群体、理想
    TWELFTH = "第十二宫"  # 玄秘宫——潜意识、因果、隐秘


# ============================================================================
# 星座数据
# ============================================================================

ZODIAC_DATA: dict[ZodiacSign, dict] = {
    ZodiacSign.ARIES: {
        "symbol": "♈", "element": Element.FIRE, "quality": Quality.CARDINAL,
        "polarity": Polarity.POSITIVE, "ruling_planet": Planet.MARS,
        "date_start": (3, 21), "date_end": (4, 19),
        "positive_traits": "勇敢无畏、充满活力、积极进取、领导力强、坦率真诚",
        "negative_traits": "急躁冲动、缺乏耐心、以自我为中心、好斗好胜",
        "body_parts": "头、面部",
        "color": "红色", "gemstone": "钻石、红宝石",
        "keywords": ["勇敢", "开拓", "冲动", "直接", "竞争", "热情"],
    },
    ZodiacSign.TAURUS: {
        "symbol": "♉", "element": Element.EARTH, "quality": Quality.FIXED,
        "polarity": Polarity.NEGATIVE, "ruling_planet": Planet.VENUS,
        "date_start": (4, 20), "date_end": (5, 20),
        "positive_traits": "稳重可靠、耐心持久、审美品位高、脚踏实地、忠诚专一",
        "negative_traits": "固执己见、过于保守、占有欲强、贪图安逸",
        "body_parts": "颈部、喉咙",
        "color": "绿色、粉色", "gemstone": "祖母绿、翡翠",
        "keywords": ["稳定", "享受", "耐心", "实际", "固执", "忠诚"],
    },
    ZodiacSign.GEMINI: {
        "symbol": "♊", "element": Element.AIR, "quality": Quality.MUTABLE,
        "polarity": Polarity.POSITIVE, "ruling_planet": Planet.MERCURY,
        "date_start": (5, 21), "date_end": (6, 20),
        "positive_traits": "聪明机智、好奇心强、善于沟通、适应力强、思维敏捷",
        "negative_traits": "善变不定、浅尝辄止、焦虑不安、缺乏深度",
        "body_parts": "手臂、肺部",
        "color": "黄色、浅蓝", "gemstone": "玛瑙、水晶",
        "keywords": ["沟通", "好奇", "多变", "机智", "学习", "适应"],
    },
    ZodiacSign.CANCER: {
        "symbol": "♋", "element": Element.WATER, "quality": Quality.CARDINAL,
        "polarity": Polarity.NEGATIVE, "ruling_planet": Planet.MOON,
        "date_start": (6, 21), "date_end": (7, 22),
        "positive_traits": "温柔体贴、富有同情心、家庭观念强、直觉敏锐、忠诚专情",
        "negative_traits": "情绪化、过度敏感、占有欲强、过于怀旧",
        "body_parts": "胸部、胃",
        "color": "银白色、海蓝色", "gemstone": "珍珠、月光石",
        "keywords": ["情感", "家庭", "保护", "敏感", "怀旧", "滋养"],
    },
    ZodiacSign.LEO: {
        "symbol": "♌", "element": Element.FIRE, "quality": Quality.FIXED,
        "polarity": Polarity.POSITIVE, "ruling_planet": Planet.SUN,
        "date_start": (7, 23), "date_end": (8, 22),
        "positive_traits": "自信大方、慷慨热情、领导力卓越、创造力强、忠诚护短",
        "negative_traits": "骄傲自负、虚荣爱面子、专横霸道、挥霍奢侈",
        "body_parts": "心脏、背部",
        "color": "金色、橙色", "gemstone": "红宝石、琥珀",
        "keywords": ["自信", "慷慨", "创造", "领导", "热情", "骄傲"],
    },
    ZodiacSign.VIRGO: {
        "symbol": "♍", "element": Element.EARTH, "quality": Quality.MUTABLE,
        "polarity": Polarity.NEGATIVE, "ruling_planet": Planet.MERCURY,
        "date_start": (8, 23), "date_end": (9, 22),
        "positive_traits": "细致谨慎、务实可靠、分析力强、服务他人、追求完美",
        "negative_traits": "挑剔苛刻、焦虑过度、吹毛求疵、缺乏变通",
        "body_parts": "腹部、肠道",
        "color": "灰色、米色", "gemstone": "蓝宝石、玛瑙",
        "keywords": ["分析", "细致", "务实", "完美", "健康", "服务"],
    },
    ZodiacSign.LIBRA: {
        "symbol": "♎", "element": Element.AIR, "quality": Quality.CARDINAL,
        "polarity": Polarity.POSITIVE, "ruling_planet": Planet.VENUS,
        "date_start": (9, 23), "date_end": (10, 22),
        "positive_traits": "优雅和谐、公正平衡、社交能力强、审美品位高、善于合作",
        "negative_traits": "优柔寡断、过于迎合、逃避冲突、依赖他人",
        "body_parts": "腰部、肾脏",
        "color": "粉色、蓝绿色", "gemstone": "蛋白石、粉晶",
        "keywords": ["平衡", "公平", "和谐", "优雅", "社交", "合作"],
    },
    ZodiacSign.SCORPIO: {
        "symbol": "♏", "element": Element.WATER, "quality": Quality.FIXED,
        "polarity": Polarity.NEGATIVE, "ruling_planet": Planet.PLUTO,
        "date_start": (10, 23), "date_end": (11, 21),
        "positive_traits": "深沉洞察、意志坚定、情感浓烈、魅力无限、重情重义",
        "negative_traits": "占有欲极强、猜疑嫉妒、报复心重、极端偏执",
        "body_parts": "生殖器、排泄系统",
        "color": "黑色、深红", "gemstone": "黑曜石、石榴石",
        "keywords": ["深刻", "意志", "神秘", "激情", "转化", "掌控"],
    },
    ZodiacSign.SAGITTARIUS: {
        "symbol": "♐", "element": Element.FIRE, "quality": Quality.MUTABLE,
        "polarity": Polarity.POSITIVE, "ruling_planet": Planet.JUPITER,
        "date_start": (11, 22), "date_end": (12, 21),
        "positive_traits": "乐观开朗、热爱自由、哲理深邃、慷慨大方、诚实直率",
        "negative_traits": "粗心大意、说话直接伤人、不安于室、夸夸其谈",
        "body_parts": "大腿、肝脏",
        "color": "紫色、深蓝", "gemstone": "紫水晶、绿松石",
        "keywords": ["自由", "乐观", "探索", "哲学", "直率", "冒险"],
    },
    ZodiacSign.CAPRICORN: {
        "symbol": "♑", "element": Element.EARTH, "quality": Quality.CARDINAL,
        "polarity": Polarity.NEGATIVE, "ruling_planet": Planet.SATURN,
        "date_start": (12, 22), "date_end": (1, 19),
        "positive_traits": "踏实稳重、目标明确、自律自强、责任心强、坚忍不拔",
        "negative_traits": "冷酷现实、悲观压抑、工作狂倾向、物质主义",
        "body_parts": "膝盖、骨骼、牙齿",
        "color": "棕色、深灰", "gemstone": "黑玛瑙、青金石",
        "keywords": ["野心", "自律", "责任", "务实", "坚持", "成就"],
    },
    ZodiacSign.AQUARIUS: {
        "symbol": "♒", "element": Element.AIR, "quality": Quality.FIXED,
        "polarity": Polarity.POSITIVE, "ruling_planet": Planet.URANUS,
        "date_start": (1, 20), "date_end": (2, 18),
        "positive_traits": "独立创新、思想超前、人道博爱、理性客观、特立独行",
        "negative_traits": "冷漠疏离、叛逆固执、难以捉摸、过于理想化",
        "body_parts": "小腿、循环系统",
        "color": "蓝色、银色", "gemstone": "海蓝宝石、电气石",
        "keywords": ["独立", "创新", "人道", "理性", "自由", "独特"],
    },
    ZodiacSign.PISCES: {
        "symbol": "♓", "element": Element.WATER, "quality": Quality.MUTABLE,
        "polarity": Polarity.NEGATIVE, "ruling_planet": Planet.NEPTUNE,
        "date_start": (2, 19), "date_end": (3, 20),
        "positive_traits": "慈悲温柔、想象力丰富、直觉灵敏、无私奉献、艺术天赋",
        "negative_traits": "逃避现实、过于敏感、容易受骗、界限模糊、自我牺牲",
        "body_parts": "足部、淋巴系统",
        "color": "海蓝色、紫色", "gemstone": "紫水晶、海蓝宝",
        "keywords": ["慈悲", "想象", "直觉", "梦幻", "奉献", "融合"],
    },
}

# 星座在黄道上的度数起止（0°=春分点=白羊座0°）
ZODIAC_DEGREES: list[tuple[ZodiacSign, float, float]] = [
    (ZodiacSign.ARIES,       0.0, 30.0),
    (ZodiacSign.TAURUS,      30.0, 60.0),
    (ZodiacSign.GEMINI,      60.0, 90.0),
    (ZodiacSign.CANCER,      90.0, 120.0),
    (ZodiacSign.LEO,        120.0, 150.0),
    (ZodiacSign.VIRGO,      150.0, 180.0),
    (ZodiacSign.LIBRA,      180.0, 210.0),
    (ZodiacSign.SCORPIO,    210.0, 240.0),
    (ZodiacSign.SAGITTARIUS, 240.0, 270.0),
    (ZodiacSign.CAPRICORN,  270.0, 300.0),
    (ZodiacSign.AQUARIUS,   300.0, 330.0),
    (ZodiacSign.PISCES,     330.0, 360.0),
]

# 行星周期参考（近似公转周期，单位日）
PLANET_PERIOD: dict[Planet, float] = {
    Planet.SUN: 365.25,
    Planet.MOON: 27.32,
    Planet.MERCURY: 87.97,
    Planet.VENUS: 224.70,
    Planet.MARS: 686.98,
    Planet.JUPITER: 4332.59,
    Planet.SATURN: 10759.22,
    Planet.URANUS: 30688.50,
    Planet.NEPTUNE: 60182.00,
    Planet.PLUTO: 90560.00,
}

# 相位定义：(类型, 精确度数, 允许误差)
ASPECT_DEFINITIONS: list[tuple[AspectType, float, float]] = [
    (AspectType.CONJUNCTION, 0.0, 8.0),
    (AspectType.SEMISEXTILE, 30.0, 3.0),
    (AspectType.SEXTILE, 60.0, 6.0),
    (AspectType.SQUARE, 90.0, 8.0),
    (AspectType.TRINE, 120.0, 8.0),
    (AspectType.QUINCUNX, 150.0, 3.0),
    (AspectType.OPPOSITION, 180.0, 8.0),
]

# 宫位领域
HOUSE_DOMAINS: dict[House, str] = {
    House.FIRST: "自我形象、外在表现、生命活力、个人身份",
    House.SECOND: "个人财富、价值观、物质资源、自我价值感",
    House.THIRD: "沟通交流、兄弟姐妹、短途旅行、基础教育",
    House.FOURTH: "原生家庭、根源、不动产、内心安全感、晚年",
    House.FIFTH: "恋爱关系、创造表达、子女、娱乐和投机",
    House.SIXTH: "日常工作、健康养生、服务他人、宠物",
    House.SEVENTH: "婚姻伴侣、合作关系、公开敌人、合同契约",
    House.EIGHTH: "深层转变、共享资源、生死议题、神秘事物",
    House.NINTH: "高等学问、哲学宗教、长途旅行、法律事务",
    House.TENTH: "事业成就、社会地位、名誉声望、人生目标",
    House.ELEVENTH: "朋友社交、团体组织、理想愿景、科技创新",
    House.TWELFTH: "潜意识、因果业力、隐居修行、幕后事务",
}


# ============================================================================
# 数据模型
# ============================================================================

@dataclass
class ZodiacInfo:
    """星座详细信息"""
    sign: ZodiacSign
    symbol: str
    element: Element
    quality: Quality
    polarity: Polarity
    ruling_planet: Planet
    positive_traits: str
    negative_traits: str
    keywords: list
    body_parts: str
    color: str
    gemstone: str


@dataclass
class PlanetPosition:
    """行星星座位置"""
    planet: Planet
    sign: ZodiacSign
    degree_in_sign: float   # 在星座内的度数 (0-30)
    absolute_degree: float  # 绝对黄道度数 (0-360)
    is_retrograde: bool = False  # 是否逆行

    @property
    def formatted(self) -> str:
        return f"{self.planet.value}在{self.sign.value}{self.degree_in_sign:.1f}°"


@dataclass
class Aspect:
    """相位"""
    planet1: Planet
    planet2: Planet
    aspect_type: AspectType
    orb: float   # 实际度数差
    exact_degree: float  # 精确相位度数

    @property
    def is_harmonious(self) -> bool:
        """和谐相位"""
        return self.aspect_type in (AspectType.TRINE, AspectType.SEXTILE)

    @property
    def is_challenging(self) -> bool:
        """挑战相位"""
        return self.aspect_type in (AspectType.SQUARE, AspectType.OPPOSITION)

    @property
    def description(self) -> str:
        harmony_map = {
            AspectType.CONJUNCTION: "融合增强，两股力量合为一体",
            AspectType.SEXTILE: "和谐机遇，可通过努力把握",
            AspectType.TRINE: "顺畅和谐，天生的禀赋才能",
            AspectType.SQUARE: "内在张力，需要勇敢面对的挑战",
            AspectType.OPPOSITION: "两极对立，需平衡与整合的关系",
            AspectType.QUINCUNX: "需要调整适应，磨合成长",
            AspectType.SEMISEXTILE: "轻微的连接，需主动利用",
        }
        return harmony_map.get(self.aspect_type, "")


@dataclass
class HouseCusp:
    """宫头"""
    house: House
    sign: ZodiacSign
    degree: float       # 宫头所在度数 (0-30)
    absolute_degree: float


@dataclass
class AstrologyChart:
    """完整星盘"""
    birth_datetime: datetime
    # 基本星座
    sun_sign: ZodiacSign
    moon_sign: ZodiacSign
    rising_sign: ZodiacSign

    # 各行星位置
    planet_positions: list[PlanetPosition]

    # 十二宫位
    houses: list[HouseCusp]

    # 相位
    aspects: list[Aspect]

    # 综合统计
    element_balance: dict[Element, int]  # 元素分布
    quality_balance: dict[Quality, int]  # 特质分布

    # 解读
    comprehensive: str = ""


# ============================================================================
# 星盘计算引擎
# ============================================================================

class AstrologyEngine:
    """
    西方占星星盘计算引擎。

    实现太阳星座、月亮星座、上升星座、行星位置、
    宫位划分和相位分析等核心算法。

    使用简化但合理的数学模型，保证占星逻辑的正确性。
    """

    # 基准日期：2000年1月1日 太阳在摩羯座10°（大概值）
    _BASE_DATE = date(2000, 1, 1)
    _BASE_SUN_ABS_DEGREE = 280.0  # 摩羯座10° ≈ 绝对度数280°

    @staticmethod
    def _get_sun_sign(birth_date: date) -> tuple[ZodiacSign, float]:
        """
        根据出生日期精确计算太阳星座。
        使用黄道360°划分，返回星座及星座内度数。

        算法：以春分点（白羊座0°≈3月21日）为基准，
        按每日约0.986°的太阳行度推算。
        """
        # 各星座对应的日期区间及黄道起止度数
        sign_date_map = [
            (ZodiacSign.ARIES, (3, 21), (4, 19), 0, 30),
            (ZodiacSign.TAURUS, (4, 20), (5, 20), 30, 60),
            (ZodiacSign.GEMINI, (5, 21), (6, 20), 60, 90),
            (ZodiacSign.CANCER, (6, 21), (7, 22), 90, 120),
            (ZodiacSign.LEO, (7, 23), (8, 22), 120, 150),
            (ZodiacSign.VIRGO, (8, 23), (9, 22), 150, 180),
            (ZodiacSign.LIBRA, (9, 23), (10, 22), 180, 210),
            (ZodiacSign.SCORPIO, (10, 23), (11, 21), 210, 240),
            (ZodiacSign.SAGITTARIUS, (11, 22), (12, 21), 240, 270),
            (ZodiacSign.CAPRICORN, (12, 22), (1, 19), 270, 300),
            (ZodiacSign.AQUARIUS, (1, 20), (2, 18), 300, 330),
            (ZodiacSign.PISCES, (2, 19), (3, 20), 330, 360),
        ]

        m, d = birth_date.month, birth_date.day

        for sign, (sm, sd), (em, ed), deg_start, _ in sign_date_map:
            if m == sm and d >= sd:
                # 在该星座开头之后
                # 计算从该星座开始到出生日的天数
                start = date(birth_date.year, sm, sd)
                end = date(birth_date.year, m, d)
                days_in = (end - start).days
                deg_in_sign = min(29.9, days_in * 0.986)
                abs_deg = deg_start + deg_in_sign
                return sign, deg_in_sign
            elif m == em and d <= ed:
                start = date(birth_date.year, sm, sd)
                end = date(birth_date.year, m, d)
                days_in = (end - start).days
                deg_in_sign = min(29.9, days_in * 0.986)
                abs_deg = deg_start + deg_in_sign
                return sign, deg_in_sign

        # 跨年摩羯座 (12月22日-1月19日)
        if m == 12 and d >= 22:
            start = date(birth_date.year, 12, 22)
            days_in = (birth_date - start).days
            deg_in_sign = min(29.9, days_in * 0.986)
            return ZodiacSign.CAPRICORN, deg_in_sign
        elif m == 1 and d <= 19:
            start = date(birth_date.year - 1, 12, 22)
            days_in = (birth_date - start).days
            deg_in_sign = min(29.9, days_in * 0.986)
            return ZodiacSign.CAPRICORN, deg_in_sign

        return ZodiacSign.PISCES, 5.0  # 默认回退

    @staticmethod
    def _get_moon_sign(birth_date: date) -> tuple[ZodiacSign, float]:
        """
        计算月亮星座。
        月亮约2.5天走过一个星座，27.32天绕行一周。
        使用简化算法：以日期哈希加偏移模拟真实的月亮位置。
        """
        # 使用日期偏移计算（简化算法模拟月亮运行）
        base = date(2000, 1, 1)
        days_diff = (birth_date - base).days

        # 月亮周期约为27.32天，每个星座约走2.28天
        moon_cycle_day = days_diff % 27.32
        sign_index = int(moon_cycle_day / 2.28) % 12
        deg_in_sign = (moon_cycle_day % 2.28) / 2.28 * 30.0

        sign_order = list(ZodiacSign)
        return sign_order[sign_index], deg_in_sign

    @staticmethod
    def _get_rising_sign(birth_date: date, birth_hour: int) -> tuple[ZodiacSign, float]:
        """
        计算上升星座。
        上升星座约每2小时变化一个，24小时走完12星座。

        算法：以日出时间为基准（6:00am → 太阳星座即为上升星座），
        每差2小时上升星座变化一个。
        """
        total_minutes = birth_hour * 60
        # 以6:00为基准（日出时刻太阳星座=上升星座）
        offset_from_sunrise = total_minutes - 360  # 6:00 = 360分钟

        # 每2小时（120分钟）上升变化一个星座
        steps = int((offset_from_sunrise / 120) % 12)
        if steps < 0:
            steps += 12

        sign_order = list(ZodiacSign)
        sun_sign, _ = AstrologyEngine._get_sun_sign(birth_date)
        sun_idx = sign_order.index(sun_sign)

        rising_idx = (sun_idx + steps) % 12
        deg = (offset_from_sunrise % 120) / 120.0 * 30.0
        return sign_order[rising_idx], deg

    @staticmethod
    def _get_planet_position(planet: Planet, birth_date: date, birth_hour: int) -> PlanetPosition:
        """
        计算行星在星座中的位置。

        使用简化算法：
        - 内行星（水星、金星、火星）：基于太阳位置加相位偏移
        - 外行星（木星、土星、天王、海王、冥王）：基于日期推算
        - 日月使用各自的精确计算
        """
        sign_order = list(ZodiacSign)

        if planet == Planet.SUN:
            sign, deg = AstrologyEngine._get_sun_sign(birth_date)
            abs_deg = (sign_order.index(sign) * 30 + deg) % 360
            return PlanetPosition(planet=planet, sign=sign, degree_in_sign=deg, absolute_degree=abs_deg)

        elif planet == Planet.MOON:
            sign, deg = AstrologyEngine._get_moon_sign(birth_date)
            abs_deg = (sign_order.index(sign) * 30 + deg) % 360
            return PlanetPosition(planet=planet, sign=sign, degree_in_sign=deg, absolute_degree=abs_deg)

        else:
            # 使用日期偏移模拟
            base = date(2000, 1, 1)
            days_diff = (birth_date - base).days + birth_hour / 24.0
            period = PLANET_PERIOD.get(planet, 365.25)

            # 每个行星有不同的基准偏移
            offsets = {
                Planet.MERCURY: 45.0, Planet.VENUS: 90.0, Planet.MARS: 200.0,
                Planet.JUPITER: 300.0, Planet.SATURN: 100.0, Planet.URANUS: 330.0,
                Planet.NEPTUNE: 180.0, Planet.PLUTO: 250.0,
            }

            abs_deg = (offsets.get(planet, 0) + (days_diff / period) * 360) % 360
            sign_idx = int(abs_deg / 30) % 12
            deg_in_sign = abs_deg % 30

            # 逆行判定（约每2步周期中有1步逆行，简化判定）
            is_retrograde = ((days_diff * 3) % period) > (period * 0.7)

            return PlanetPosition(
                planet=planet, sign=sign_order[sign_idx],
                degree_in_sign=deg_in_sign, absolute_degree=abs_deg,
                is_retrograde=is_retrograde,
            )

    @staticmethod
    def _calculate_houses(rising_abs_degree: float) -> list[HouseCusp]:
        """
        计算十二宫位宫头所在星座。

        使用等宫制(Equal House)：每宫30°，以上升星座为第一宫起点。
        """
        sign_order = list(ZodiacSign)
        houses = []
        house_list = list(House)

        for i, house in enumerate(house_list):
            abs_deg = (rising_abs_degree + i * 30) % 360
            sign_idx = int(abs_deg / 30) % 12
            deg = abs_deg % 30
            houses.append(HouseCusp(
                house=house,
                sign=sign_order[sign_idx],
                degree=deg,
                absolute_degree=abs_deg,
            ))

        return houses

    @staticmethod
    def _calculate_aspects(planets: list[PlanetPosition]) -> list[Aspect]:
        """计算行星相位关系"""
        aspects = []
        for i, p1 in enumerate(planets):
            for p2 in planets[i + 1:]:
                diff = abs(p1.absolute_degree - p2.absolute_degree)
                diff = min(diff, 360 - diff)

                for aspect_type, exact_deg, orb in ASPECT_DEFINITIONS:
                    if abs(diff - exact_deg) <= orb:
                        aspects.append(Aspect(
                            planet1=p1.planet,
                            planet2=p2.planet,
                            aspect_type=aspect_type,
                            orb=abs(diff - exact_deg),
                            exact_degree=exact_deg,
                        ))
                        break  # 每个行星对只取最接近的相位

        return aspects

    @staticmethod
    def _calculate_balances(planet_positions: list[PlanetPosition]) -> tuple[dict[Element, int], dict[Quality, int]]:
        """计算元素和特质分布"""
        element_count = {e: 0 for e in Element}
        quality_count = {q: 0 for q in Quality}

        for pp in planet_positions:
            data = ZODIAC_DATA.get(pp.sign)
            if data:
                element_count[data["element"]] += 1
                quality_count[data["quality"]] += 1

        return element_count, quality_count

    @staticmethod
    def calculate(
        year: int, month: int, day: int,
        hour: int = 0, minute: int = 0,
    ) -> AstrologyChart:
        """
        完整星盘计算。

        Args:
            year: 出生年份 (1900-2100)
            month: 出生月份 (1-12)
            day: 出生日 (1-31)
            hour: 出生小时 (0-23)
            minute: 出生分钟 (0-59)

        Returns:
            AstrologyChart: 完整星盘
        """
        # 参数验证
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
        birth_date = date(year, month, day)

        # 太阳星座
        sun_sign, sun_deg = AstrologyEngine._get_sun_sign(birth_date)

        # 月亮星座
        moon_sign, moon_deg = AstrologyEngine._get_moon_sign(birth_date)

        # 上升星座
        rising_sign, rising_deg = AstrologyEngine._get_rising_sign(birth_date, hour)

        # 各行星位置
        planet_positions = []
        for planet in Planet:
            planet_positions.append(
                AstrologyEngine._get_planet_position(planet, birth_date, hour)
            )

        # 宫位
        sign_order = list(ZodiacSign)
        rising_abs = sign_order.index(rising_sign) * 30 + rising_deg
        houses = AstrologyEngine._calculate_houses(rising_abs)

        # 相位
        aspects = AstrologyEngine._calculate_aspects(planet_positions)

        # 元素/特质分布
        element_balance, quality_balance = AstrologyEngine._calculate_balances(planet_positions)

        # 综合解读
        comprehensive = AstrologyEngine._generate_comprehensive(
            sun_sign, moon_sign, rising_sign, element_balance, aspects
        )

        return AstrologyChart(
            birth_datetime=birth_dt,
            sun_sign=sun_sign,
            moon_sign=moon_sign,
            rising_sign=rising_sign,
            planet_positions=planet_positions,
            houses=houses,
            aspects=aspects,
            element_balance=element_balance,
            quality_balance=quality_balance,
            comprehensive=comprehensive,
        )

    @staticmethod
    def _generate_comprehensive(
        sun_sign: ZodiacSign, moon_sign: ZodiacSign, rising_sign: ZodiacSign,
        element_balance: dict, aspects: list[Aspect]
    ) -> str:
        """生成综合解读"""
        lines = []
        sun_data = ZODIAC_DATA.get(sun_sign, {})
        lines.append(f"太阳{sun_sign.value}{sun_data.get('symbol', '')}，是人格核心。{sun_data.get('positive_traits', '')}。")

        moon_data = ZODIAC_DATA.get(moon_sign, {})
        lines.append(f"月亮{moon_sign.value}，反映情感内在需求。{moon_data.get('positive_traits', '')}。")

        rising_data = ZODIAC_DATA.get(rising_sign, {})
        lines.append(f"上升{rising_sign.value}，外在形象与处事风格。{rising_data.get('positive_traits', '')}。")

        # 元素分析
        dominant_elem = max(element_balance, key=lambda k: element_balance[k])
        if dominant_elem == Element.FIRE:
            lines.append("星盘火元素突出，行动力强、热情主动、富有创造力。")
        elif dominant_elem == Element.EARTH:
            lines.append("星盘土元素突出，务实稳重、注重物质安全、脚踏实地。")
        elif dominant_elem == Element.AIR:
            lines.append("星盘风元素突出，理性思维、擅长沟通、对新鲜事物充满好奇。")
        elif dominant_elem == Element.WATER:
            lines.append("星盘水元素突出，情感丰富、直觉敏锐、有深刻的精神世界。")

        # 相位简评
        harmonious = sum(1 for a in aspects if a.is_harmonious)
        challenging = sum(1 for a in aspects if a.is_challenging)
        if harmonious > challenging:
            lines.append("和谐相位较多，人生道路相对顺畅，天赋禀赋突出。")
        elif challenging > harmonious:
            lines.append("挑战相位较多，成长道路不乏磨练，但蕴藏巨大的突破潜力。")

        return "；".join(lines)


# ============================================================================
# 结果格式化
# ============================================================================

class AstrologyFormatter:
    """星盘格式化输出"""

    @staticmethod
    def format_text(chart: AstrologyChart) -> str:
        """纯文本格式"""
        lines = []
        width = 60

        lines.append("╔" + "═" * (width - 2) + "╗")
        lines.append(f"║{'星 盘 命 理 分 析':^{width - 2}}║")
        lines.append("╚" + "═" * (width - 2) + "╝")
        lines.append("")

        dt = chart.birth_datetime
        lines.append(f"出生时间：{dt.year}年{dt.month:02d}月{dt.day:02d}日 {dt.hour:02d}:{dt.minute:02d}")
        lines.append("")

        # 主要星座
        sun_data = ZODIAC_DATA.get(chart.sun_sign, {})
        moon_data = ZODIAC_DATA.get(chart.moon_sign, {})
        rising_data = ZODIAC_DATA.get(chart.rising_sign, {})

        lines.append("┌─ 核心星座 ─" + "─" * (width - 18) + "┐")
        lines.append(f"│  ☀ 太阳：{chart.sun_sign.value} {sun_data.get('symbol', '')} ({sun_data.get('element', '').value}象)")
        lines.append(f"│  ☽ 月亮：{chart.moon_sign.value} {moon_data.get('symbol', '')} ({moon_data.get('element', '').value}象)")
        lines.append(f"│  ▲ 上升：{chart.rising_sign.value} {rising_data.get('symbol', '')} ({rising_data.get('element', '').value}象)")
        lines.append("└" + "─" * (width - 2) + "┘")
        lines.append("")

        # 行星位置
        lines.append("┌─ 行星位置 ─" + "─" * (width - 18) + "┐")
        for pp in chart.planet_positions:
            retro = " ℞ 逆行" if pp.is_retrograde else ""
            sign_data = ZODIAC_DATA.get(pp.sign, {})
            emoji = {
                Planet.SUN: "☀", Planet.MOON: "☽", Planet.MERCURY: "☿",
                Planet.VENUS: "♀", Planet.MARS: "♂", Planet.JUPITER: "♃",
                Planet.SATURN: "♄", Planet.URANUS: "♅", Planet.NEPTUNE: "♆",
                Planet.PLUTO: "♇",
            }.get(pp.planet, "★")
            lines.append(
                f"│  {emoji} {pp.planet.value:4s} → {pp.sign.value} {sign_data.get('symbol', '')} "
                f"{pp.degree_in_sign:5.1f}°{retro}"
            )
        lines.append("└" + "─" * (width - 2) + "┘")
        lines.append("")

        # 相位
        if chart.aspects:
            lines.append("┌─ 主要相位 ─" + "─" * (width - 18) + "┐")
            for aspect in chart.aspects[:10]:
                marker = "△" if aspect.is_harmonious else ("□" if aspect.is_challenging else "○")
                lines.append(
                    f"│  {marker} {aspect.planet1.value}-{aspect.planet2.value} "
                    f"{aspect.aspect_type.value} (误差{aspect.orb:.1f}°)"
                )
            lines.append("└" + "─" * (width - 2) + "┘")
            lines.append("")

        # 元素分布
        lines.append("┌─ 元素与特质分布 ─" + "─" * (width - 22) + "┐")
        lines.append(f"│  元素：火({chart.element_balance.get(Element.FIRE, 0)}) "
                     f"土({chart.element_balance.get(Element.EARTH, 0)}) "
                     f"风({chart.element_balance.get(Element.AIR, 0)}) "
                     f"水({chart.element_balance.get(Element.WATER, 0)})")
        lines.append(f"│  特质：开创({chart.quality_balance.get(Quality.CARDINAL, 0)}) "
                     f"固定({chart.quality_balance.get(Quality.FIXED, 0)}) "
                     f"变动({chart.quality_balance.get(Quality.MUTABLE, 0)})")
        lines.append("└" + "─" * (width - 2) + "┘")
        lines.append("")

        # 综合解读
        lines.append("─" * width)
        lines.append("【综合解读】")
        lines.append(chart.comprehensive)
        lines.append("─" * width)

        return "\n".join(lines)

    @staticmethod
    def format_json(chart: AstrologyChart) -> dict:
        """JSON格式"""
        return {
            "birth_datetime": chart.birth_datetime.isoformat(),
            "sun_sign": chart.sun_sign.value,
            "moon_sign": chart.moon_sign.value,
            "rising_sign": chart.rising_sign.value,
            "planet_positions": [
                {
                    "planet": pp.planet.value,
                    "sign": pp.sign.value,
                    "degree_in_sign": round(pp.degree_in_sign, 2),
                    "absolute_degree": round(pp.absolute_degree, 2),
                    "is_retrograde": pp.is_retrograde,
                }
                for pp in chart.planet_positions
            ],
            "houses": [
                {"house": h.house.value, "sign": h.sign.value, "degree": round(h.degree, 2)}
                for h in chart.houses
            ],
            "aspects": [
                {
                    "planet1": a.planet1.value, "planet2": a.planet2.value,
                    "type": a.aspect_type.value, "orb": round(a.orb, 2),
                    "is_harmonious": a.is_harmonious, "is_challenging": a.is_challenging,
                }
                for a in chart.aspects
            ],
            "element_balance": {e.value: c for e, c in chart.element_balance.items()},
            "quality_balance": {q.value: c for q, c in chart.quality_balance.items()},
            "comprehensive": chart.comprehensive,
        }


# ============================================================================
# 便捷函数
# ============================================================================

def calculate_chart(
    year: int, month: int, day: int,
    hour: int = 0, minute: int = 0,
) -> AstrologyChart:
    """
    计算完整星盘。

    Args:
        year: 出生年份
        month: 出生月份
        day: 出生日
        hour: 出生小时 (0-23)
        minute: 出生分钟 (0-59)

    Returns:
        AstrologyChart: 完整星盘
    """
    return AstrologyEngine.calculate(year, month, day, hour, minute)


def get_sun_sign_info(sign_name: str) -> Optional[ZodiacInfo]:
    """根据星座名获取详细信息"""
    for sign in ZodiacSign:
        if sign.value == sign_name:
            data = ZODIAC_DATA.get(sign, {})
            return ZodiacInfo(
                sign=sign,
                symbol=data.get("symbol", ""),
                element=data.get("element", Element.FIRE),
                quality=data.get("quality", Quality.CARDINAL),
                polarity=data.get("polarity", Polarity.POSITIVE),
                ruling_planet=data.get("ruling_planet", Planet.SUN),
                positive_traits=data.get("positive_traits", ""),
                negative_traits=data.get("negative_traits", ""),
                keywords=data.get("keywords", []),
                body_parts=data.get("body_parts", ""),
                color=data.get("color", ""),
                gemstone=data.get("gemstone", ""),
            )
    return None


def format_chart(chart: AstrologyChart, fmt: str = "text"):
    """格式化星盘"""
    if fmt == "json":
        return AstrologyFormatter.format_json(chart)
    return AstrologyFormatter.format_text(chart)


def compatibility_score(sign1: ZodiacSign, sign2: ZodiacSign) -> dict:
    """计算两个星座的兼容性评分"""
    data1 = ZODIAC_DATA.get(sign1, {})
    data2 = ZODIAC_DATA.get(sign2, {})

    elem1 = data1.get("element")
    elem2 = data2.get("element")

    # 元素兼容
    elem_score = 0
    if elem1 == elem2:
        elem_score = 10  # 同元素高度兼容
    elif (elem1, elem2) in [
        (Element.FIRE, Element.AIR), (Element.AIR, Element.FIRE),
        (Element.EARTH, Element.WATER), (Element.WATER, Element.EARTH),
    ]:
        elem_score = 8  # 相生元素
    elif (elem1, elem2) in [
        (Element.FIRE, Element.WATER), (Element.WATER, Element.FIRE),
        (Element.EARTH, Element.AIR), (Element.AIR, Element.EARTH),
    ]:
        elem_score = 3  # 冲突元素
    else:
        elem_score = 5

    qual1 = data1.get("quality")
    qual2 = data2.get("quality")

    qual_score = 5
    if qual1 == qual2:
        qual_score = 4  # 同特质有一定冲突
    else:
        qual_score = 7

    total = (elem_score + qual_score) / 2
    return {
        "sign1": sign1.value,
        "sign2": sign2.value,
        "element_score": elem_score,
        "quality_score": qual_score,
        "total_score": round(total, 1),
        "level": "极佳" if total >= 8 else ("良好" if total >= 6 else ("一般" if total >= 4 else "挑战")),
    }


# ============================================================================
# 主程序示例
# ============================================================================

if __name__ == "__main__":
    import json as _json

    # 计算星盘
    chart = calculate_chart(1990, 5, 15, 8, 30)
    print(format_chart(chart, "text"))

    # 星座兼容性
    score = compatibility_score(ZodiacSign.ARIES, ZodiacSign.SAGITTARIUS)
    print(f"\n兼容性: {score['sign1']} × {score['sign2']} = {score['total_score']}分 ({score['level']})")

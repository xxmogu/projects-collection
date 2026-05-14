"""
塔罗牌占卜算法引擎
==================
基于Rider-Waite-Smith传统塔罗体系，实现完整的78张塔罗牌占卜系统。

核心功能包括：
- 78张完整塔罗牌组（22张大阿卡纳 + 56张小阿卡纳）
- 牌组管理：初始化、洗牌、切牌、抽牌
- 正逆位随机判定
- 多种牌阵：单张牌阵、三牌阵（过去-现在-未来）、凯尔特十字、六芒星、关系牌阵
- 牌义解读：正位/逆位含义、元素属性、占星对应、生命领域建议
- 结果格式化：文本输出与JSON输出

参考体系：
- Rider-Waite-Smith (RWS) 塔罗体系
- 传统塔罗象征学
"""

import json
import os
import random
from dataclasses import dataclass, field
from datetime import datetime
from enum import Enum
from pathlib import Path
from typing import Optional


# ============================================================================
# 基础枚举类
# ============================================================================

class ArcanaType(Enum):
    """阿卡纳类型"""
    MAJOR = "大阿卡纳"
    MINOR = "小阿卡纳"


class SuitType(Enum):
    """牌组花色（小阿卡纳四种元素）"""
    WANDS = "权杖"    # 火元素——行动、创造、事业
    CUPS = "圣杯"     # 水元素——情感、直觉、关系
    SWORDS = "宝剑"   # 风元素——思想、冲突、沟通
    PENTACLES = "星币"  # 土元素——物质、财富、健康


class Orientation(Enum):
    """牌面朝向"""
    UPRIGHT = "正位"
    REVERSED = "逆位"


class SpreadType(Enum):
    """牌阵类型"""
    SINGLE = "单张牌阵"
    THREE_CARD = "三牌阵（过去-现在-未来）"
    CELTIC_CROSS = "凯尔特十字牌阵"
    HEXAGRAM = "六芒星牌阵"
    RELATIONSHIP = "关系牌阵"
    FIVE_CARD = "五牌阵"


# ============================================================================
# 大阿卡纳数据（22张）
# ============================================================================

MAJOR_ARCANA_DATA: list[dict] = [
    {
        "index": 0, "name": "愚者", "name_en": "The Fool",
        "element": "风", "planet": "天王星",
        "keywords": ["开始", "冒险", "天真", "自由", "潜力", "信任"],
        "upright": "新的开始、自由精神、冒险旅程、无限可能、纯真无邪、顺应自然。象征抛弃过往束缚，以开放心态迎接未知。",
        "reversed": "鲁莽冲动、犹豫不决、缺乏方向、幼稚无知、不计后果。暗示需警惕过于天真或逃避现实的倾向。",
        "life_areas": {"career": "新开始、创业机会、跳槽良机", "love": "随缘而安、新恋情萌芽", "wealth": "需谨慎理财、不宜大投资"},
    },
    {
        "index": 1, "name": "魔术师", "name_en": "The Magician",
        "element": "风", "planet": "水星",
        "keywords": ["创造", "意志", "集中", "技巧", "沟通", "掌控"],
        "upright": "创造力、强大意志、技能娴熟、资源充沛、行动力强、心想事成。象征将理想转化为现实的能力，万物俱备只欠行动。",
        "reversed": "欺骗诡计、能力不足、滥用权力、资源浪费、缺乏规划。警示范而不实、夸夸其谈或意志涣散。",
        "life_areas": {"career": "展现才华、把握机会、开启新项目", "love": "主动表达、自信吸引异性", "wealth": "善于运用资源、投资收益佳"},
    },
    {
        "index": 2, "name": "女祭司", "name_en": "The High Priestess",
        "element": "水", "planet": "月亮",
        "keywords": ["直觉", "潜意识", "神秘", "智慧", "等待", "二元性"],
        "upright": "深层直觉、内在智慧、神秘知识、保持沉默、静待时机、精神觉醒。象征向内探索，倾听心灵深处的声音。",
        "reversed": "忽视直觉、情绪混乱、秘密暴露、知识被隐藏、肤浅判断。暗示过度理性而忽略了内在本能的指引。",
        "life_areas": {"career": "静观其变、暗中积累实力", "love": "心灵相通、默契无言、暗恋", "wealth": "保守观望、不宜冒险投资"},
    },
    {
        "index": 3, "name": "皇后", "name_en": "The Empress",
        "element": "土", "planet": "金星",
        "keywords": ["丰饶", "母性", "美丽", "自然", "感官", "创造"],
        "upright": "丰盛富足、母性滋养、创造力旺盛、感官享受、自然和谐。象征生命的孕育与繁荣，收获丰硕成果的时期。",
        "reversed": "依赖过度、创造力受阻、情感枯竭、奢侈浪费、不孕不育。暗示滋养不足或过于依赖他人。",
        "life_areas": {"career": "收获成果、创意行业、艺术发展", "love": "感情丰盛、怀孕、家庭幸福", "wealth": "财运亨通、物质享受、投资回报"},
    },
    {
        "index": 4, "name": "皇帝", "name_en": "The Emperor",
        "element": "火", "planet": "白羊座",
        "keywords": ["权威", "稳定", "领导", "秩序", "父性", "规则"],
        "upright": "权威领导、稳定秩序、强大意志、世俗权力、责任担当。象征建立规则与秩序的力量，掌控局面成就事业。",
        "reversed": "专制暴政、滥用权力、缺乏自律、不成熟、秩序混乱。暗示权威失控或幼稚无能的两极。",
        "life_areas": {"career": "晋升领导、创业成功、地位稳固", "love": "稳定关系、有担当伴侣", "wealth": "财务稳定、资产管理得当"},
    },
    {
        "index": 5, "name": "教皇", "name_en": "The Hierophant",
        "element": "土", "planet": "金牛座",
        "keywords": ["传统", "信仰", "教育", "仪式", "指引", "道德"],
        "upright": "传统价值、精神导师、学识传承、遵循礼法、寻求意义。象征精神指引与传统智慧，循规蹈矩方得正道。",
        "reversed": "挑战传统、反叛权威、僵化教条、伪善者、不循常规。暗示需要打破常规或警惕伪善之人。",
        "life_areas": {"career": "教育行业、传统机构、考取证书", "love": "传统婚姻、长辈介绍", "wealth": "稳健理财、遵守法规"},
    },
    {
        "index": 6, "name": "恋人", "name_en": "The Lovers",
        "element": "风", "planet": "双子座",
        "keywords": ["爱情", "选择", "结合", "和谐", "价值观", "承诺"],
        "upright": "真爱降临、重要选择、关系和谐、价值观统一、心意相通。象征人生重要的选择关头，真诚面对内心做出决定。",
        "reversed": "错误选择、感情破裂、价值观冲突、不忠背叛、犹豫不决。暗示面临困境中的选择或关系出现危机。",
        "life_areas": {"career": "合作合伙、正确选择", "love": "真爱、婚姻、灵魂伴侣", "wealth": "共同财产、合作投资"},
    },
    {
        "index": 7, "name": "战车", "name_en": "The Chariot",
        "element": "水", "planet": "巨蟹座",
        "keywords": ["胜利", "意志", "控制", "前进", "决心", "突破"],
        "upright": "重大胜利、意志坚定、克服障碍、勇往直前、自我控制。象征透过坚强的意志力驾驭生命中对立的力量，赢得胜利。",
        "reversed": "失败挫折、失控、鲁莽行事、方向错误、意志崩溃。暗示过度激进导致失控或力量使用不当。",
        "life_areas": {"career": "突破瓶颈、竞争获胜、快速晋升", "love": "克服感情障碍、主动追求", "wealth": "投资获利、财务突破"},
    },
    {
        "index": 8, "name": "力量", "name_en": "Strength",
        "element": "火", "planet": "狮子座",
        "keywords": ["勇气", "耐心", "内在力量", "温柔", "驯服", "坚韧"],
        "upright": "内在力量、温柔制胜、勇气坚韧、以柔克刚、耐心驯服。象征以爱和温柔驾驭原始本能，真正的力量来自内心。",
        "reversed": "软弱无力、失控、缺乏勇气、被本能支配、自我怀疑。暗示内在力量不足或被原始冲动所支配。",
        "life_areas": {"career": "以柔克刚、耐心取胜", "love": "温柔征服、感情牢固", "wealth": "坚持积累、稳步增长"},
    },
    {
        "index": 9, "name": "隐士", "name_en": "The Hermit",
        "element": "土", "planet": "处女座",
        "keywords": ["内省", "孤独", "智慧", "指引", "沉思", "自省"],
        "upright": "向内探索、孤独修行、智慧沉淀、寻求真理、内心指引。象征暂时隐退，在静默中寻找答案和内在光明。",
        "reversed": "孤僻、逃避现实、固执己见、拒绝帮助、迷失方向。暗示过度孤立自己或不愿接受他人意见。",
        "life_areas": {"career": "进修深造、独立研究、顾问咨询", "love": "单身静养、需要独处思考", "wealth": "保守理财、不宜冒进"},
    },
    {
        "index": 10, "name": "命运之轮", "name_en": "Wheel of Fortune",
        "element": "火", "planet": "木星",
        "keywords": ["命运", "转折", "循环", "机遇", "变迁", "因果"],
        "upright": "命运转折、好运来临、循环往复、顺其自然、把握机遇。象征生命周期的转变，顺应命运的流转。",
        "reversed": "厄运降临、抵抗改变、恶性循环、错失良机、命运多舛。暗示不愿顺应改变而招致不顺。",
        "life_areas": {"career": "转机来临、运势上升", "love": "命运相逢、缘分到来", "wealth": "财运转折、意外之财"},
    },
    {
        "index": 11, "name": "正义", "name_en": "Justice",
        "element": "风", "planet": "天秤座",
        "keywords": ["公平", "真理", "因果", "法律", "平衡", "决定"],
        "upright": "公平公正、真相大白、法律裁决、因果报应、平衡和谐。象征正义得到伸张，付出必有回报。",
        "reversed": "不公不义、逃避责任、法律纠纷、偏见武断、因果失衡。暗示遭遇不公待遇或自身需反省行为。",
        "life_areas": {"career": "法律相关事务、公平竞争", "love": "平等关系、诚实相待", "wealth": "公平交易、正当收入"},
    },
    {
        "index": 12, "name": "倒吊人", "name_en": "The Hanged Man",
        "element": "水", "planet": "海王星",
        "keywords": ["牺牲", "放手", "不同视角", "暂停", "奉献", "顿悟"],
        "upright": "自愿牺牲、换个角度、暂停思考、精神觉醒、顺势而为。象征以全新的视角看待世界，在静止中获得智慧。",
        "reversed": "无谓牺牲、固执僵化、不愿改变、停滞不前、自以为是。暗示不愿换位思考或无价值的自我牺牲。",
        "life_areas": {"career": "暂时停顿、需要换个角度", "love": "等待、为爱牺牲、需换位思考", "wealth": "财务暂停、不宜交易"},
    },
    {
        "index": 13, "name": "死神", "name_en": "Death",
        "element": "水", "planet": "天蝎座",
        "keywords": ["结束", "重生", "转变", "放下", "净化", "新阶段"],
        "upright": "彻底转变、结束重生、放下过去、迎接新生、生命蜕变。象征旧我的死亡与新我的诞生，不可避免的深刻改变。",
        "reversed": "抗拒改变、停滞腐朽、恐惧死亡、无法放手、衰败。暗示抗拒必要的结束导致痛苦延长。",
        "life_areas": {"career": "转行、结束旧工作、创业新生", "love": "分手重生、结束旧情、新恋开始", "wealth": "财务重整、旧债清偿"},
    },
    {
        "index": 14, "name": "节制", "name_en": "Temperance",
        "element": "火", "planet": "射手座",
        "keywords": ["平衡", "调和", "中庸", "耐心", "适应", "融合"],
        "upright": "自我节制、平衡调和、中庸之道、耐心适应、融会贯通。象征对立元素的融合，寻找生活的中间道路。",
        "reversed": "过度放纵、失衡混乱、缺乏节制、不协调、走极端。暗示陷入极端或失去平衡的生活方式。",
        "life_areas": {"career": "团队调和、稳步发展", "love": "和谐相处、适度付出", "wealth": "收支平衡、适度消费"},
    },
    {
        "index": 15, "name": "恶魔", "name_en": "The Devil",
        "element": "土", "planet": "摩羯座",
        "keywords": ["束缚", "欲望", "物质主义", "阴影", "成瘾", "诱惑"],
        "upright": "物质束缚、欲望执着、沉溺成瘾、阴暗面浮现、不健康依附。象征被物质或欲望所困，需要正视内心的阴影。",
        "reversed": "挣脱束缚、克服欲望、觉醒摆脱、重获自由、看破幻象。暗示即将摆脱困境，从执念中解放出来。",
        "life_areas": {"career": "工作束缚、不良合作关系", "love": "不健康关系、占有依赖", "wealth": "过度物欲、债务陷阱"},
    },
    {
        "index": 16, "name": "高塔", "name_en": "The Tower",
        "element": "火", "planet": "火星",
        "keywords": ["突变", "崩塌", "启示", "解放", "震撼", "真相"],
        "upright": "突然崩塌、真相揭露、震撼变故、旧结构瓦解、被迫改变。象征建立在虚假之上的结构必然崩塌，虽然痛苦却是解脱。",
        "reversed": "阻止崩塌、逃避真相、延缓变故、压抑恐惧、勉强维系。暗示明知必将崩塌却仍在勉强维持。",
        "life_areas": {"career": "职业巨变、公司解散、被迫转型", "love": "感情崩塌、真相揭露", "wealth": "财务危机、突发损失"},
    },
    {
        "index": 17, "name": "星星", "name_en": "The Star",
        "element": "风", "planet": "水瓶座",
        "keywords": ["希望", "信念", "疗愈", "灵感", "宁静", "指引"],
        "upright": "希望之光、信念坚定、心灵疗愈、灵感涌现、宁静安详。象征风暴过后出现的希望之星，内在的平静与信心。",
        "reversed": "失去希望、信心动摇、灵感枯竭、悲观绝望、自我怀疑。暗示暂时看不到希望的曙光，需要重拾信念。",
        "life_areas": {"career": "灵感迸发、创意无限、理想工作", "love": "美好恋情、心灵契合", "wealth": "财务转好、希望在前"},
    },
    {
        "index": 18, "name": "月亮", "name_en": "The Moon",
        "element": "水", "planet": "双鱼座",
        "keywords": ["幻觉", "恐惧", "潜意识", "迷惑", "梦境", "不安"],
        "upright": "深层恐惧、幻象迷惑、潜意识深处、梦境启示、直觉敏锐。象征穿越内心阴影的旅程，警惕幻觉与自我欺骗。",
        "reversed": "恐惧消散、真相浮现、迷惑解除、走出阴霾、恢复理性。暗示迷雾即将散去，真相逐渐明朗。",
        "life_areas": {"career": "前景不明、需要谨慎观察", "love": "暧昧不清、情感迷惑", "wealth": "财务不明朗、避免误导"},
    },
    {
        "index": 19, "name": "太阳", "name_en": "The Sun",
        "element": "火", "planet": "太阳",
        "keywords": ["喜悦", "成功", "活力", "真理", "童年", "光明"],
        "upright": "光明喜悦、伟大成功、活力四射、真理照耀、快乐无比。象征生命中最好的时光，一切皆沐浴在阳光下。",
        "reversed": "暂时阴霾、成功延迟、缺乏活力、不快乐、阴云遮蔽。暗示成功即将到来但暂时受阻，或内心阴郁。",
        "life_areas": {"career": "功成名就、展现才华、发光发热", "love": "幸福美满、甜蜜热恋", "wealth": "财运亨通、收获满满"},
    },
    {
        "index": 20, "name": "审判", "name_en": "Judgment",
        "element": "火", "planet": "冥王星",
        "keywords": ["觉醒", "重生", "召唤", "评估", "赦免", "升华"],
        "upright": "精神觉醒、自我审判、回应召唤、彻底重生、功过评估。象征接受内心召唤，以更高的视角审视此生。",
        "reversed": "拒绝召唤、逃避审判、自我怀疑、无法原谅、错过觉醒。暗示拒绝内心的呼唤或因自责而无法前行。",
        "life_areas": {"career": "使命召唤、事业转型、升职考核", "love": "旧情复燃、复合、感情审判", "wealth": "财务结算、重新评估"},
    },
    {
        "index": 21, "name": "世界", "name_en": "The World",
        "element": "土", "planet": "土星",
        "keywords": ["完成", "圆满", "成就", "整合", "旅行", "整体"],
        "upright": "圆满成功、旅程完成、整合统一、实现目标、功德圆满。象征一个周期的完美结束，收获所有的努力成果。",
        "reversed": "未完成、延迟圆满、目标未达、不完整、旅途未终。暗示离目标只有一步之遥，需再坚持。",
        "life_areas": {"career": "事业巅峰、项目完成、功成名就", "love": "感情圆满、修成正果", "wealth": "财源广进、富足圆满"},
    },
]

# 小阿卡纳花色与元素对应
MINOR_ARCANA_SUITS: dict[str, dict] = {
    "权杖": {
        "element": "火", "symbol": "Wands",
        "theme": "行动、创造、事业、激情",
        "court_cards": ["权杖侍从", "权杖骑士", "权杖王后", "权杖国王"],
    },
    "圣杯": {
        "element": "水", "symbol": "Cups",
        "theme": "情感、直觉、关系、灵性",
        "court_cards": ["圣杯侍从", "圣杯骑士", "圣杯王后", "圣杯国王"],
    },
    "宝剑": {
        "element": "风", "symbol": "Swords",
        "theme": "思想、冲突、沟通、真理",
        "court_cards": ["宝剑侍从", "宝剑骑士", "宝剑王后", "宝剑国王"],
    },
    "星币": {
        "element": "土", "symbol": "Pentacles",
        "theme": "物质、财富、健康、稳定",
        "court_cards": ["星币侍从", "星币骑士", "星币王后", "星币国王"],
    },
}

# 小阿卡纳数字牌通用含义
MINOR_NUMBER_MEANINGS: dict[int, dict] = {
    1: {"title": "王牌", "upright": "新开始、潜力无穷、机会降临",
        "reversed": "错失机会、延迟开始、潜力未开发"},
    2: {"title": "二", "upright": "平衡抉择、二元对立、合作协商",
        "reversed": "失衡、无法抉择、合作破裂"},
    3: {"title": "三", "upright": "初步成就、扩展成长、团体合作",
        "reversed": "成就延迟、团队分裂、停滞不前"},
    4: {"title": "四", "upright": "稳定奠基、休息巩固、安全无虞",
        "reversed": "不稳定、过度保守、失去安全感"},
    5: {"title": "五", "upright": "冲突挑战、竞争变化、危机之中",
        "reversed": "化解冲突、走出困境、妥协和解"},
    6: {"title": "六", "upright": "和谐恢复、收获平衡、慷慨分享",
        "reversed": "失去平衡、吝啬自私、和谐破裂"},
    7: {"title": "七", "upright": "反思评估、坚持信仰、挑战考验",
        "reversed": "信心动摇、过度焦虑、放弃坚持"},
    8: {"title": "八", "upright": "行动前进、快速进展、果断决策",
        "reversed": "停滞不前、行动受阻、优柔寡断"},
    9: {"title": "九", "upright": "接近完成、独自坚持、最后考验",
        "reversed": "功亏一篑、无法坚持、孤立无援"},
    10: {"title": "十", "upright": "圆满结局、周期完成、收获成果",
         "reversed": "未完待续、结局延迟、负担过重"},
}

# 宫廷牌通用含义
COURT_CARD_MEANINGS: dict[str, dict] = {
    "侍从": {"type": "人物", "upright": "年轻活力、新消息、学习探索、好奇心",
             "reversed": "幼稚、缺乏经验、坏消息、懒惰散漫"},
    "骑士": {"type": "人物", "upright": "行动追求、冒险前进、热情追逐、变革力量",
             "reversed": "鲁莽冲动、过度激进、半途而废、不稳定"},
    "王后": {"type": "人物", "upright": "母性滋养、内在成熟、创造力强、善解人意",
             "reversed": "情感失衡、依赖过度、心胸狭隘、控制欲强"},
    "国王": {"type": "人物", "upright": "权威成熟、掌控全局、经验丰富、稳重大气",
             "reversed": "滥用权威、专制独裁、刚愎自用、腐败堕落"},
}


# ============================================================================
# 数据模型
# ============================================================================

@dataclass
class TarotCard:
    """塔罗牌"""
    index: int              # 牌序号（0-77）
    name: str               # 中文名
    name_en: str            # 英文名
    arcana_type: ArcanaType # 大/小阿卡纳
    suit: Optional[str]     # 花色（小阿卡纳）
    number: Optional[int]   # 数字（小阿卡纳）
    element: str            # 元素
    planet: str             # 对应行星/星座
    keywords: list          # 关键词
    upright_meaning: str    # 正位含义
    reversed_meaning: str   # 逆位含义
    life_areas: dict        # 各生活领域解读

    @property
    def is_court_card(self) -> bool:
        return self.arcana_type == ArcanaType.MINOR and self.number and self.number > 10

    @property
    def display_name(self) -> str:
        if self.arcana_type == ArcanaType.MAJOR:
            return f"{self.name} ({self.name_en})"
        else:
            return f"{self.suit}{self.name} ({self.name_en})"


@dataclass
class DrawnCard:
    """抽到的牌（含朝向）"""
    card: TarotCard
    orientation: Orientation
    position_name: str = ""  # 在牌阵中的位置名称

    @property
    def meaning(self) -> str:
        if self.orientation == Orientation.UPRIGHT:
            return self.card.upright_meaning
        return self.card.reversed_meaning

    @property
    def display(self) -> str:
        arrow = "↑" if self.orientation == Orientation.UPRIGHT else "↓"
        return f"{arrow} {self.card.display_name} [{self.orientation.value}]"


@dataclass
class TarotSpread:
    """牌阵"""
    spread_type: SpreadType
    cards: list[DrawnCard]
    timestamp: str
    interpretation: dict = field(default_factory=dict)


# ============================================================================
# 牌组管理
# ============================================================================

class TarotDeck:
    """
    塔罗牌组管理器。

    负责初始化78张牌、洗牌、切牌、抽牌操作。
    使用Fisher-Yates洗牌算法确保随机均匀分布。
    """

    def __init__(self, seed: int = None):
        """
        初始化塔罗牌组。

        Args:
            seed: 随机种子，传入则产生可复现的占卜结果
        """
        self._cards: list[TarotCard] = []
        self._rng = random.Random(seed) if seed is not None else random.SystemRandom()
        self._build_deck()

    def _build_deck(self):
        """构建完整78张牌组"""
        self._cards = []

        # 22张大阿卡纳
        for data in MAJOR_ARCANA_DATA:
            self._cards.append(TarotCard(
                index=data["index"],
                name=data["name"],
                name_en=data["name_en"],
                arcana_type=ArcanaType.MAJOR,
                suit=None,
                number=None,
                element=data["element"],
                planet=data.get("planet", ""),
                keywords=data["keywords"],
                upright_meaning=data["upright"],
                reversed_meaning=data["reversed"],
                life_areas=data.get("life_areas", {}),
            ))

        # 56张小阿卡纳
        suit_names = ["权杖", "圣杯", "宝剑", "星币"]
        for suit in suit_names:
            # 数字牌1-10
            for num in range(1, 11):
                num_data = MINOR_NUMBER_MEANINGS[num]
                suit_data = MINOR_ARCANA_SUITS[suit]
                card_index = 22 + suit_names.index(suit) * 14 + (num - 1)

                # 根据花色生成更具体的含义
                upright = f"[{suit_data['theme']}] {num_data['upright']}"
                reversed = f"[{suit_data['theme']}] {num_data['reversed']}"

                self._cards.append(TarotCard(
                    index=card_index,
                    name=f"{num_data['title']}",
                    name_en=f"{num} of {suit_data['symbol']}",
                    arcana_type=ArcanaType.MINOR,
                    suit=suit,
                    number=num,
                    element=suit_data["element"],
                    planet="",
                    keywords=[suit, num_data["title"]],
                    upright_meaning=upright,
                    reversed_meaning=reversed,
                    life_areas={},
                ))

            # 宫廷牌
            court_titles = ["侍从", "骑士", "王后", "国王"]
            for ci, title in enumerate(court_titles):
                data = COURT_CARD_MEANINGS[title]
                suit_data = MINOR_ARCANA_SUITS[suit]
                card_index = 22 + suit_names.index(suit) * 14 + 10 + ci

                upright = f"[{suit}·{suit_data['theme']}] {data['upright']}"
                reversed = f"[{suit}·{suit_data['theme']}] {data['reversed']}"

                self._cards.append(TarotCard(
                    index=card_index,
                    name=f"{title}",
                    name_en=f"{title} of {suit_data['symbol']}",
                    arcana_type=ArcanaType.MINOR,
                    suit=suit,
                    number=11 + ci,
                    element=suit_data["element"],
                    planet="",
                    keywords=[suit, title, data["type"]],
                    upright_meaning=upright,
                    reversed_meaning=reversed,
                    life_areas={},
                ))

    @property
    def cards(self) -> list[TarotCard]:
        """返回牌组的只读副本"""
        return list(self._cards)

    @property
    def size(self) -> int:
        return len(self._cards)

    def shuffle(self):
        """
        洗牌：使用Fisher-Yates算法随机打乱牌序。
        每次洗牌产生不同的随机排列。
        """
        self._rng.shuffle(self._cards)

    def cut(self, position: int = None) -> list[TarotCard]:
        """
        切牌：在指定位置将牌组分为两部分并交换顺序。

        Args:
            position: 切牌位置（1到77），不指定则随机选择

        Returns:
            切牌后的牌组列表
        """
        if position is None:
            position = self._rng.randint(1, self.size - 2)

        if position < 1 or position >= self.size:
            raise ValueError(f"切牌位置需在1到{self.size - 1}之间，收到: {position}")

        self._cards = self._cards[position:] + self._cards[:position]
        return self._cards

    def draw(self, count: int = 1, with_orientation: bool = True) -> list[DrawnCard]:
        """
        从牌组顶部抽牌。

        Args:
            count: 抽取数量
            with_orientation: 是否包含正逆位判定

        Returns:
            抽取的牌及朝向列表

        Raises:
            ValueError: 牌组不足
        """
        if count > len(self._cards):
            raise ValueError(f"牌组不足：需要{count}张但只剩{len(self._cards)}张")

        drawn = []
        for _ in range(count):
            card = self._cards.pop(0)
            orientation = Orientation.UPRIGHT
            if with_orientation:
                # 约50%概率为逆位，模拟真实抽牌
                if self._rng.random() < 0.5:
                    orientation = Orientation.REVERSED
            drawn.append(DrawnCard(card=card, orientation=orientation))
        return drawn

    def draw_specific(self, n: int, with_orientation: bool = True) -> DrawnCard:
        """
        抽取第n张牌（1-based）。

        Args:
            n: 牌在牌组中的位置（1到剩余牌数）
            with_orientation: 是否包含正逆位判定
        """
        if n < 1 or n > len(self._cards):
            raise ValueError(f"需在1到{len(self._cards)}之间，收到: {n}")
        card = self._cards.pop(n - 1)
        orientation = Orientation.UPRIGHT
        if with_orientation and self._rng.random() < 0.5:
            orientation = Orientation.REVERSED
        return DrawnCard(card=card, orientation=orientation)

    def reset(self):
        """重置牌组（重新排序到原始状态）"""
        self._cards = []
        self._build_deck()


# ============================================================================
# 牌阵算法
# ============================================================================

class TarotSpreadEngine:
    """
    塔罗牌阵引擎。

    实现各种经典牌阵的布局与解读逻辑。
    每种牌阵有固定的位置含义和解读框架。
    """

    def __init__(self, seed: int = None):
        self._deck = TarotDeck(seed=seed)

    # ---- 牌阵布局定义 ----

    SPREAD_POSITIONS: dict[SpreadType, list[tuple[str, str]]] = {
        SpreadType.SINGLE: [
            ("核心", "当前问题的核心指引"),
        ],
        SpreadType.THREE_CARD: [
            ("过去", "过去的经历和影响因素"),
            ("现在", "当前的状况和核心问题"),
            ("未来", "未来的发展趋势和可能结果"),
        ],
        SpreadType.FIVE_CARD: [
            ("过去", "已发生的事件及其影响"),
            ("现在", "当前的状况与核心"),
            ("隐藏", "未察觉的因素或潜在障碍"),
            ("建议", "行动方向和应对策略"),
            ("结果", "可能的发展结果"),
        ],
        SpreadType.HEXAGRAM: [
            ("问题现状", "当前面临的核心问题"),
            ("影响因素", "影响问题的外部因素"),
            ("基础根源", "问题的深层根基与过去"),
            ("近期过去", "最近已发生的事件"),
            ("近期未来", "近期的可能发展"),
            ("最终结果", "问题的最终走向"),
        ],
        SpreadType.RELATIONSHIP: [
            ("自己", "问卜者自身状态与感受"),
            ("对方", "对方的真实状态与感受"),
            ("关系现状", "两人当前的关系本质"),
            ("阻碍", "关系中存在的障碍与问题"),
            ("结果", "关系的发展趋势"),
        ],
        SpreadType.CELTIC_CROSS: [
            ("1.现状核心", "当前问题的核心本质"),
            ("2.阻碍助力", "横跨于问题之上的障碍或助力"),
            ("3.根源基础", "问题的深层根源与过往基础"),
            ("4.近期过去", "刚刚过去的影响因素"),
            ("5.目标理想", "心中的目标或理想结局"),
            ("6.近期未来", "不久将来的发展趋势"),
            ("7.自我态度", "问卜者自身的态度与定位"),
            ("8.外部环境", "周围环境与他人的影响"),
            ("9.希望恐惧", "内心的希望或恐惧"),
            ("10.最终结果", "综合所有因素后的最终结果"),
        ],
    }

    def perform_spread(self, spread_type: SpreadType) -> TarotSpread:
        """
        执行牌阵占卜。

        Args:
            spread_type: 牌阵类型

        Returns:
            TarotSpread: 完整的牌阵结果

        Raises:
            ValueError: 未知的牌阵类型
        """
        if spread_type not in self.SPREAD_POSITIONS:
            raise ValueError(f"未知牌阵类型: {spread_type}")

        positions = self.SPREAD_POSITIONS[spread_type]
        card_count = len(positions)

        # 洗牌
        self._deck.shuffle()
        # 切牌
        self._deck.cut()
        # 抽牌
        drawn = self._deck.draw(card_count, with_orientation=True)

        # 分配位置名称
        for d, (pos_name, pos_desc) in zip(drawn, positions):
            d.position_name = pos_name

        # 生成解读
        interpretation = self._interpret_spread(spread_type, drawn)

        return TarotSpread(
            spread_type=spread_type,
            cards=drawn,
            timestamp=datetime.now().isoformat(),
            interpretation=interpretation,
        )

    def _interpret_spread(self, spread_type: SpreadType, cards: list[DrawnCard]) -> dict:
        """根据牌阵类型生成解读框架"""
        interpretation = {
            "spread_name": spread_type.value,
            "summary": "",
            "positions": [],
            "dominant_element": self._get_dominant_element(cards),
            "major_arcana_count": sum(1 for d in cards if d.card.arcana_type == ArcanaType.MAJOR),
            "upright_count": sum(1 for d in cards if d.orientation == Orientation.UPRIGHT),
            "reversed_count": sum(1 for d in cards if d.orientation == Orientation.REVERSED),
        }

        for d in cards:
            interpretation["positions"].append({
                "name": d.position_name,
                "card": d.card.display_name,
                "orientation": d.orientation.value,
                "meaning": d.meaning,
                "element": d.card.element,
                "keywords": d.card.keywords,
            })

        # 生成摘要
        interpretation["summary"] = self._generate_summary(cards)

        return interpretation

    def _get_dominant_element(self, cards: list[DrawnCard]) -> str:
        """统计牌阵中主导元素"""
        elements = {}
        for d in cards:
            elem = d.card.element
            elements[elem] = elements.get(elem, 0) + 1
        if not elements:
            return "无"
        return max(elements, key=elements.get)

    def _generate_summary(self, cards: list[DrawnCard]) -> str:
        """生成占卜结果摘要"""
        parts = []
        upright_count = sum(1 for d in cards if d.orientation == Orientation.UPRIGHT)
        total = len(cards)

        if upright_count >= total * 0.7:
            parts.append("整体牌面以正位为主，形势较为明朗有利，")
        elif upright_count <= total * 0.3:
            parts.append("逆位牌较多，当前可能面临较多挑战和需要反思之处，")
        else:
            parts.append("正逆位分布均衡，局面虽有波折但可控，")

        major_count = sum(1 for d in cards if d.card.arcana_type == ArcanaType.MAJOR)
        if major_count >= 3:
            parts.append(f"大阿卡纳牌出现较多（{major_count}张），本次占卜涉及人生重要课题，")

        dominant_elem = self._get_dominant_element(cards)
        parts.append(f"牌阵主导元素为「{dominant_elem}」，")

        # 检查关键牌
        key_cards = []
        for d in cards:
            if d.card.index == 0:  # 愚者
                key_cards.append("有新的开始或冒险的契机")
            if d.card.index == 10:  # 命运之轮
                key_cards.append("命运的转折正在发生")
            if d.card.index == 19:  # 太阳
                key_cards.append("光明的结果为时不远")
            if d.card.index == 13:  # 死神
                key_cards.append("某个阶段即将结束，迎来转变")

        if key_cards:
            parts.append("重要提示：" + "；".join(key_cards[:3]) + "。")

        return "".join(parts)

    def draw_daily_card(self) -> DrawnCard:
        """抽取每日一牌"""
        self._deck.shuffle()
        drawn = self._deck.draw(1, with_orientation=True)
        drawn[0].position_name = "今日指引"
        return drawn[0]


# ============================================================================
# 结果格式化
# ============================================================================

class TarotFormatter:
    """塔罗结果格式化器"""

    ELEMENT_SYMBOLS = {"火": "🜂", "水": "🜄", "风": "🜁", "土": "🜃"}

    @staticmethod
    def format_text(spread: TarotSpread) -> str:
        """以纯文本格式输出牌阵"""
        lines = []
        width = 60

        lines.append("╔" + "═" * (width - 2) + "╗")
        lines.append(f"║{'塔 罗 牌 占 卜 结 果':^{width - 2}}║")
        lines.append(f"║{'牌阵：' + spread.spread_type.value:^{width - 2}}║")
        lines.append("╚" + "═" * (width - 2) + "╝")
        lines.append("")

        # 各牌位
        for i, card in enumerate(spread.cards):
            arrow = "↑" if card.orientation == Orientation.UPRIGHT else "↓"
            major_label = "(大)" if card.card.arcana_type == ArcanaType.MAJOR else "(小)"

            lines.append(f"┌─ 位置{i+1}: {card.position_name} ─{'─' * (width - len(card.position_name) - 20)}┐")
            lines.append(f"│  {arrow} {card.card.display_name} {major_label}")
            lines.append(f"│  元素: {card.card.element} | {card.orientation.value}")
            if card.card.planet:
                lines.append(f"│  对应: {card.card.planet}")
            lines.append(f"│  关键词: {', '.join(card.card.keywords[:4])}")
            lines.append(f"│")
            # 折行显示含义
            meaning = card.meaning
            lines.append(f"│  牌义：")
            for j in range(0, len(meaning), width - 6):
                lines.append(f"│  {meaning[j:j + width - 6]}")
            lines.append(f"└{'─' * (width - 2)}┘")
            lines.append("")

        # 综合解读
        interp = spread.interpretation
        lines.append("─" * width)
        lines.append("【综合解读】")
        lines.append(f"  正位牌: {interp.get('upright_count', 0)}张  逆位牌: {interp.get('reversed_count', 0)}张")
        lines.append(f"  大阿卡纳: {interp.get('major_arcana_count', 0)}张")
        lines.append(f"  主导元素: {interp.get('dominant_element', '无')}")
        lines.append("")
        lines.append(f"  {interp.get('summary', '')}")
        lines.append("─" * width)

        return "\n".join(lines)

    @staticmethod
    def format_json(spread: TarotSpread) -> dict:
        """以JSON格式输出牌阵"""
        return {
            "spread_type": spread.spread_type.value,
            "timestamp": spread.timestamp,
            "cards": [
                {
                    "position": d.position_name,
                    "card": d.card.display_name,
                    "arcana_type": d.card.arcana_type.value,
                    "suit": d.card.suit,
                    "number": d.card.number,
                    "element": d.card.element,
                    "orientation": d.orientation.value,
                    "meaning": d.meaning,
                    "keywords": d.card.keywords,
                    "life_areas": d.card.life_areas,
                }
                for d in spread.cards
            ],
            "interpretation": spread.interpretation,
        }


# ============================================================================
# 便捷函数
# ============================================================================

def tarot_reading(spread_type: str = "three_card", seed: int = None) -> TarotSpread:
    """
    便捷的塔罗占卜函数。

    Args:
        spread_type: 牌阵类型，可选：
            "single" - 单张牌阵
            "three_card" - 三牌阵（过去-现在-未来）
            "five_card" - 五牌阵
            "celtic_cross" - 凯尔特十字
            "hexagram" - 六芒星牌阵
            "relationship" - 关系牌阵
        seed: 随机种子（可选）

    Returns:
        TarotSpread: 完整的牌阵结果
    """
    type_map = {
        "single": SpreadType.SINGLE,
        "three_card": SpreadType.THREE_CARD,
        "five_card": SpreadType.FIVE_CARD,
        "celtic_cross": SpreadType.CELTIC_CROSS,
        "hexagram": SpreadType.HEXAGRAM,
        "relationship": SpreadType.RELATIONSHIP,
    }

    st = type_map.get(spread_type)
    if st is None:
        raise ValueError(f"未知牌阵类型: {spread_type}，可选: {list(type_map.keys())}")

    engine = TarotSpreadEngine(seed=seed)
    return engine.perform_spread(st)


def daily_tarot(seed: int = None) -> DrawnCard:
    """每日塔罗指引"""
    engine = TarotSpreadEngine(seed=seed)
    return engine.draw_daily_card()


def format_tarot(spread_or_card, fmt: str = "text"):
    """格式化塔罗结果"""
    if isinstance(spread_or_card, DrawnCard):
        # 单牌
        if fmt == "json":
            return {
                "position": spread_or_card.position_name,
                "card": spread_or_card.card.display_name,
                "orientation": spread_or_card.orientation.value,
                "meaning": spread_or_card.meaning,
                "keywords": spread_or_card.card.keywords,
            }
        else:
            arrow = "↑" if spread_or_card.orientation == Orientation.UPRIGHT else "↓"
            return (
                f"每日塔罗指引\n{'=' * 40}\n"
                f"  {arrow} {spread_or_card.card.display_name}\n"
                f"  朝向: {spread_or_card.orientation.value}\n"
                f"  牌义: {spread_or_card.meaning}\n"
                f"{'=' * 40}"
            )

    if fmt == "json":
        return TarotFormatter.format_json(spread_or_card)
    return TarotFormatter.format_text(spread_or_card)


# ============================================================================
# 主程序示例
# ============================================================================

if __name__ == "__main__":
    import json as _json

    # 三牌阵示例
    result = tarot_reading("three_card")
    print(format_tarot(result, "text"))
    print("\nJSON格式:")
    print(_json.dumps(format_tarot(result, "json"), ensure_ascii=False, indent=2))

    # 每日一牌示例
    print("\n")
    daily = daily_tarot()
    print(format_tarot(daily, "text"))

"""
卦象解读模块
------------
实现符合传统易学的专业解读，包括：
- 卦辞解读（彖传思想）
- 大象解读
- 爻辞解读（重点分析变爻）
- 变爻综合分析
- 互卦解读
- 体用生克分析
- 综合解读与建议
"""

from .models import (
    DivinationResult, HexagramReading, Hexagram,
    YinYang, Wuxing
)
from .trigrams import generate_wuxing_relation
from .hexagram_data import YOUNG_JIU_TEXT, YOUNG_JIU_CN, YOUNG_LIU_TEXT, YOUNG_LIU_CN


class HexagramInterpreter:
    """卦象解读器

    根据起卦结果生成多层面的专业解读。
    """

    def __init__(self):
        self._readings_cache: dict = {}

    def interpret(self, result: DivinationResult) -> HexagramReading:
        """对起卦结果进行全面解读"""
        hexagram = result.original_hexagram

        # 1. 卦辞解读
        judgment_reading = self._interpret_judgment(hexagram)
        image_reading = self._interpret_image(hexagram)

        # 2. 爻辞解读
        line_readings = self._interpret_lines(result)

        # 3. 变爻分析
        changing_analysis = self._analyze_changing_lines(result)

        # 4. 互卦解读
        mutual_reading = self._interpret_mutual(result)

        # 5. 体用生克
        body_use_analysis = self._analyze_body_use(result)

        # 6. 综合解读
        comprehensive = self._synthesize(result, changing_analysis)

        # 7. 行事建议
        advice = self._generate_advice(result, comprehensive)

        return HexagramReading(
            result=result,
            judgment_reading=judgment_reading,
            image_reading=image_reading,
            line_readings=line_readings,
            changing_analysis=changing_analysis,
            mutual_reading=mutual_reading,
            body_use_analysis=body_use_analysis,
            comprehensive=comprehensive,
            advice=advice,
        )

    def _interpret_judgment(self, hexagram: Hexagram) -> str:
        """解读卦辞"""
        return (
            f"【卦辞】{hexagram.judgment}\n"
            f"卦辞释义：{hexagram.judgment_cn}\n"
            f"此卦名曰{hexagram.name}（{hexagram.name_cn}），"
            f"上卦{hexagram.upper_trigram.name}（{hexagram.upper_trigram.symbol}）"
            f"象征{hexagram.upper_trigram.nature}，"
            f"下卦{hexagram.lower_trigram.name}（{hexagram.lower_trigram.symbol}）"
            f"象征{hexagram.lower_trigram.nature}。"
            f"卦德为{hexagram.attribute}。"
        )

    def _interpret_image(self, hexagram: Hexagram) -> str:
        """解读大象传"""
        return (
            f"【大象】{hexagram.image}\n"
            f"释义：{hexagram.image_cn}\n"
            f"此象启示：观此卦象，当体悟天地之道，以指导人生行为。"
        )

    def _interpret_lines(self, result: DivinationResult) -> list:
        """解读各爻，重点关注变爻"""
        hexagram = result.original_hexagram
        changing_positions = {cl.position for cl in result.changing_lines}
        readings = []

        for line in hexagram.lines:
            is_changing = line.position in changing_positions
            reading = {
                "position": line.position,
                "position_name": self._position_name(line.position),
                "nature": "⚊ 阳爻" if line.nature == YinYang.YANG else "⚋ 阴爻",
                "is_central": "中位" if line.is_central else "",
                "is_changing": "★变爻" if is_changing else "",
                "original_text": line.text,
                "explanation": line.text_cn,
            }
            if is_changing:
                # 找到对应的变爻
                for cl in result.changing_lines:
                    if cl.position == line.position:
                        new_nature = "阳" if cl.changed == YinYang.YANG else "阴"
                        reading["change_info"] = f"此爻由{'阳' if cl.original == YinYang.YANG else '阴'}变{new_nature}"
                        break
            readings.append(reading)

        # 乾卦用九 / 坤卦用六
        if hexagram.index == 1 and len(result.changing_lines) == 6:
            readings.append({
                "position": "用九",
                "nature": "全阳变阴",
                "original_text": YOUNG_JIU_TEXT,
                "explanation": YOUNG_JIU_CN,
            })
        elif hexagram.index == 2 and len(result.changing_lines) == 6:
            readings.append({
                "position": "用六",
                "nature": "全阴变阳",
                "original_text": YOUNG_LIU_TEXT,
                "explanation": YOUNG_LIU_CN,
            })

        return readings

    def _analyze_changing_lines(self, result: DivinationResult) -> str:
        """分析变爻"""
        if not result.changing_lines:
            return (
                "本卦为静卦，无变动爻。\n"
                "这表示当前情势稳定，应当以本卦卦辞为主进行判断。"
                "宜静不宜动，顺势而为，不必强行改变现状。"
            )

        lines_info = []
        for cl in result.changing_lines:
            position_name = self._position_name(cl.position)
            change_desc = (
                f"阳爻变阴爻" if cl.original == YinYang.YANG
                else f"阴爻变阳爻"
            )
            lines_info.append(
                f"第{position_name}：{cl.original_text}\n"
                f"  → 变化：{change_desc}\n"
                f"  → 含义：{cl.original_text_cn}"
            )

        analysis = "本卦有以下爻动变：\n\n" + "\n\n".join(lines_info)

        if result.changed_hexagram:
            analysis += (
                f"\n\n变卦（之卦）为：{result.changed_hexagram.symbol} "
                f"{result.changed_hexagram.name_cn}（第{result.changed_hexagram.index}卦）\n"
                f"变卦卦辞：{result.changed_hexagram.judgment}\n"
                f"释义：{result.changed_hexagram.judgment_cn}\n\n"
                f"这表示事物发展的方向，从本卦所示之现状，"
                f"经由变爻所示之机转，趋向变卦所示之结果。"
            )

        # 一爻变的特殊情况
        if len(result.changing_lines) == 1:
            analysis += "\n朱子断法：一爻变，以本卦变爻之辞为主进行判断。"

        return analysis

    def _interpret_mutual(self, result: DivinationResult) -> str:
        """解读互卦"""
        if result.mutual_hexagram is None:
            return "未能生成互卦。"

        mh = result.mutual_hexagram
        return (
            f"互卦：{mh.symbol} {mh.name_cn}（第{mh.index}卦）\n"
            f"互卦由本卦的二三四爻为下卦、三四五爻为上卦而来，"
            f"代表事物发展过程中的内在变化因素。\n"
            f"互卦卦辞：{mh.judgment}\n"
            f"释义：{mh.judgment_cn}\n"
            f"互卦五行：{mh.element}，方位：{mh.direction}"
        )

    def _analyze_body_use(self, result: DivinationResult) -> str:
        """体用生克分析

        体卦 = 无动爻之卦（或下卦），代表问卦者自身
        用卦 = 有动爻之卦（或上卦），代表所问之事

        体用生克关系是梅花易数的重要理论：
        - 体生用：消耗自身，有损耗
        - 用生体：受益，吉祥
        - 体用比和：和谐，顺利
        - 体克用：可成但费力
        - 用克体：有阻碍，不吉
        """
        hexagram = result.original_hexagram
        lower = hexagram.lower_trigram
        upper = hexagram.upper_trigram

        # 确定体卦和用卦
        changing_positions = {cl.position for cl in result.changing_lines}

        if not changing_positions:
            # 静卦：下卦为体，上卦为用
            body_trigram = lower
            use_trigram = upper
            body_name = "下卦（无动爻）"
            use_name = "上卦（无动爻）"
        else:
            # 判断动爻在哪个卦中
            lower_changing = any(p <= 3 for p in changing_positions)
            upper_changing = any(p >= 4 for p in changing_positions)

            if lower_changing and not upper_changing:
                body_trigram = upper  # 用卦不动为体
                use_trigram = lower
                body_name = "上卦（静）"
                use_name = "下卦（动）"
            elif upper_changing and not lower_changing:
                body_trigram = lower
                use_trigram = upper
                body_name = "下卦（静）"
                use_name = "上卦（动）"
            else:
                # 上下皆有动爻，以有动爻数多者为用
                lower_count = sum(1 for p in changing_positions if p <= 3)
                upper_count = sum(1 for p in changing_positions if p >= 4)
                if upper_count >= lower_count:
                    body_trigram = lower
                    use_trigram = upper
                    body_name = "下卦"
                    use_name = "上卦"
                else:
                    body_trigram = upper
                    use_trigram = lower
                    body_name = "上卦"
                    use_name = "下卦"

        # 分析五行生克关系
        relation = generate_wuxing_relation(body_trigram, use_trigram)

        body_e = body_trigram.element.value
        use_e = use_trigram.element.value

        # 根据生克关系给出解读
        relation_interpretation = {
            "比和": f"体卦{body_trigram.name}({body_e})与用卦{use_trigram.name}({use_e})五行相同，为比和之象。"
                    f"表示主客和谐，事情能够顺利进行，吉祥如意。",
            "生": f"体卦{body_trigram.name}({body_e})生用卦{use_trigram.name}({use_e})，为体生用之象。"
                  f"表示自身精力有所消耗，宜以柔顺之心应事。虽有付出，若能守正则无咎。",
            "被生": f"用卦{use_trigram.name}({use_e})生体卦{body_trigram.name}({body_e})，为用生体之象。"
                    f"表示外力来助，有贵人扶持，事情可以顺利成功。大吉之象。",
            "克": f"体卦{body_trigram.name}({body_e})克用卦{use_trigram.name}({use_e})，为体克用之象。"
                   f"表示虽然事情可成，但需付出较大的努力和心力。适合主动出击，但需谨慎行事。",
            "被克": f"用卦{use_trigram.name}({use_e})克体卦{body_trigram.name}({body_e})，为用克体之象。"
                    f"表示外在环境对自身有制约，凡事不宜勉强，宜等待时机，以柔克刚。",
        }

        return (
            f"【体用分析】\n"
            f"体卦：{body_trigram.name}（{body_trigram.symbol}）— {body_name} — "
            f"五行属{body_e}，象征{body_trigram.nature}\n"
            f"用卦：{use_trigram.name}（{use_trigram.symbol}）— {use_name} — "
            f"五行属{use_e}，象征{use_trigram.nature}\n"
            f"体用关系：{relation}\n"
            f"{relation_interpretation.get(relation, '')}"
        )

    def _synthesize(self, result: DivinationResult,
                    changing_analysis: str) -> str:
        """综合解读"""
        hexagram = result.original_hexagram

        # 判断卦象整体吉凶倾向
        judgment = hexagram.judgment
        has_ji = "吉" in judgment
        has_heng = "亨" in judgment

        if has_ji and has_heng:
            tendency = "大吉亨通"
        elif has_heng:
            tendency = "亨通可行"
        elif has_ji:
            tendency = "吉祥有利"
        else:
            tendency = "需审慎对待"

        parts = [
            f"【{hexagram.symbol} {hexagram.name_cn} 综合解读】",
            f"",
            f"整体趋势：{tendency}",
            f"",
            f"本卦{hexagram.name}之义，{hexagram.judgment_cn}",
            f"",
            f"上卦{hexagram.upper_trigram.name}（{hexagram.upper_trigram.symbol}）"
            f"象征{hexagram.upper_trigram.nature}，"
            f"方位{hexagram.upper_trigram.direction}，"
            f"五行属{hexagram.upper_trigram.element.value}。",
            f"下卦{hexagram.lower_trigram.name}（{hexagram.lower_trigram.symbol}）"
            f"象征{hexagram.lower_trigram.nature}，"
            f"方位{hexagram.lower_trigram.direction}，"
            f"五行属{hexagram.lower_trigram.element.value}。",
        ]

        if result.changed_hexagram:
            parts.append(
                f"\n变卦为{result.changed_hexagram.symbol} "
                f"{result.changed_hexagram.name_cn}，"
                f"事态将向{result.changed_hexagram.attribute}方向发展。"
            )

        if result.mutual_hexagram:
            parts.append(
                f"互卦{result.mutual_hexagram.symbol} "
                f"{result.mutual_hexagram.name_cn}揭示过程之中的内在因素。"
            )

        return "\n".join(parts)

    def _generate_advice(self, result: DivinationResult,
                         comprehensive: str) -> str:
        """生成行事建议"""
        hexagram = result.original_hexagram

        advice_lines = [f"【行事建议】基于{hexagram.name_cn}之卦德，建议如下：\n"]

        # 根据卦象属性给出建议
        attribute_advice = {
            "创造、刚健、主动、天道、父亲、领导":
                "宜主动进取，发挥领导才能，但需防刚愎自用，以中正之道行事。",
            "柔顺、包容、承载、大地、母亲、臣服":
                "宜以柔克刚，厚德载物。包容万象，以柔顺之态面对万事。",
            "初生、艰难、创始、萌芽":
                "创始阶段宜稳扎稳打，不宜急于求成。打好根基，方有长远发展。",
            "蒙昧、启蒙、教育、幼稚":
                "此乃学习成长之时，宜虚心求教，接纳新知。教育他人需有耐心。",
            "等待、需求、时机、忍耐":
                "目前时机尚未成熟，宜耐心等待，养精蓄锐。时机一到自然水到渠成。",
            "争讼、矛盾、冲突、诉讼":
                "避免过度争讼，适时妥协。大事化小，小事化了为上策。",
        }

        for key, advice_text in attribute_advice.items():
            if key.startswith(hexagram.attribute.split("、")[0]) or \
               key.split("、")[0] in hexagram.attribute:
                advice_lines.append(advice_text)
                break
        else:
            advice_lines.append(
                f"纵观{hexagram.name}卦之德，当以{hexagram.attribute}为行事准则。"
                f"顺应天道，守持中正，则无咎。"
            )

        # 如果有变爻，给出变爻相关建议
        if result.changing_lines:
            advice_lines.append(
                "\n有动爻变化，表示事有转机。请特别关注变爻所揭示的变化方向，"
                "顺势而为，因时制宜。"
            )
        else:
            advice_lines.append(
                "\n本卦为静卦，宜保持现状，稳步前行，不宜轻举妄动。"
            )

        return "\n".join(advice_lines)

    @staticmethod
    def _position_name(position) -> str:
        """获取爻位名称"""
        if isinstance(position, str):  # "用九"或"用六"
            return position
        names = {1: "初爻", 2: "二爻", 3: "三爻",
                 4: "四爻", 5: "五爻", 6: "上爻"}
        return names.get(position, f"第{position}爻")

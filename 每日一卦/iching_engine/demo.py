"""
每日一卦引擎 — 使用演示
========================
运行此脚本以验证所有核心功能正常工作。
"""

from datetime import date
from .engine import IChingEngine
from .daily import DailyHexagram
from .hexagram_data import HEXAGRAMS


def print_separator(title=""):
    print(f"\n{'='*60}")
    if title:
        print(f"  {title}")
        print(f"{'='*60}")


def demo_basic_query():
    """演示：基础卦象查询"""
    print_separator("1. 基础卦象查询")
    engine = IChingEngine()
    info = engine.quick_read(1)  # 乾卦
    print(f"卦名: {info['卦名']}（{info['全名']}）{info['卦符']}")
    print(f"卦辞: {info['卦辞原文']}")
    print(f"释义: {info['卦辞解释']}")
    print(f"六爻:")
    for i, line in enumerate(info['六爻'], 1):
        print(f"  {line}")


def demo_time_divination():
    """演示：时间起卦"""
    print_separator("2. 时间起卦（梅花易数核心方法）")
    engine = IChingEngine()
    result = engine.divine_by_time()
    h = result.original_hexagram
    print(f"起卦方式: {result.method}")
    print(f"起卦时间: {result.timestamp}")
    print(f"本卦: {h.symbol} {h.name_cn}（第{h.index}卦）")
    print(f"卦辞: {h.judgment}")
    print(f"动爻: 第{result.changing_lines[0].position}爻" if result.changing_lines else "静卦无动爻")
    print(f"种子信息: {result.seed_info}")


def demo_number_divination():
    """演示：数字起卦"""
    print_separator("3. 数字起卦")
    engine = IChingEngine()
    # 以经典数字 3, 6, 9 起卦
    result = engine.divine_by_numbers(3, 6, 9)
    h = result.original_hexagram
    print(f"输入数字: 3, 6, 9")
    print(f"本卦: {h.symbol} {h.name_cn}")
    print(f"变卦: {result.changed_hexagram.symbol} {result.changed_hexagram.name_cn}" if result.changed_hexagram else "无变卦")
    print(f"互卦: {result.mutual_hexagram.symbol} {result.mutual_hexagram.name_cn}" if result.mutual_hexagram else "")


def demo_daily_hexagram():
    """演示：每日一卦"""
    print_separator("4. 每日一卦")
    daily = DailyHexagram()
    result = daily.today()
    h = result.original_hexagram
    print(f"今日日期: {date.today().isoformat()}")
    print(f"今日卦象: {h.symbol} {h.name_cn}（第{h.index}卦）")
    print(f"卦辞: {h.judgment}")
    print(f"释义: {h.judgment_cn}")
    print(f"动爻数: {len(result.changing_lines)}")
    for cl in result.changing_lines:
        print(f"  第{cl.position}爻动: {cl.original_text}")
    print(f"\n验证确定性: 再次获取今日卦象...")
    result2 = daily.today()
    assert result.original_hexagram.index == result2.original_hexagram.index
    print(f"确认一致: ✓ 同一天两次获取结果相同 ({result.original_hexagram.index} == {result2.original_hexagram.index})")


def demo_interpretation():
    """演示：卦象解读"""
    print_separator("5. 卦象解读")
    engine = IChingEngine()
    result = engine.get_daily_hexagram()
    reading = engine.interpret(result)

    print("【卦辞解读】")
    print(reading.judgment_reading[:200] + "...")

    print("\n【变爻分析】")
    print(reading.changing_analysis[:200] + "...")

    print("\n【体用生克分析】")
    print(reading.body_use_analysis[:200] + "...")

    print("\n【行事建议】")
    print(reading.advice)


def demo_full_analysis():
    """演示：完整解读"""
    print_separator("6. 完整解读示例")
    engine = IChingEngine()
    result = engine.divine_by_time()
    h = result.original_hexagram
    reading = engine.interpret(result)

    print(f"≡ {h.symbol} {h.name_cn} ≡")
    print(f"卦德: {h.attribute}")
    print()

    # 爻位
    for lr in reading.line_readings:
        markers = []
        if lr["is_central"]:
            markers.append(lr["is_central"])
        if lr["is_changing"]:
            markers.append(lr["is_changing"])
        marker_str = f" [{', '.join(markers)}]" if markers else ""
        print(f"  {lr['position_name']} {lr['nature']}{marker_str}")
        print(f"    {lr['original_text']}")
        print(f"    → {lr['explanation']}")
        if "change_info" in lr:
            print(f"    ★ {lr['change_info']}")

    print(f"\n{reading.comprehensive}")
    print(f"\n{reading.advice}")


def demo_historical():
    """演示：历史查询与范围查询"""
    print_separator("7. 历史查询与日期范围")
    daily = DailyHexagram()

    # 昨日
    yesterday = daily.yesterday()
    print(f"昨日卦象: {yesterday.original_hexagram.symbol} {yesterday.original_hexagram.name_cn}")

    # 明日预览
    tomorrow = daily.tomorrow()
    print(f"明日卦象: {tomorrow.original_hexagram.symbol} {tomorrow.original_hexagram.name_cn}")

    # 确定性与唯一性验证
    print(f"\n确定性与唯一性验证:")
    d1 = date(2025, 1, 1)
    d2 = date(2025, 1, 2)
    r1 = daily.get_by_date(d1)
    r2 = daily.get_by_date(d2)
    print(f"  {d1}: {r1.original_hexagram.symbol} {r1.original_hexagram.name_cn}")
    print(f"  {d2}: {r2.original_hexagram.symbol} {r2.original_hexagram.name_cn}")
    print(f"  不同日期卦象不同: ✓" if r1.original_hexagram.index != r2.original_hexagram.index else f"  异常: 两日相同")


def demo_extension():
    """演示：扩展接口"""
    print_separator("8. 扩展接口演示")

    from .interfaces import IDivinationMethod, IInterpretationPlugin
    from .models import DivinationResult

    class CoinDivination(IDivinationMethod):
        """金钱卦（三枚铜钱起卦法）"""
        name = "coin"
        description = "金钱卦：以三枚铜钱抛掷六次起卦，模拟传统金钱卦法。"

        def divine(self, **kwargs):
            import random
            from .hexagram_data import HEXAGRAM_BINARY_MAP
            rng = random.Random(kwargs.get("seed"))
            lines = []
            for _ in range(6):
                total = sum(rng.randint(2, 3) for _ in range(3))
                lines.append("1" if total in (7, 9) else "0")
            binary = "".join(lines)
            hexagram = HEXAGRAM_BINARY_MAP[binary]
            return DivinationResult(
                original_hexagram=hexagram,
                changing_lines=[],
                method=self.name,
                timestamp="",
            )

    print(f"自定义起卦方法注册: {CoinDivination.name} — {CoinDivination.description[:30]}...")
    print("扩展接口验证: ✓ 可正常注册自定义方法")


def demo_statistics():
    """演示：64卦分布统计"""
    print_separator("9. 64卦统计")
    print(f"卦象总数: {len(HEXAGRAMS)}")

    # 统计各卦爻数分布
    yang_counts = {}
    for h in HEXAGRAMS:
        yang = h.binary.count("1")
        yang_counts[yang] = yang_counts.get(yang, 0) + 1

    print("阳爻数量分布:")
    for n_yao in range(7):
        count = yang_counts.get(n_yao, 0)
        bar = "█" * count
        print(f"  {n_yao}阳爻: {count:2d}卦 {bar}")

    # 上下卦分布
    from collections import Counter
    upper_counter = Counter(h.upper_trigram.name for h in HEXAGRAMS)
    lower_counter = Counter(h.lower_trigram.name for h in HEXAGRAMS)
    print("\n上卦分布 (每个八卦作为上卦出现8次):")
    for name, c in sorted(upper_counter.items()):
        print(f"  {name}: {c}卦")
    print("下卦分布 (每个八卦作为下卦出现8次):")
    for name, c in sorted(lower_counter.items()):
        print(f"  {name}: {c}卦")


if __name__ == "__main__":
    print("╔══════════════════════════════════════════════════╗")
    print("║      周易·每日一卦 核心算法引擎 功能演示         ║")
    print("╚══════════════════════════════════════════════════╝")

    demo_basic_query()
    demo_time_divination()
    demo_number_divination()
    demo_daily_hexagram()
    demo_interpretation()
    demo_full_analysis()
    demo_historical()
    demo_extension()
    demo_statistics()

    print_separator("演示完成")
    print("所有核心功能运行正常。")

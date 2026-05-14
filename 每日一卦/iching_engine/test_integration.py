"""
集成层单元测试
=============
测试 Python iching_engine 与 TypeScript iching-framework 的集成适配层。

运行方式:
    python -m pytest test_integration.py -v
    或
    python test_integration.py
"""

import json
import sys
import os
import hashlib
from datetime import date, datetime

sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from iching_engine.integration import (
    to_json, to_dict,
    result_to_json, reading_to_json,
    hexagram_to_json, trigram_to_json,
    divine_date_export, divine_date_batch,
    divine_time_export, divine_numbers_export,
    verify_date_equivalence, verify_date_batch,
    export_line_data, export_all_hexagrams,
    check_data_integrity,
    IChingEncoder,
)
from iching_engine.engine import IChingEngine
from iching_engine.daily import DailyHexagram
from iching_engine.models import (
    DivinationResult, HexagramReading,
    Hexagram, Trigram, YinYang, Wuxing,
)
from iching_engine.divination import (
    DateBasedDivination, TimeBasedDivination, NumberBasedDivination
)
from iching_engine.hexagram_data import HEXAGRAM_MAP, HEXAGRAMS


# ============================================================
# 测试 1: JSON 序列化 / 反序列化
# ============================================================

class TestJsonSerialization:
    """测试 JSON 序列化的完整性和兼容性"""

    def test_trigram_to_json(self):
        """八卦 → JSON 序列化"""
        from iching_engine.trigrams import TRIGRAMS
        qian = TRIGRAMS["乾"]
        json_str = to_json(qian)
        data = json.loads(json_str)

        assert data["name"] == "乾"
        assert data["symbol"] == "☰"
        assert data["binary"] == "111"
        assert data["upper"] == 1
        assert data["middle"] == 1
        assert data["lower"] == 1
        assert data["element"] == "金"
        assert "body_part" in data  # Python 特有字段

    def test_hexagram_to_json(self):
        """六十四卦 → JSON 序列化"""
        qian = HEXAGRAM_MAP[1]
        json_str = to_json(qian)
        data = json.loads(json_str)

        assert data["index"] == 1
        assert data["name"] == "乾"
        assert data["name_cn"] == "乾为天"
        assert data["binary"] == "111111"
        assert len(data["lines"]) == 6
        assert data["lines"][0]["position"] == 1
        assert data["lines"][0]["text"].startswith("初九")

    def test_divination_result_to_json(self):
        """起卦结果 → JSON 序列化"""
        engine = IChingEngine()
        result = engine.divine_by_time(datetime(2026, 5, 8, 12))
        json_str = to_json(result)
        data = json.loads(json_str)

        assert "original_hexagram" in data
        assert "changing_lines" in data
        assert "method" in data
        assert "seed_info" in data
        assert len(data["changing_lines"]) <= 1

    def test_reading_to_json(self):
        """卦象解读 → JSON 序列化"""
        engine = IChingEngine()
        result = engine.get_daily_hexagram()
        reading = engine.interpret(result)
        json_str = to_json(reading)
        data = json.loads(json_str)

        assert "result" in data
        assert "judgment_reading" in data
        assert "image_reading" in data
        assert "line_readings" in data
        assert "changing_analysis" in data
        assert "body_use_analysis" in data
        assert "comprehensive" in data
        assert "advice" in data

    def test_all_64_hexagrams_serializable(self):
        """全部 64 卦可正常序列化"""
        for h in HEXAGRAMS:
            json_str = to_json(h)
            data = json.loads(json_str)
            assert data["index"] == h.index
            assert data["name"] == h.name

    def test_yin_yang_enum_serialization(self):
        """枚举值正确序列化（YinYang 应为数值）"""
        assert json.dumps(YinYang.YANG, cls=IChingEncoder) == "1"
        assert json.dumps(YinYang.YIN, cls=IChingEncoder) == "0"


# ============================================================
# 测试 2: 日期确定性起卦
# ============================================================

class TestDateDeterminism:
    """测试日期起卦的确定性和与 TS 框架的等价性"""

    def test_same_date_same_result(self):
        """同一日期多次起卦结果一致（确定性）"""
        d = date(2026, 5, 8)
        r1 = DateBasedDivination.divine(d)
        r2 = DateBasedDivination.divine(d)

        assert r1.original_hexagram.index == r2.original_hexagram.index
        assert len(r1.changing_lines) == len(r2.changing_lines)

    def test_different_dates_different_results(self):
        """不同日期产生不同卦象（雪崩效应）"""
        d1 = date(2026, 5, 8)
        d2 = date(2026, 5, 9)
        r1 = DateBasedDivination.divine(d1)
        r2 = DateBasedDivination.divine(d2)

        # 相邻日期很可能不同（但不是100%保证，用小概率容错）
        assert r1.original_hexagram.index != r2.original_hexagram.index or \
               r1.changing_lines != r2.changing_lines

    def test_sha256_determinism(self):
        """SHA-256 哈希确定性"""
        date_str = "2026-05-08"
        h1 = hashlib.sha256(date_str.encode()).hexdigest()
        h2 = hashlib.sha256(date_str.encode()).hexdigest()
        assert h1 == h2

    def test_hash_byte_extraction(self):
        """与 TS 框架相同的字节提取逻辑验证"""
        date_str = "2026-05-08"
        hash_bytes = hashlib.sha256(date_str.encode()).digest()

        # 卦序提取
        hexagram_index = (int.from_bytes(hash_bytes[:4], 'big') % 64) + 1
        assert 1 <= hexagram_index <= 64

        # 动爻提取
        moving_line = (hash_bytes[4] % 6) + 1
        assert 1 <= moving_line <= 6

        # 静卦判定
        is_static = (hash_bytes[5] % 8) == 0
        assert isinstance(is_static, bool)

    def test_divine_date_export_format(self):
        """日期起卦导出格式正确"""
        export = divine_date_export("2026-05-08")

        assert "date" in export
        assert export["date"] == "2026-05-08"
        assert "sha256_hash" in export
        assert len(export["sha256_hash"]) == 64  # SHA-256 十六进制
        assert "hexagram_index" in export
        assert 1 <= export["hexagram_index"] <= 64
        assert "changing_lines" in export
        assert isinstance(export["changing_lines"], list)
        assert "full_result" in export

    def test_divine_date_batch(self):
        """批量日期起卦"""
        dates = ["2026-05-08", "2026-05-09", "2026-05-10"]
        results = divine_date_batch(dates)
        assert len(results) == 3
        for i, r in enumerate(results):
            assert r["date"] == dates[i]

    def test_30_days_coverage(self):
        """30天覆盖多种卦象"""
        from datetime import timedelta
        seen = set()
        d = date(2026, 1, 1)
        for i in range(30):
            result = DateBasedDivination.divine(d)
            seen.add(result.original_hexagram.index)
            d += timedelta(days=1)
        # 30天至少覆盖 20 种以上卦象
        assert len(seen) >= 20


# ============================================================
# 测试 3: 时间起卦和数字起卦
# ============================================================

class TestDivinationMethods:
    """测试各种起卦方法的导出功能"""

    def test_time_divination_export(self):
        """时间起卦导出"""
        export = divine_time_export(2026, 5, 8, 12)
        assert "hexagram_index" in export
        assert 1 <= export["hexagram_index"] <= 64
        assert export["input"]["year"] == 2026
        assert export["input"]["hour"] == 12

    def test_time_divination_consistency(self):
        """时间起卦与 Python 引擎内直接调用一致"""
        engine = IChingEngine()
        dt = datetime(2026, 5, 8, 12)
        direct = engine.divine_by_time(dt)
        export = divine_time_export(2026, 5, 8, 12)
        assert direct.original_hexagram.index == export["hexagram_index"]

    def test_numbers_divination_export(self):
        """数字起卦导出"""
        export = divine_numbers_export(3, 8, 15)
        assert "hexagram_index" in export
        assert export["input"]["n1"] == 3
        assert export["input"]["n2"] == 8
        assert export["input"]["n3"] == 15

    def test_numbers_divination_single(self):
        """单数起卦"""
        export = divine_numbers_export(42)
        assert "hexagram_index" in export

    def test_numbers_divination_double(self):
        """双数起卦"""
        export = divine_numbers_export(3, 6)
        assert "hexagram_index" in export


# ============================================================
# 测试 4: 等价性验证
# ============================================================

class TestEquivalenceVerification:
    """测试跨语言等价性验证功能"""

    def test_verify_self_equivalence(self):
        """自等价验证：用 Python 结果验证自身"""
        export = divine_date_export("2026-05-08")
        result = verify_date_equivalence(
            "2026-05-08",
            export["hexagram_index"],
            export["changing_lines"],
        )
        assert result["equivalent"] is True
        assert "✅" in result["message"]

    def test_verify_known_mismatch(self):
        """验证已知的不匹配"""
        result = verify_date_equivalence(
            "2026-05-08",
            999,  # 故意错误
            [1, 2, 3],  # 故意错误
        )
        assert result["equivalent"] is False
        assert "❌" in result["message"]

    def test_verify_batch(self):
        """批量等价性验证"""
        case1 = {"date": "2026-05-08"}
        case2 = {"date": "2026-05-09"}
        export1 = divine_date_export(case1["date"])
        export2 = divine_date_export(case2["date"])

        cases = [
            {"date": case1["date"], "ts_index": export1["hexagram_index"],
             "ts_changing": export1["changing_lines"]},
            {"date": case2["date"], "ts_index": export2["hexagram_index"],
             "ts_changing": export2["changing_lines"]},
        ]
        results = verify_date_batch(cases)
        assert len(results) == 2
        assert all(r["equivalent"] for r in results)


# ============================================================
# 测试 5: 数据导出
# ============================================================

class TestDataExport:
    """测试爻辞和卦象数据导出"""

    def test_export_line_data(self):
        """爻辞数据导出"""
        line_data = export_line_data()
        assert len(line_data) == 64
        for idx_str, lines in line_data.items():
            assert len(lines) == 6
            for line in lines:
                assert "position" in line
                assert "text" in line
                assert "text_cn" in line

    def test_export_all_hexagrams(self):
        """完整卦象数据导出"""
        data = export_all_hexagrams()
        assert "hexagrams" in data
        assert len(data["hexagrams"]) == 64

    def test_line_data_has_no_empty_texts(self):
        """爻辞数据无空文本"""
        line_data = export_line_data()
        for idx_str, lines in line_data.items():
            for line in lines:
                assert line["text"], f"卦#{idx_str} 爻#{line['position']} text为空"
                assert line["text_cn"], f"卦#{idx_str} 爻#{line['position']} text_cn为空"


# ============================================================
# 测试 6: 数据完整性
# ============================================================

class TestDataIntegrity:
    """测试数据完整性检查"""

    def test_check_data_integrity(self):
        """数据完整性检查无错误"""
        result = check_data_integrity()
        assert result["status"] == "ok", f"Issues found: {result['issues']}"
        assert result["hexagram_count"] == 64
        assert result["trigram_count"] == 8

    def test_all_hexagrams_have_lines(self):
        """所有 64 卦都有完整六爻"""
        for idx, h in HEXAGRAM_MAP.items():
            assert len(h.lines) == 6, f"卦#{idx} 缺少爻"
            for l in h.lines:
                assert l.text, f"卦#{idx} 爻#{l.position} 缺爻辞"

    def test_binary_maps_match(self):
        """二进制映射与卦序映射一致"""
        from iching_engine.hexagram_data import HEXAGRAM_BINARY_MAP
        for idx, h in HEXAGRAM_MAP.items():
            found = HEXAGRAM_BINARY_MAP.get(h.binary)
            assert found is not None, f"卦#{idx} binary={h.binary} 缺少映射"
            assert found.index == idx


# ============================================================
# 测试 7: 每日一卦集成
# ============================================================

class TestDailyIntegration:
    """测试每日一卦模块与集成层的协作"""

    def test_daily_cache_mechanism(self):
        """每日一卦缓存机制"""
        daily = DailyHexagram()
        assert daily.cache_size == 0
        result = daily.today()
        assert daily.cache_size >= 1
        result2 = daily.today()
        assert result.original_hexagram.index == result2.original_hexagram.index

    def test_daily_reading_json(self):
        """每日卦象解读可序列化"""
        daily = DailyHexagram()
        reading = daily.today_reading()
        json_str = to_json(reading)
        data = json.loads(json_str)
        assert "advice" in data

    def test_daily_last_week(self):
        """最近7天卦象"""
        daily = DailyHexagram()
        week = daily.last_week()
        assert len(week) == 7

    def test_engine_integration(self):
        """引擎集成：get_daily_hexagram 与 export 一致"""
        engine = IChingEngine()
        today = date.today()
        engine_result = engine.get_daily_hexagram(today)
        export = divine_date_export(today.isoformat())

        assert engine_result.original_hexagram.index == export["hexagram_index"]

    def test_64_coverage_over_year(self):
        """一年内覆盖全部 64 卦"""
        seen = set()
        d = date(2026, 1, 1)
        for _ in range(365):
            result = DateBasedDivination.divine(d)
            seen.add(result.original_hexagram.index)
            d = date.fromordinal(d.toordinal() + 1)
        assert len(seen) == 64, f"一年仅覆盖 {len(seen)} 卦"


# ============================================================
# 运行入口
# ============================================================

if __name__ == "__main__":
    import traceback

    test_classes = [
        TestJsonSerialization,
        TestDateDeterminism,
        TestDivinationMethods,
        TestEquivalenceVerification,
        TestDataExport,
        TestDataIntegrity,
        TestDailyIntegration,
    ]

    total = 0
    passed = 0
    failed = 0

    for test_cls in test_classes:
        instance = test_cls()
        print(f"\n{'='*60}")
        print(f"  {test_cls.__name__}")
        print(f"{'='*60}")
        for name in dir(instance):
            if name.startswith("test_"):
                total += 1
                method = getattr(instance, name)
                try:
                    method()
                    print(f"  ✅ {name}")
                    passed += 1
                except Exception as e:
                    print(f"  ❌ {name}: {e}")
                    traceback.print_exc()
                    failed += 1

    print(f"\n{'='*60}")
    print(f"  结果: {passed}/{total} 通过, {failed} 失败")
    print(f"{'='*60}")

    if failed > 0:
        sys.exit(1)

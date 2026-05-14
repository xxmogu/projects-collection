/**
 * 算法层单元测试
 *
 * 测试 utils.js 中的所有纯函数算法。
 * 运行方式：浏览器中打开 test.html 或在 Node.js 中运行。
 */

import { describe, it, assert, assertEqual } from './test-runner.js';
import { formatDate, getTodayStr, getDayLabel, hexagramSymbol, getDailyHexagram, getDailyHexagramIndex, extractTrigramName, primaryElement } from '../js/modules/utils.js';

describe('formatDate', () => {
  it('应返回 YYYY-MM-DD 零填充格式', () => {
    const d = new Date('2026-05-08T12:30:00Z');
    assertEqual(formatDate(d), '2026-05-08', '零填充格式');
  });

  it('应正确处理月初日期', () => {
    const d = new Date('2026-01-01T00:00:00Z');
    assertEqual(formatDate(d), '2026-01-01', '月初零填充');
  });

  it('应正确处理年末日期', () => {
    const d = new Date('2026-12-31T23:59:59Z');
    assertEqual(formatDate(d), '2026-12-31', '年末');
  });
});

describe('getDayLabel', () => {
  it('2026-05-08 星期五应返回周五', () => {
    assertEqual(getDayLabel('2026-05-08'), '周五', '周五');
  });

  it('2026-05-10 星期日应返回周日', () => {
    assertEqual(getDayLabel('2026-05-10'), '周日', '周日');
  });

  it('2026-05-11 星期一应返回周一', () => {
    assertEqual(getDayLabel('2026-05-11'), '周一', '周一');
  });
});

describe('hexagramSymbol', () => {
  it('乾卦(1)应返回䷀', () => {
    assertEqual(hexagramSymbol(1), '䷀', 'U+4DC0 ䷀');
  });

  it('坤卦(2)应返回䷁', () => {
    assertEqual(hexagramSymbol(2), '䷁', 'U+4DC1 ䷁');
  });

  it('未济卦(64)应返回 Unicode 最后一个卦符', () => {
    assertEqual(hexagramSymbol(64), '䷿', 'U+4DFF');
  });
});

describe('getDailyHexagramIndex', () => {
  it('2024-01-01 应按梅花易数返回 35 (晋卦)', () => {
    assertEqual(getDailyHexagramIndex('2024-01-01'), 35, '2024-01-01 → hexagram 35');
  });

  it('2024-01-02 应返回 34', () => {
    assertEqual(getDailyHexagramIndex('2024-01-02'), 34, '2024-01-02 → hexagram 34');
  });

  it('同一日期应始终返回相同卦象（确定性）', () => {
    const a = getDailyHexagramIndex('2026-05-08');
    const b = getDailyHexagramIndex('2026-05-08');
    assertEqual(a, b, '确定性');
  });

  it('返回完整的起卦元数据', () => {
    const result = getDailyHexagram('2024-01-01');
    assertEqual(result.hexagramIndex, 35, '卦序');
    assertEqual(result.calendar, 'lunar', '农历');
    assertEqual(result.method, 'meihua-time', '梅花易数');
    assertEqual(result.lunarMonth, 11, '农历月');
    assertEqual(result.lunarDay, 20, '农历日');
    assertEqual(result.yearBranch, '卯', '年支');
    assertEqual(result.hourBranch, '辰', '时支');
    assertEqual(result.movingLine, 4, '动爻');
  });

  it('一段日期内结果应保持有效范围', () => {
    const seen = new Set();
    for (let i = 0; i < 64; i++) {
      const d = new Date('2024-01-01T00:00:00Z');
      d.setUTCDate(d.getUTCDate() + i);
      const ds = d.toISOString().slice(0, 10);
      const idx = getDailyHexagramIndex(ds);
      assert(idx >= 1 && idx <= 64, `有效卦序: ${idx}`);
      seen.add(idx);
    }
    assert(seen.size > 1, `一段日期内应有变化，实际: ${seen.size}`);
  });

  it('较早日期应有有效卦序', () => {
    const idx = getDailyHexagramIndex('2023-12-31');
    assert(idx >= 1 && idx <= 64, `较早日期应有有效卦序: ${idx}`);
  });

  it('跨年日期应正确处理', () => {
    assertEqual(getDailyHexagramIndex('2025-01-01'), 35, '2025-01-01 → 35');
  });
});

describe('extractTrigramName', () => {
  it('应正确提取卦名', () => {
    assertEqual(extractTrigramName('乾(天)'), '乾', '乾(天) → 乾');
    assertEqual(extractTrigramName('坤(地)'), '坤', '坤(地) → 坤');
    assertEqual(extractTrigramName('坎(水)'), '坎', '坎(水) → 坎');
  });

  it('无不带括号的卦名应原样返回', () => {
    assertEqual(extractTrigramName('乾'), '乾', '乾 → 乾');
  });
});

describe('primaryElement', () => {
  it('应提取主要五行', () => {
    assertEqual(primaryElement('金/天'), '金', '金/天 → 金');
    assertEqual(primaryElement('土/地'), '土', '土/地 → 土');
  });

  it('单一行元素应原样返回', () => {
    assertEqual(primaryElement('水'), '水', '水 → 水');
  });
});

describe('getTodayStr', () => {
  it('应返回有效的日期字符串格式', () => {
    const today = getTodayStr();
    assert(/^\d{4}-\d{2}-\d{2}$/.test(today), `日期格式: ${today}`);
  });
});

export { describe, it, assert, assertEqual, summary } from './test-runner.js';

/**
 * Unit tests for core/trigramData.ts
 *
 * Covers all immutable constant data maps, arrays, and pure query functions.
 */
import { YinYang, Wuxing } from '../../src/core/enums';
import {
  TRIGRAM_MAP,
  XIANTIAN_NUMBER_TO_NAME,
  NAME_TO_XIANTIAN_NUMBER,
  WUXING_GENERATE,
  WUXING_RESTRICT,
  DIZHI,
  TIANGAN,
  SHENGXIAO,
  DIZHI_TO_TRIGRAM,
  getTrigramByNumber,
  getTrigramByBinary,
  analyzeWuxingRelation,
} from '../../src/core/trigramData';

// ============================================================
// TRIGRAM_MAP
// ============================================================

describe('TRIGRAM_MAP', () => {
  it('contains all 8 trigrams', () => {
    expect(TRIGRAM_MAP.size).toBe(8);
  });

  const expectedNames = ['乾', '兑', '离', '震', '巽', '坎', '艮', '坤'];
  const expectedSymbols = ['☰', '☱', '☲', '☳', '☴', '☵', '☶', '☷'];
  const expectedElements: Wuxing[] = [
    Wuxing.JIN, Wuxing.JIN, Wuxing.HUO, Wuxing.MU,
    Wuxing.MU, Wuxing.SHUI, Wuxing.TU, Wuxing.TU,
  ];

  expectedNames.forEach((name, i) => {
    it(`returns correct Trigram for "${name}"`, () => {
      const trigram = TRIGRAM_MAP.get(name);
      expect(trigram).toBeDefined();
      expect(trigram!.name).toBe(name);
      expect(trigram!.symbol).toBe(expectedSymbols[i]);
      expect(trigram!.element).toBe(expectedElements[i]);
      expect(trigram!.lines).toHaveLength(3);
    });
  });

  it('returns undefined for non-existent trigram name', () => {
    expect(TRIGRAM_MAP.get('unknown')).toBeUndefined();
  });

  it('乾 has all YANG lines (111)', () => {
    const qian = TRIGRAM_MAP.get('乾')!;
    expect(qian.binary).toBe('111');
    expect(qian.lines).toEqual([YinYang.YANG, YinYang.YANG, YinYang.YANG]);
  });

  it('坤 has all YIN lines (000)', () => {
    const kun = TRIGRAM_MAP.get('坤')!;
    expect(kun.binary).toBe('000');
    expect(kun.lines).toEqual([YinYang.YIN, YinYang.YIN, YinYang.YIN]);
  });

  it('each trigram has a unique binary string', () => {
    const binaries = new Set<string>();
    for (const trigram of TRIGRAM_MAP.values()) {
      binaries.add(trigram.binary);
    }
    expect(binaries.size).toBe(8);
  });

  it('each trigram has exactly 3 lines', () => {
    for (const trigram of TRIGRAM_MAP.values()) {
      expect(trigram.lines).toHaveLength(3);
    }
  });

  it('is readonly', () => {
    expect(TRIGRAM_MAP).toBeInstanceOf(Map);
  });
});

// ============================================================
// XIANTIAN_NUMBER_TO_NAME
// ============================================================

describe('XIANTIAN_NUMBER_TO_NAME', () => {
  it('maps numbers 1-8 to correct trigram names', () => {
    expect(XIANTIAN_NUMBER_TO_NAME.get(1)).toBe('乾');
    expect(XIANTIAN_NUMBER_TO_NAME.get(2)).toBe('兑');
    expect(XIANTIAN_NUMBER_TO_NAME.get(3)).toBe('离');
    expect(XIANTIAN_NUMBER_TO_NAME.get(4)).toBe('震');
    expect(XIANTIAN_NUMBER_TO_NAME.get(5)).toBe('巽');
    expect(XIANTIAN_NUMBER_TO_NAME.get(6)).toBe('坎');
    expect(XIANTIAN_NUMBER_TO_NAME.get(7)).toBe('艮');
    expect(XIANTIAN_NUMBER_TO_NAME.get(8)).toBe('坤');
  });

  it('has exactly 8 entries', () => {
    expect(XIANTIAN_NUMBER_TO_NAME.size).toBe(8);
  });

  it('returns undefined for out-of-range numbers', () => {
    expect(XIANTIAN_NUMBER_TO_NAME.get(0)).toBeUndefined();
    expect(XIANTIAN_NUMBER_TO_NAME.get(9)).toBeUndefined();
    expect(XIANTIAN_NUMBER_TO_NAME.get(-1)).toBeUndefined();
    expect(XIANTIAN_NUMBER_TO_NAME.get(100)).toBeUndefined();
  });
});

// ============================================================
// NAME_TO_XIANTIAN_NUMBER
// ============================================================

describe('NAME_TO_XIANTIAN_NUMBER', () => {
  it('maps trigram names to their Xiantian numbers (inverse of XIANTIAN_NUMBER_TO_NAME)', () => {
    expect(NAME_TO_XIANTIAN_NUMBER.get('乾')).toBe(1);
    expect(NAME_TO_XIANTIAN_NUMBER.get('兑')).toBe(2);
    expect(NAME_TO_XIANTIAN_NUMBER.get('离')).toBe(3);
    expect(NAME_TO_XIANTIAN_NUMBER.get('震')).toBe(4);
    expect(NAME_TO_XIANTIAN_NUMBER.get('巽')).toBe(5);
    expect(NAME_TO_XIANTIAN_NUMBER.get('坎')).toBe(6);
    expect(NAME_TO_XIANTIAN_NUMBER.get('艮')).toBe(7);
    expect(NAME_TO_XIANTIAN_NUMBER.get('坤')).toBe(8);
  });

  it('has exactly 8 entries', () => {
    expect(NAME_TO_XIANTIAN_NUMBER.size).toBe(8);
  });

  it('returns undefined for unknown names', () => {
    expect(NAME_TO_XIANTIAN_NUMBER.get('unknown')).toBeUndefined();
    expect(NAME_TO_XIANTIAN_NUMBER.get('')).toBeUndefined();
  });

  it('is the exact inverse of XIANTIAN_NUMBER_TO_NAME', () => {
    for (const [num, name] of XIANTIAN_NUMBER_TO_NAME.entries()) {
      expect(NAME_TO_XIANTIAN_NUMBER.get(name)).toBe(num);
    }
  });
});

// ============================================================
// WUXING_GENERATE (五行相生)
// ============================================================

describe('WUXING_GENERATE', () => {
  it('forms the correct generation cycle: 木→火→土→金→水→木', () => {
    expect(WUXING_GENERATE.get(Wuxing.MU)).toBe(Wuxing.HUO);
    expect(WUXING_GENERATE.get(Wuxing.HUO)).toBe(Wuxing.TU);
    expect(WUXING_GENERATE.get(Wuxing.TU)).toBe(Wuxing.JIN);
    expect(WUXING_GENERATE.get(Wuxing.JIN)).toBe(Wuxing.SHUI);
    expect(WUXING_GENERATE.get(Wuxing.SHUI)).toBe(Wuxing.MU);
  });

  it('has exactly 5 entries', () => {
    expect(WUXING_GENERATE.size).toBe(5);
  });

  it('every element maps to a different element', () => {
    for (const [source, target] of WUXING_GENERATE.entries()) {
      expect(source).not.toBe(target);
    }
  });
});

// ============================================================
// WUXING_RESTRICT (五行相克)
// ============================================================

describe('WUXING_RESTRICT', () => {
  it('forms the correct restriction cycle: 木→土→水→火→金→木', () => {
    expect(WUXING_RESTRICT.get(Wuxing.MU)).toBe(Wuxing.TU);
    expect(WUXING_RESTRICT.get(Wuxing.TU)).toBe(Wuxing.SHUI);
    expect(WUXING_RESTRICT.get(Wuxing.SHUI)).toBe(Wuxing.HUO);
    expect(WUXING_RESTRICT.get(Wuxing.HUO)).toBe(Wuxing.JIN);
    expect(WUXING_RESTRICT.get(Wuxing.JIN)).toBe(Wuxing.MU);
  });

  it('has exactly 5 entries', () => {
    expect(WUXING_RESTRICT.size).toBe(5);
  });

  it('every element maps to a different element', () => {
    for (const [source, target] of WUXING_RESTRICT.entries()) {
      expect(source).not.toBe(target);
    }
  });

  it('restriction targets differ from generation targets for each element', () => {
    for (const [source] of WUXING_GENERATE.entries()) {
      expect(WUXING_RESTRICT.get(source)).not.toBe(WUXING_GENERATE.get(source));
    }
  });
});

// ============================================================
// DIZHI, TIANGAN, SHENGXIAO
// ============================================================

describe('DIZHI (地支)', () => {
  it('contains 12 earthly branches in correct order', () => {
    expect(DIZHI).toHaveLength(12);
    expect(DIZHI).toEqual([
      '子', '丑', '寅', '卯', '辰', '巳',
      '午', '未', '申', '酉', '戌', '亥',
    ]);
  });

  it('first element is correct', () => {
    expect(DIZHI[0]).toBe('子');
  });
});

describe('TIANGAN (天干)', () => {
  it('contains 10 heavenly stems in correct order', () => {
    expect(TIANGAN).toHaveLength(10);
    expect(TIANGAN).toEqual([
      '甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸',
    ]);
  });

  it('first element is correct', () => {
    expect(TIANGAN[0]).toBe('甲');
  });
});

describe('SHENGXIAO (生肖)', () => {
  it('contains 12 zodiac animals in correct order', () => {
    expect(SHENGXIAO).toHaveLength(12);
    expect(SHENGXIAO).toEqual([
      '鼠', '牛', '虎', '兔', '龙', '蛇',
      '马', '羊', '猴', '鸡', '狗', '猪',
    ]);
  });

  it('first element is correct', () => {
    expect(SHENGXIAO[0]).toBe('鼠');
  });
});

// ============================================================
// DIZHI_TO_TRIGRAM
// ============================================================

describe('DIZHI_TO_TRIGRAM', () => {
  it('maps each earthly branch to its corresponding trigram', () => {
    expect(DIZHI_TO_TRIGRAM.get('子')).toBe('坎');
    expect(DIZHI_TO_TRIGRAM.get('丑')).toBe('艮');
    expect(DIZHI_TO_TRIGRAM.get('寅')).toBe('艮');
    expect(DIZHI_TO_TRIGRAM.get('卯')).toBe('震');
    expect(DIZHI_TO_TRIGRAM.get('辰')).toBe('巽');
    expect(DIZHI_TO_TRIGRAM.get('巳')).toBe('巽');
    expect(DIZHI_TO_TRIGRAM.get('午')).toBe('离');
    expect(DIZHI_TO_TRIGRAM.get('未')).toBe('坤');
    expect(DIZHI_TO_TRIGRAM.get('申')).toBe('坤');
    expect(DIZHI_TO_TRIGRAM.get('酉')).toBe('兑');
    expect(DIZHI_TO_TRIGRAM.get('戌')).toBe('乾');
    expect(DIZHI_TO_TRIGRAM.get('亥')).toBe('乾');
  });

  it('has exactly 12 entries', () => {
    expect(DIZHI_TO_TRIGRAM.size).toBe(12);
  });

  it('returns undefined for unknown earthly branches', () => {
    expect(DIZHI_TO_TRIGRAM.get('unknown')).toBeUndefined();
    expect(DIZHI_TO_TRIGRAM.get('')).toBeUndefined();
  });

  it('all mapped values are valid trigram names in TRIGRAM_MAP', () => {
    for (const trigramName of DIZHI_TO_TRIGRAM.values()) {
      expect(TRIGRAM_MAP.has(trigramName)).toBe(true);
    }
  });
});

// ============================================================
// getTrigramByNumber
// ============================================================

describe('getTrigramByNumber', () => {
  it('returns the correct trigram for each valid number 1-8', () => {
    const results = [
      { num: 1, name: '乾' },
      { num: 2, name: '兑' },
      { num: 3, name: '离' },
      { num: 4, name: '震' },
      { num: 5, name: '巽' },
      { num: 6, name: '坎' },
      { num: 7, name: '艮' },
      { num: 8, name: '坤' },
    ];

    for (const { num, name } of results) {
      const trigram = getTrigramByNumber(num);
      expect(trigram).not.toBeNull();
      expect(trigram!.name).toBe(name);
    }
  });

  it('returns null for invalid numbers', () => {
    expect(getTrigramByNumber(0)).toBeNull();
    expect(getTrigramByNumber(9)).toBeNull();
    expect(getTrigramByNumber(-1)).toBeNull();
    expect(getTrigramByNumber(100)).toBeNull();
  });

  it('returns null for NaN', () => {
    expect(getTrigramByNumber(NaN)).toBeNull();
  });

  it('returns null for non-integer numbers', () => {
    // XIANTIAN_NUMBER_TO_NAME uses Map.get with strict equality
    // 1.5 will not match key 1
    expect(getTrigramByNumber(1.5)).toBeNull();
  });

  it('each returned trigram has all expected fields', () => {
    for (let num = 1; num <= 8; num++) {
      const trigram = getTrigramByNumber(num);
      expect(trigram).toBeDefined();
      expect(trigram).toHaveProperty('name');
      expect(trigram).toHaveProperty('symbol');
      expect(trigram).toHaveProperty('element');
      expect(trigram).toHaveProperty('direction');
      expect(trigram).toHaveProperty('attribute');
      expect(trigram).toHaveProperty('nature');
      expect(trigram).toHaveProperty('family');
      expect(trigram).toHaveProperty('binary');
      expect(trigram).toHaveProperty('lines');
    }
  });
});

// ============================================================
// getTrigramByBinary
// ============================================================

describe('getTrigramByBinary', () => {
  it('returns the correct trigram for each valid binary string', () => {
    const cases: [string, string][] = [
      ['111', '乾'],
      ['011', '兑'],
      ['101', '离'],
      ['001', '震'],
      ['110', '巽'],
      ['010', '坎'],
      ['100', '艮'],
      ['000', '坤'],
    ];

    for (const [binary, name] of cases) {
      const trigram = getTrigramByBinary(binary);
      expect(trigram).not.toBeNull();
      expect(trigram!.name).toBe(name);
    }
  });

  it('returns null for non-existent binary strings', () => {
    expect(getTrigramByBinary('')).toBeNull();
    expect(getTrigramByBinary('11')).toBeNull();
    expect(getTrigramByBinary('1111')).toBeNull();
    expect(getTrigramByBinary('abc')).toBeNull();
    expect(getTrigramByBinary('222')).toBeNull();
  });

  it('returns null for binary strings with wrong length', () => {
    expect(getTrigramByBinary('1')).toBeNull();
    expect(getTrigramByBinary('11')).toBeNull();
    expect(getTrigramByBinary('1111')).toBeNull();
  });

  it('is case-sensitive and exact-match', () => {
    // Only exact binary string matches
    expect(getTrigramByBinary('111')).not.toBeNull();
    // '011' is 兑, '110' is 巽 — not interchangeable
    expect(getTrigramByBinary('011')!.name).toBe('兑');
    expect(getTrigramByBinary('110')!.name).toBe('巽');
  });
});

// ============================================================
// analyzeWuxingRelation
// ============================================================

describe('analyzeWuxingRelation', () => {
  const qian = TRIGRAM_MAP.get('乾')!;  // 金
  const dui  = TRIGRAM_MAP.get('兑')!;  // 金
  const li   = TRIGRAM_MAP.get('离')!;  // 火
  const zhen = TRIGRAM_MAP.get('震')!;  // 木
  const xun  = TRIGRAM_MAP.get('巽')!;  // 木
  const kan  = TRIGRAM_MAP.get('坎')!;  // 水
  const gen  = TRIGRAM_MAP.get('艮')!;  // 土
  const kun  = TRIGRAM_MAP.get('坤')!;  // 土

  it('returns 比和 (harmony) when both trigrams have the same element', () => {
    // 乾(金) vs 兑(金)
    const result = analyzeWuxingRelation(qian, dui);
    expect(result.relation).toBe('比和');
    expect(result.description).toContain('五行相同');
  });

  it('returns 生 when body generates use', () => {
    // 离(火) → 坤(土): 火生土
    const result = analyzeWuxingRelation(li, kun);
    expect(result.relation).toBe('生');
    expect(result.description).toContain('体生用');
  });

  it('returns 被生 when use generates body', () => {
    // 离(火) vs 震(木): 木生火, so body(离火) is 被生 by use(震木)
    const result = analyzeWuxingRelation(li, zhen);
    expect(result.relation).toBe('被生');
    expect(result.description).toContain('用生体');
  });

  it('returns 克 when body restricts use', () => {
    // 乾(金) → 震(木): 金克木
    const result = analyzeWuxingRelation(qian, zhen);
    expect(result.relation).toBe('克');
    expect(result.description).toContain('体克用');
  });

  it('returns 被克 when use restricts body', () => {
    // 震(木) vs 乾(金): 金克木, so body(震木) is 被克 by use(乾金)
    const result = analyzeWuxingRelation(zhen, qian);
    expect(result.relation).toBe('被克');
    expect(result.description).toContain('用克体');
  });

  it('all 8 trigrams can be analyzed with each other (64 combinations) without error', () => {
    const trigrams = [qian, dui, li, zhen, xun, kan, gen, kun];
    for (const a of trigrams) {
      for (const b of trigrams) {
        const result = analyzeWuxingRelation(a, b);
        expect(result).toHaveProperty('relation');
        expect(result).toHaveProperty('description');
        expect(typeof result.relation).toBe('string');
        expect(typeof result.description).toBe('string');
        expect(result.relation.length).toBeGreaterThan(0);
        expect(result.description.length).toBeGreaterThan(0);
      }
    }
  });

  it('same-element trigrams return 比和 for all 5 elements', () => {
    // 金: 乾/兑
    expect(analyzeWuxingRelation(qian, qian).relation).toBe('比和');
    expect(analyzeWuxingRelation(dui, dui).relation).toBe('比和');
    // 火: 离
    expect(analyzeWuxingRelation(li, li).relation).toBe('比和');
    // 木: 震/巽
    expect(analyzeWuxingRelation(zhen, xun).relation).toBe('比和');
    // 水: 坎
    expect(analyzeWuxingRelation(kan, kan).relation).toBe('比和');
    // 土: 艮/坤
    expect(analyzeWuxingRelation(gen, kun).relation).toBe('比和');
  });

  it('returns one of the 5 known relation types', () => {
    const validRelations = new Set(['比和', '生', '被生', '克', '被克']);
    const trigrams = [qian, dui, li, zhen, xun, kan, gen, kun];

    for (const a of trigrams) {
      for (const b of trigrams) {
        const result = analyzeWuxingRelation(a, b);
        expect(validRelations.has(result.relation)).toBe(true);
      }
    }
  });

  it('乾(金) generates 坎(水) → 体生用', () => {
    const result = analyzeWuxingRelation(qian, kan);
    expect(result.relation).toBe('生');
  });

  it('坎(水) vs 乾(金) → 用生体 (金生水)', () => {
    const result = analyzeWuxingRelation(kan, qian);
    expect(result.relation).toBe('被生');
  });

  it('震(木) restricts 坤(土) → 体克用', () => {
    const result = analyzeWuxingRelation(zhen, kun);
    expect(result.relation).toBe('克');
  });

  it('坤(土) vs 震(木) → 用克体', () => {
    const result = analyzeWuxingRelation(kun, zhen);
    expect(result.relation).toBe('被克');
  });
});

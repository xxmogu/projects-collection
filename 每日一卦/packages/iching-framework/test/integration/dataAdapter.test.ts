/**
 * dataAdapter 单元测试
 *
 * 覆盖 Python JSON ↔ TypeScript 领域模型的双向转换：
 * - trigramFromJson / trigramToJson (round-trip)
 * - hexagramFromJson / hexagramToJson (round-trip)
 * - lineFromJson / changingLineFromJson
 * - divinationResultFromJson / divinationResultToJson
 * - hexagramReadingToJson
 * - resultHexagramEquals
 * - generateComparisonSummary
 *
 * 同时覆盖边缘情况：null 字段、未知枚举映射、空数据
 */

import {
  trigramFromJson,
  hexagramFromJson,
  lineFromJson,
  changingLineFromJson,
  divinationResultFromJson,
  trigramToJson,
  hexagramToJson,
  divinationResultToJson,
  hexagramReadingToJson,
  resultHexagramEquals,
  generateComparisonSummary,
} from '../../src/integration/dataAdapter';
import type {
  TrigramJson,
  HexagramJson,
  LineJson,
  ChangingLineJson,
  DivinationResultJson,
} from '../../src/integration/dataAdapter';
import { DivinationMethodType, Wuxing, YinYang } from '../../src/core/enums';

// ============================================================
// Test Data Fixtures
// ============================================================

const SAMPLE_TRIGRAM_JSON: TrigramJson = {
  name: '乾',
  symbol: '☰',
  element: '金',
  direction: '西北',
  attribute: '健',
  nature: '天',
  body_part: '',
  family: '父',
  upper: 1,  // YANG
  middle: 1, // YANG
  lower: 1,  // YANG
  binary: '111',
};

const SAMPLE_LINE_JSON: LineJson = {
  position: 1,
  nature: 1,
  text: '初九：潜龙勿用',
  text_cn: '龙潜藏于深渊，不宜施展。',
  is_central: false,
};

const SAMPLE_CHANGING_LINE_JSON: ChangingLineJson = {
  position: 1,
  original: 1,
  changed: 0,
  original_text: '初九：潜龙勿用',
  original_text_cn: '龙潜藏于深渊，不宜施展。',
  interpretation: '',
};

const SAMPLE_HEXAGRAM_JSON: HexagramJson = {
  index: 1,
  name: '乾',
  name_cn: '乾为天',
  pinyin: 'qián',
  upper_trigram: {
    name: '乾', symbol: '☰', element: '金', direction: '西北',
    attribute: '健', nature: '天', body_part: '', family: '父',
    upper: 1, middle: 1, lower: 1, binary: '111',
  },
  lower_trigram: {
    name: '乾', symbol: '☰', element: '金', direction: '西北',
    attribute: '健', nature: '天', body_part: '', family: '父',
    upper: 1, middle: 1, lower: 1, binary: '111',
  },
  binary: '111111',
  judgment: '元亨利贞',
  judgment_cn: '大亨通，利于坚守正道',
  image: '天行健',
  image_cn: '天道运行刚健有力',
  lines: [
    { position: 1, nature: 1, text: '初九：潜龙勿用', text_cn: '龙潜藏于深渊，不宜施展。', is_central: false },
    { position: 2, nature: 1, text: '九二：见龙在田', text_cn: '龙出现在田野上。', is_central: true },
    { position: 3, nature: 1, text: '九三：终日乾乾', text_cn: '君子终日勤奋不懈。', is_central: false },
    { position: 4, nature: 1, text: '九四：或跃在渊', text_cn: '龙或腾跃或潜渊。', is_central: false },
    { position: 5, nature: 1, text: '九五：飞龙在天', text_cn: '龙飞翔于天空。', is_central: true },
    { position: 6, nature: 1, text: '上九：亢龙有悔', text_cn: '龙飞过高而后悔。', is_central: false },
  ],
  attribute: '创造',
  element: '金',
  direction: '西北',
};

describe('dataAdapter', () => {
  // ==========================================================
  // trigramFromJson
  // ==========================================================
  describe('trigramFromJson', () => {
    it('converts TrigramJson to Trigram domain model', () => {
      const trigram = trigramFromJson(SAMPLE_TRIGRAM_JSON);

      expect(trigram.name).toBe('乾');
      expect(trigram.symbol).toBe('☰');
      expect(trigram.element).toBe(Wuxing.JIN);
      expect(trigram.direction).toBe('西北');
      expect(trigram.attribute).toBe('健');
      expect(trigram.nature).toBe('天');
      expect(trigram.family).toBe('父');
      expect(trigram.binary).toBe('111');
    });

    it('maps upper/middle/lower to lines array', () => {
      const trigram = trigramFromJson(SAMPLE_TRIGRAM_JSON);

      expect(trigram.lines.length).toBe(3);
      expect(trigram.lines[0]).toBe(YinYang.YANG); // upper
      expect(trigram.lines[1]).toBe(YinYang.YANG); // middle
      expect(trigram.lines[2]).toBe(YinYang.YANG); // lower
    });

    it('returns frozen object', () => {
      const trigram = trigramFromJson(SAMPLE_TRIGRAM_JSON);
      expect(Object.isFrozen(trigram)).toBe(true);
    });

    it('maps 0 → YIN and 1 → YANG', () => {
      const yinJson: TrigramJson = {
        ...SAMPLE_TRIGRAM_JSON,
        upper: 0, middle: 0, lower: 0,
        binary: '000',
        name: '坤', symbol: '☷',
      };
      const trigram = trigramFromJson(yinJson);

      expect(trigram.lines[0]).toBe(YinYang.YIN);
      expect(trigram.lines[1]).toBe(YinYang.YIN);
      expect(trigram.lines[2]).toBe(YinYang.YIN);
    });

    it('maps unknown element to 土 by default', () => {
      const json: TrigramJson = {
        ...SAMPLE_TRIGRAM_JSON,
        element: '未知元素',
      };
      const trigram = trigramFromJson(json);
      expect(trigram.element).toBe(Wuxing.TU);
    });
  });

  // ==========================================================
  // trigramToJson
  // ==========================================================
  describe('trigramToJson', () => {
    it('converts Trigram domain model to TrigramJson', () => {
      const trigram = trigramFromJson(SAMPLE_TRIGRAM_JSON);
      const json = trigramToJson(trigram);

      expect(json.name).toBe('乾');
      expect(json.symbol).toBe('☰');
      expect(json.element).toBe('金');
      expect(json.direction).toBe('西北');
      expect(json.attribute).toBe('健');
      expect(json.nature).toBe('天');
      expect(json.family).toBe('父');
      expect(json.binary).toBe('111');
      expect(json.upper).toBe(1);
      expect(json.middle).toBe(1);
      expect(json.lower).toBe(1);
    });

    it('preserves body_part as empty string (TS model lacks it)', () => {
      const trigram = trigramFromJson(SAMPLE_TRIGRAM_JSON);
      const json = trigramToJson(trigram);
      expect(json.body_part).toBe('');
    });

    it('round-trips: JSON → TS → JSON produces equivalent data', () => {
      const trigram = trigramFromJson(SAMPLE_TRIGRAM_JSON);
      const json = trigramToJson(trigram);

      expect(json.name).toBe(SAMPLE_TRIGRAM_JSON.name);
      expect(json.symbol).toBe(SAMPLE_TRIGRAM_JSON.symbol);
      expect(json.element).toBe(SAMPLE_TRIGRAM_JSON.element);
      expect(json.binary).toBe(SAMPLE_TRIGRAM_JSON.binary);
      expect(json.upper).toBe(SAMPLE_TRIGRAM_JSON.upper);
      expect(json.middle).toBe(SAMPLE_TRIGRAM_JSON.middle);
      expect(json.lower).toBe(SAMPLE_TRIGRAM_JSON.lower);
    });
  });

  // ==========================================================
  // lineFromJson
  // ==========================================================
  describe('lineFromJson', () => {
    it('converts LineJson to Line domain model', () => {
      const line = lineFromJson(SAMPLE_LINE_JSON);

      expect(line.position).toBe(1);
      expect(line.nature).toBe(YinYang.YANG);
      expect(line.text).toBe('初九：潜龙勿用');
      expect(line.textCN).toBe('龙潜藏于深渊，不宜施展。');
      expect(line.isCentral).toBe(false);
    });

    it('returns frozen object', () => {
      const line = lineFromJson(SAMPLE_LINE_JSON);
      expect(Object.isFrozen(line)).toBe(true);
    });

    it('maps nature 0 to YIN', () => {
      const json: LineJson = { ...SAMPLE_LINE_JSON, nature: 0 };
      const line = lineFromJson(json);
      expect(line.nature).toBe(YinYang.YIN);
    });

    it('maps is_central to isCentral', () => {
      const json: LineJson = { ...SAMPLE_LINE_JSON, is_central: true };
      const line = lineFromJson(json);
      expect(line.isCentral).toBe(true);
    });
  });

  // ==========================================================
  // changingLineFromJson
  // ==========================================================
  describe('changingLineFromJson', () => {
    it('converts ChangingLineJson to ChangingLine domain model', () => {
      const cl = changingLineFromJson(SAMPLE_CHANGING_LINE_JSON);

      expect(cl.position).toBe(1);
      expect(cl.original).toBe(YinYang.YANG);
      expect(cl.changed).toBe(YinYang.YIN);
      expect(cl.originalText).toBe('初九：潜龙勿用');
      expect(cl.originalTextCN).toBe('龙潜藏于深渊，不宜施展。');
      expect(cl.interpretation).toBe('');
    });

    it('returns frozen object', () => {
      const cl = changingLineFromJson(SAMPLE_CHANGING_LINE_JSON);
      expect(Object.isFrozen(cl)).toBe(true);
    });
  });

  // ==========================================================
  // hexagramFromJson
  // ==========================================================
  describe('hexagramFromJson', () => {
    it('converts HexagramJson to Hexagram domain model', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);

      expect(hex.index).toBe(1);
      expect(hex.name).toBe('乾');
      expect(hex.nameCN).toBe('乾为天');
      expect(hex.pinyin).toBe('qián');
      expect(hex.binary).toBe('111111');
      expect(hex.judgment).toBe('元亨利贞');
      expect(hex.judgmentCN).toBe('大亨通，利于坚守正道');
      expect(hex.image).toBe('天行健');
      expect(hex.imageCN).toBe('天道运行刚健有力');
    });

    it('generates Unicode hexagram symbol', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);
      expect(hex.symbol).toBeDefined();
      expect(hex.symbol.length).toBe(1);
    });

    it('parses upper and lower trigrams', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);

      expect(hex.upperTrigram.name).toBe('乾');
      expect(hex.lowerTrigram.name).toBe('乾');
      expect(hex.upperTrigram.nature).toBe('天');
      expect(hex.lowerTrigram.nature).toBe('天');
    });

    it('parses all 6 lines', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);

      expect(hex.lines.length).toBe(6);
      expect(hex.lines[0].position).toBe(1);
      expect(hex.lines[5].position).toBe(6);
      expect(hex.lines[1].isCentral).toBe(true); // pos 2
      expect(hex.lines[4].isCentral).toBe(true); // pos 5
    });

    it('returns frozen object with frozen lines', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);
      expect(Object.isFrozen(hex)).toBe(true);
      expect(Object.isFrozen(hex.lines)).toBe(true);
    });

    it('handles hexagram with empty lines array', () => {
      const json: HexagramJson = { ...SAMPLE_HEXAGRAM_JSON, lines: [] };
      const hex = hexagramFromJson(json);
      expect(hex.lines.length).toBe(0);
    });
  });

  // ==========================================================
  // hexagramToJson
  // ==========================================================
  describe('hexagramToJson', () => {
    it('converts Hexagram to HexagramJson', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);
      const json = hexagramToJson(hex);

      expect(json.index).toBe(1);
      expect(json.name).toBe('乾');
      expect(json.name_cn).toBe('乾为天');
      expect(json.pinyin).toBe('qián');
      expect(json.binary).toBe('111111');
    });

    it('converts upper and lower trigrams', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);
      const json = hexagramToJson(hex);

      expect(json.upper_trigram.name).toBe('乾');
      expect(json.lower_trigram.name).toBe('乾');
    });

    it('converts lines correctly', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);
      const json = hexagramToJson(hex);

      expect(json.lines.length).toBe(6);
      expect(json.lines[0].position).toBe(1);
      expect(json.lines[0].nature).toBe(1);
      expect(json.lines[0].text).toBe('初九：潜龙勿用');
    });

    it('round-trips: JSON → TS → JSON produces equivalent data', () => {
      const hex = hexagramFromJson(SAMPLE_HEXAGRAM_JSON);
      const json = hexagramToJson(hex);

      expect(json.index).toBe(SAMPLE_HEXAGRAM_JSON.index);
      expect(json.name).toBe(SAMPLE_HEXAGRAM_JSON.name);
      expect(json.name_cn).toBe(SAMPLE_HEXAGRAM_JSON.name_cn);
      expect(json.binary).toBe(SAMPLE_HEXAGRAM_JSON.binary);
      expect(json.judgment).toBe(SAMPLE_HEXAGRAM_JSON.judgment);
      expect(json.lines.length).toBe(SAMPLE_HEXAGRAM_JSON.lines.length);
    });
  });

  // ==========================================================
  // divinationResultFromJson
  // ==========================================================
  describe('divinationResultFromJson', () => {
    function makeDivinationJson(
      overrides: Partial<DivinationResultJson> = {}
    ): DivinationResultJson {
      return {
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '2024-06-15T00:00:00.000Z',
        seed_info: {},
        ...overrides,
      };
    }

    it('converts basic DivinationResultJson', () => {
      const json = makeDivinationJson();
      const result = divinationResultFromJson(json);

      expect(result.originalHexagram.index).toBe(1);
      expect(result.method).toBe(DivinationMethodType.TIME);
      expect(result.timestamp).toBe('2024-06-15T00:00:00.000Z');
    });

    it('handles null derived hexagrams', () => {
      const json = makeDivinationJson();
      const result = divinationResultFromJson(json);

      expect(result.changedHexagram).toBeNull();
      expect(result.mutualHexagram).toBeNull();
      expect(result.reversedHexagram).toBeNull();
      expect(result.oppositeHexagram).toBeNull();
    });

    it('handles present derived hexagrams', () => {
      const kunJson: HexagramJson = {
        ...SAMPLE_HEXAGRAM_JSON,
        index: 2, name: '坤', name_cn: '坤为地',
        binary: '000000', pinyin: 'kūn',
        upper_trigram: {
          name: '坤', symbol: '☷', element: '土', direction: '西南',
          attribute: '顺', nature: '地', body_part: '', family: '母',
          upper: 0, middle: 0, lower: 0, binary: '000',
        },
        lower_trigram: {
          name: '坤', symbol: '☷', element: '土', direction: '西南',
          attribute: '顺', nature: '地', body_part: '', family: '母',
          upper: 0, middle: 0, lower: 0, binary: '000',
        },
        element: '土', direction: '西南',
        attribute: '柔顺', judgment: '元亨',
        judgment_cn: '大亨通', image: '地势坤',
        image_cn: '地势柔顺承载万物',
        lines: [
          { position: 1, nature: 0, text: '初六：履霜', text_cn: '踩到霜。', is_central: false },
          { position: 2, nature: 0, text: '六二：直方大', text_cn: '正直方正广大。', is_central: true },
          { position: 3, nature: 0, text: '六三：含章可贞', text_cn: '内含文采。', is_central: false },
          { position: 4, nature: 0, text: '六四：括囊', text_cn: '扎紧口袋。', is_central: false },
          { position: 5, nature: 0, text: '六五：黄裳', text_cn: '黄色衣裳。', is_central: true },
          { position: 6, nature: 0, text: '上六：龙战于野', text_cn: '龙在原野上交战。', is_central: false },
        ],
      };

      const json = makeDivinationJson({
        changed_hexagram: kunJson,
        mutual_hexagram: kunJson,
        changing_lines: [SAMPLE_CHANGING_LINE_JSON],
      });
      const result = divinationResultFromJson(json);

      expect(result.changedHexagram).not.toBeNull();
      expect(result.changedHexagram!.index).toBe(2);
      expect(result.mutualHexagram).not.toBeNull();
      expect(result.changingLines.length).toBe(1);
    });

    it('maps method strings to DivinationMethodType', () => {
      expect(divinationResultFromJson(makeDivinationJson({ method: 'time' })).method).toBe(DivinationMethodType.TIME);
      expect(divinationResultFromJson(makeDivinationJson({ method: 'number' })).method).toBe(DivinationMethodType.NUMBER);
      expect(divinationResultFromJson(makeDivinationJson({ method: 'random' })).method).toBe(DivinationMethodType.RANDOM);
      expect(divinationResultFromJson(makeDivinationJson({ method: 'date' })).method).toBe(DivinationMethodType.DATE);
    });

    it('defaults unknown method to TIME', () => {
      const result = divinationResultFromJson(makeDivinationJson({ method: 'unknown' }));
      expect(result.method).toBe(DivinationMethodType.TIME);
    });

    it('returns frozen result', () => {
      const result = divinationResultFromJson(makeDivinationJson());
      expect(Object.isFrozen(result)).toBe(true);
    });

    it('freezes seedInfo', () => {
      const result = divinationResultFromJson(makeDivinationJson());
      expect(Object.isFrozen(result.seedInfo)).toBe(true);
    });
  });

  // ==========================================================
  // divinationResultToJson
  // ==========================================================
  describe('divinationResultToJson', () => {
    it('converts DivinationResult to DivinationResultJson', () => {
      const tsResult = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [SAMPLE_CHANGING_LINE_JSON],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '2024-06-15T00:00:00.000Z',
        seed_info: { date: '2024-06-15' },
      });

      const json = divinationResultToJson(tsResult);

      expect(json.original_hexagram.index).toBe(1);
      expect(json.method).toBe('time');
      expect(json.changing_lines.length).toBe(1);
      expect(json.changing_lines[0].position).toBe(1);
    });

    it('round-trips: JSON → TS → JSON', () => {
      const original: DivinationResultJson = {
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [SAMPLE_CHANGING_LINE_JSON],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'number',
        timestamp: '2024-12-01T00:00:00.000Z',
        seed_info: { n1: 42 },
      };

      const tsResult = divinationResultFromJson(original);
      const json = divinationResultToJson(tsResult);

      expect(json.method).toBe(original.method);
      expect(json.original_hexagram.index).toBe(original.original_hexagram.index);
      expect(json.changing_lines.length).toBe(original.changing_lines.length);
      expect(json.timestamp).toBe(original.timestamp);
    });

    it('properly handles null hexagram fields', () => {
      const result = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });

      const json = divinationResultToJson(result);

      expect(json.changed_hexagram).toBeNull();
      expect(json.mutual_hexagram).toBeNull();
      expect(json.reversed_hexagram).toBeNull();
      expect(json.opposite_hexagram).toBeNull();
    });
  });

  // ==========================================================
  // hexagramReadingToJson
  // ==========================================================
  describe('hexagramReadingToJson', () => {
    it('converts HexagramReading to HexagramReadingJson', () => {
      const divResult = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });

      const hexagram = divResult.originalHexagram;
      const reading = {
        result: divResult,
        judgmentReading: 'Test judgment',
        imageReading: 'Test image',
        lineReadings: Object.freeze([
          {
            position: 1,
            positionName: '初爻',
            natureLabel: '⚊ 阳爻',
            isCentral: '',
            isChanging: '',
            originalText: 'Test',
            explanation: 'Test explanation',
          },
        ]),
        changingAnalysis: 'Test changing',
        mutualReading: 'Test mutual',
        bodyUseAnalysis: Object.freeze({
          bodyTrigram: hexagram.lowerTrigram,
          useTrigram: hexagram.upperTrigram,
          bodyName: '下卦',
          useName: '上卦',
          relation: '比和' as const,
          description: 'Test description',
        }),
        comprehensive: 'Test comprehensive',
        advice: 'Test advice',
      };

      const json = hexagramReadingToJson(reading);

      expect(json.judgment_reading).toBe('Test judgment');
      expect(json.image_reading).toBe('Test image');
      expect(json.line_readings.length).toBe(1);
      expect(json.changing_analysis).toBe('Test changing');
      expect(json.mutual_reading).toBe('Test mutual');
      expect(json.comprehensive).toBe('Test comprehensive');
      expect(json.advice).toBe('Test advice');
    });

    it('body_use_analysis contains formatted text', () => {
      const divResult = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });

      const hexagram = divResult.originalHexagram;
      const reading = {
        result: divResult,
        judgmentReading: '',
        imageReading: '',
        lineReadings: Object.freeze([]),
        changingAnalysis: '',
        mutualReading: '',
        bodyUseAnalysis: Object.freeze({
          bodyTrigram: hexagram.lowerTrigram,
          useTrigram: hexagram.upperTrigram,
          bodyName: '下卦',
          useName: '上卦',
          relation: '比和' as const,
          description: '五行相同',
        }),
        comprehensive: '',
        advice: '',
      };

      const json = hexagramReadingToJson(reading);
      expect(json.body_use_analysis).toContain('【体用分析】');
      expect(json.body_use_analysis).toContain('体卦');
      expect(json.body_use_analysis).toContain('用卦');
      expect(json.body_use_analysis).toContain('比和');
    });
  });

  // ==========================================================
  // resultHexagramEquals
  // ==========================================================
  describe('resultHexagramEquals', () => {
    function makeSimpleResult(index: number, changingPositions: number[]): ReturnType<typeof divinationResultFromJson> {
      const hexJson: HexagramJson = {
        ...SAMPLE_HEXAGRAM_JSON,
        index,
        name: `hex${index}`,
      };
      return divinationResultFromJson({
        original_hexagram: hexJson,
        changing_lines: changingPositions.map((p) => ({
          position: p,
          original: 1,
          changed: 0,
          original_text: '',
          original_text_cn: '',
          interpretation: '',
        })),
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });
    }

    it('returns true for identical results', () => {
      const r1 = makeSimpleResult(1, [3]);
      const r2 = makeSimpleResult(1, [3]);
      expect(resultHexagramEquals(r1, r2)).toBe(true);
    });

    it('returns false for different hexagram indices', () => {
      const r1 = makeSimpleResult(1, [3]);
      const r2 = makeSimpleResult(2, [3]);
      expect(resultHexagramEquals(r1, r2)).toBe(false);
    });

    it('returns false for different changing line counts', () => {
      const r1 = makeSimpleResult(1, [3]);
      const r2 = makeSimpleResult(1, [3, 4]);
      expect(resultHexagramEquals(r1, r2)).toBe(false);
    });

    it('returns false for different changing line positions', () => {
      const r1 = makeSimpleResult(1, [3]);
      const r2 = makeSimpleResult(1, [5]);
      expect(resultHexagramEquals(r1, r2)).toBe(false);
    });

    it('returns true for empty changing lines', () => {
      const r1 = makeSimpleResult(1, []);
      const r2 = makeSimpleResult(1, []);
      expect(resultHexagramEquals(r1, r2)).toBe(true);
    });
  });

  // ==========================================================
  // generateComparisonSummary
  // ==========================================================
  describe('generateComparisonSummary', () => {
    it('returns match:true for identical results', () => {
      const tsResult = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });

      const pyJson: DivinationResultJson = {
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      };

      const summary = generateComparisonSummary(tsResult, pyJson);
      expect(summary.match).toBe(true);
      expect(summary.details).toContain('✅ 本卦一致');
      expect(summary.details).toContain('✅ 变爻一致');
    });

    it('returns match:false for different hexagram indices', () => {
      const tsResult = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });

      const kunJson: HexagramJson = {
        ...SAMPLE_HEXAGRAM_JSON,
        index: 2,
        name: '坤',
      };

      const pyJson: DivinationResultJson = {
        original_hexagram: kunJson,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      };

      const summary = generateComparisonSummary(tsResult, pyJson);
      expect(summary.match).toBe(false);
      expect(summary.details.some((d: string) => d.includes('❌ 本卦不一致'))).toBe(true);
    });

    it('returns match:false for different changing lines', () => {
      const tsResult = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [{ ...SAMPLE_CHANGING_LINE_JSON, position: 1 }],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });

      const pyJson: DivinationResultJson = {
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [{ ...SAMPLE_CHANGING_LINE_JSON, position: 5 }],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      };

      const summary = generateComparisonSummary(tsResult, pyJson);
      expect(summary.match).toBe(false);
      expect(summary.details.some((d: string) => d.includes('❌ 变爻不一致'))).toBe(true);
    });

    it('includes hexagram names in details', () => {
      const tsResult = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });

      const pyJson: DivinationResultJson = {
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      };

      const summary = generateComparisonSummary(tsResult, pyJson);
      expect(summary.details.some((d: string) => d.includes('乾为天'))).toBe(true);
    });

    it('includes changing line positions in details', () => {
      const tsResult = divinationResultFromJson({
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [
          { ...SAMPLE_CHANGING_LINE_JSON, position: 2 },
          { ...SAMPLE_CHANGING_LINE_JSON, position: 5 },
        ],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      });

      const pyJson: DivinationResultJson = {
        original_hexagram: SAMPLE_HEXAGRAM_JSON,
        changing_lines: [
          { ...SAMPLE_CHANGING_LINE_JSON, position: 2 },
          { ...SAMPLE_CHANGING_LINE_JSON, position: 5 },
        ],
        changed_hexagram: null,
        mutual_hexagram: null,
        reversed_hexagram: null,
        opposite_hexagram: null,
        method: 'time',
        timestamp: '',
        seed_info: {},
      };

      const summary = generateComparisonSummary(tsResult, pyJson);
      expect(summary.details.some((d: string) => d.includes('2,5'))).toBe(true);
    });
  });
});

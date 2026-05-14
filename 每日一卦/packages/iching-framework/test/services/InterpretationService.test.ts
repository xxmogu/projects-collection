/**
 * InterpretationService 单元测试
 *
 * 覆盖 interpret() 方法的完整七层解读体系：
 * 1. judgmentReading 2. imageReading 3. lineReadings
 * 4. changingAnalysis 5. mutualReading 6. bodyUseAnalysis
 * 7. comprehensive + advice
 *
 * 特殊场景：用九/用六、体用生克判断、静卦与动卦
 */

import { InterpretationService } from '../../src/services/InterpretationService';
import { HexagramService } from '../../src/services/HexagramService';
import { createTestHexagramData } from '../testData';
import { buildDivinationResult } from '../../src/algorithms/hexagramBuilder';
import { DivinationMethodType } from '../../src/core/enums';
import type { DivinationResult, Hexagram } from '../../src/core/types';

describe('InterpretationService', () => {
  let interpreter: InterpretationService;
  let hexService: HexagramService;

  function makeResult(
    hexagram: Hexagram,
    changingPositions: number[] = []
  ): DivinationResult {
    return buildDivinationResult({
      hexagram,
      changingPositions,
      method: DivinationMethodType.TIME,
      seedInfo: Object.freeze({ test: true }),
    });
  }

  beforeAll(() => {
    createTestHexagramData();
    hexService = new HexagramService();
  });

  beforeEach(() => {
    interpreter = new InterpretationService();
  });

  describe('interpret', () => {
    it('returns a frozen reading object', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      expect(Object.isFrozen(reading)).toBe(true);
    });

    it('reading contains result reference', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      expect(reading.result).toBe(result);
    });
  });

  describe('judgmentReading (layer 1)', () => {
    it('contains hexagram judgment text', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      expect(reading.judgmentReading).toContain('元亨利贞');
      expect(reading.judgmentReading).toContain('卦辞');
      expect(reading.judgmentReading).toContain(hex.name);
      expect(reading.judgmentReading).toContain(hex.judgmentCN);
    });

    it('contains upper and lower trigram info', () => {
      const hex = hexService.getByIndex(64)!;
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      expect(reading.judgmentReading).toContain('离');
      expect(reading.judgmentReading).toContain('坎');
    });
  });

  describe('imageReading (layer 2)', () => {
    it('contains hexagram image text', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      expect(reading.imageReading).toContain('大象');
      expect(reading.imageReading).toContain('天行健');
      expect(reading.imageReading).toContain(hex.imageCN);
    });
  });

  describe('lineReadings (layer 3)', () => {
    it('returns 6 line readings for a static hexagram', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.lineReadings.length).toBe(6);
    });

    it('each line reading has required fields', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      for (const lr of reading.lineReadings) {
        expect(lr).toHaveProperty('position');
        expect(lr).toHaveProperty('positionName');
        expect(lr).toHaveProperty('natureLabel');
        expect(lr).toHaveProperty('isCentral');
        expect(lr).toHaveProperty('isChanging');
        expect(lr).toHaveProperty('originalText');
        expect(lr).toHaveProperty('explanation');
      }
    });

    it('marks positions correctly (初爻 to 上爻)', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.lineReadings[0].positionName).toBe('初爻');
      expect(reading.lineReadings[1].positionName).toBe('二爻');
      expect(reading.lineReadings[2].positionName).toBe('三爻');
      expect(reading.lineReadings[3].positionName).toBe('四爻');
      expect(reading.lineReadings[4].positionName).toBe('五爻');
      expect(reading.lineReadings[5].positionName).toBe('上爻');
    });

    it('marks central positions (2 and 5)', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.lineReadings[1].isCentral).toBe('中位');
      expect(reading.lineReadings[4].isCentral).toBe('中位');
      expect(reading.lineReadings[0].isCentral).toBe('');
    });

    it('marks changing lines with star symbol', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [1, 4]); // 初爻 and 四爻 changing
      const reading = interpreter.interpret(result);

      expect(reading.lineReadings[0].isChanging).toBe('★变爻');
      expect(reading.lineReadings[3].isChanging).toBe('★变爻');
      expect(reading.lineReadings[1].isChanging).toBe('');
    });

    it('provides change info for changing lines', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [1]); // only 初爻 changing
      const reading = interpreter.interpret(result);

      expect(reading.lineReadings[0].changeInfo).toBeDefined();
      expect(reading.lineReadings[0].changeInfo).toContain('变');
      expect(reading.lineReadings[1].changeInfo).toBeUndefined();
    });

    it('returns 7 readings for 乾 with all 6 lines changing (用九)', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [1, 2, 3, 4, 5, 6]);
      const reading = interpreter.interpret(result);

      expect(reading.lineReadings.length).toBe(7);
      const yongJiu = reading.lineReadings.find(
        (lr) => lr.positionName === '用九'
      );
      expect(yongJiu).toBeDefined();
      expect(yongJiu!.position).toBe(0);
      expect(yongJiu!.natureLabel).toBe('全阳变阴');
      expect(yongJiu!.isChanging).toBe('★');
      expect(yongJiu!.originalText).toContain('见群龙无首');
    });

    it('does not add 用九 when 乾 has fewer than 6 changing lines', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [1, 2, 3, 4, 5]); // 5 changing lines
      const reading = interpreter.interpret(result);

      expect(reading.lineReadings.length).toBe(6);
      expect(
        reading.lineReadings.some((lr) => lr.positionName === '用九')
      ).toBe(false);
    });

    it('returns 7 readings for 坤 with all 6 lines changing (用六)', () => {
      const hex = hexService.getByIndex(2)!;
      const result = makeResult(hex, [1, 2, 3, 4, 5, 6]);
      const reading = interpreter.interpret(result);

      expect(reading.lineReadings.length).toBe(7);
      const yongLiu = reading.lineReadings.find(
        (lr) => lr.positionName === '用六'
      );
      expect(yongLiu).toBeDefined();
      expect(yongLiu!.position).toBe(0);
      expect(yongLiu!.natureLabel).toBe('全阴变阳');
      expect(yongLiu!.isChanging).toBe('★');
      expect(yongLiu!.originalText).toContain('利永贞');
    });
  });

  describe('changingAnalysis (layer 4)', () => {
    it('returns static hexagram message when no changing lines', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.changingAnalysis).toContain('静卦');
      expect(reading.changingAnalysis).toContain('无变动爻');
      expect(reading.changingAnalysis).toContain('宜静不宜动');
    });

    it('describes changing lines when present', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [1]);
      const reading = interpreter.interpret(result);

      expect(reading.changingAnalysis).toContain('本卦有以下爻动变');
      expect(reading.changingAnalysis).toContain('初爻');
    });

    it('includes changed hexagram info when changing lines exist', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [1]); // 初爻变 → 乾(111111) → 初爻变 → binary: 111110 → 姤卦?
      const reading = interpreter.interpret(result);

      if (result.changedHexagram) {
        expect(reading.changingAnalysis).toContain('变卦（之卦）');
        expect(reading.changingAnalysis).toContain(result.changedHexagram.symbol);
      }
    });

    it('includes Zhu Xi method for single changing line', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [1]);
      const reading = interpreter.interpret(result);

      expect(reading.changingAnalysis).toContain('一爻变');
      expect(reading.changingAnalysis).toContain('以本卦变爻之辞为主');
    });
  });

  describe('mutualReading (layer 5)', () => {
    it('returns fallback message when no mutual hexagram', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      if (!result.mutualHexagram) {
        expect(reading.mutualReading).toBe('未能生成互卦。');
      }
    });

    it('describes mutual hexagram when present', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      if (result.mutualHexagram) {
        expect(reading.mutualReading).toContain('互卦');
        expect(reading.mutualReading).toContain(result.mutualHexagram.symbol);
        expect(reading.mutualReading).toContain(result.mutualHexagram.judgmentCN);
      }
    });
  });

  describe('bodyUseAnalysis (layer 6)', () => {
    it('returns analysis with bodyTrigram and useTrigram', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.bodyUseAnalysis).toHaveProperty('bodyTrigram');
      expect(reading.bodyUseAnalysis).toHaveProperty('useTrigram');
      expect(reading.bodyUseAnalysis).toHaveProperty('bodyName');
      expect(reading.bodyUseAnalysis).toHaveProperty('useName');
      expect(reading.bodyUseAnalysis).toHaveProperty('relation');
      expect(reading.bodyUseAnalysis).toHaveProperty('description');
    });

    it('static hexagram: body is lower, use is upper', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.bodyUseAnalysis.bodyName).toBe('下卦');
      expect(reading.bodyUseAnalysis.useName).toBe('上卦');
    });

    it('lower trigram changes only: body is upper, use is lower', () => {
      const hex = hexService.getByIndex(1)!;
      // Changing lines at pos 1,2,3 (lower trigram only)
      const result = makeResult(hex, [1, 3]);
      const reading = interpreter.interpret(result);

      expect(reading.bodyUseAnalysis.bodyName).toContain('上卦');
      expect(reading.bodyUseAnalysis.useName).toContain('下卦');
    });

    it('upper trigram changes only: body is lower, use is upper', () => {
      const hex = hexService.getByIndex(1)!;
      // Changing line at pos 5 (upper trigram only)
      const result = makeResult(hex, [5]);
      const reading = interpreter.interpret(result);

      expect(reading.bodyUseAnalysis.bodyName).toContain('下卦');
      expect(reading.bodyUseAnalysis.useName).toContain('上卦');
    });

    it('same trigram produces 比和 relation', () => {
      const hex = hexService.getByIndex(1)!; // 乾: upper=乾, lower=乾
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      // Both are 乾 (金), same element → 比和
      expect(reading.bodyUseAnalysis.relation).toBe('比和');
    });
  });

  describe('comprehensive (layer 7)', () => {
    it('returns comprehensive synthesis', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.comprehensive).toContain('综合解读');
      expect(reading.comprehensive).toContain(hex.nameCN);
      expect(reading.comprehensive).toContain('整体趋势');
    });

    it('detects 大吉亨通 for hexagram with both 吉 and 亨', () => {
      // 需卦 (index 5): judgment "有孚，光亨，贞吉，利涉大川" — contains both
      const hex = hexService.getByIndex(5)!;
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      expect(reading.comprehensive).toContain('大吉亨通');
    });

    it('detects 亨通可行 for hexagram with only 亨', () => {
      const hex = hexService.getByIndex(64)!; // judgment: 亨
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      expect(reading.comprehensive).toContain('亨通可行');
    });
  });

  describe('advice', () => {
    it('returns advice based on hexagram attribute', () => {
      const hex = hexService.getByIndex(1)!; // attribute: 创造
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.advice).toContain('行事建议');
      expect(reading.advice).toContain('宜主动进取');
    });

    it('includes static hexagram advice when no changing lines', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, []);
      const reading = interpreter.interpret(result);

      expect(reading.advice).toContain('宜保持现状');
      expect(reading.advice).toContain('不宜轻举妄动');
    });

    it('includes changing line advice when changing lines exist', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [1]);
      const reading = interpreter.interpret(result);

      expect(reading.advice).toContain('有动爻变化');
      expect(reading.advice).toContain('事有转机');
    });

    it('returns advice for 屯 (初生 attribute)', () => {
      const hex = hexService.getByIndex(3)!; // attribute: 初生
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      expect(reading.advice).toContain('宜稳扎稳打');
    });

    it('returns generic advice for unmatched attribute', () => {
      const hex = hexService.getByIndex(64)!; // attribute: 未完成
      const result = makeResult(hex);
      const reading = interpreter.interpret(result);

      // Should have some kind of advice
      expect(reading.advice.length).toBeGreaterThan(0);
      expect(reading.advice).toContain('行事建议');
    });
  });

  describe('interpretation consistency', () => {
    it('produces consistent output for same input', () => {
      const hex = hexService.getByIndex(1)!;
      const result = makeResult(hex, [3]);

      const reading1 = interpreter.interpret(result);
      const reading2 = interpreter.interpret(result);

      expect(reading1.judgmentReading).toBe(reading2.judgmentReading);
      expect(reading1.imageReading).toBe(reading2.imageReading);
      expect(reading1.lineReadings.length).toBe(reading2.lineReadings.length);
      expect(reading1.comprehensive).toBe(reading2.comprehensive);
      expect(reading1.advice).toBe(reading2.advice);
    });

    it('handles all 4 test hexagrams without throwing', () => {
      for (const index of [1, 2, 3, 64]) {
        const hex = hexService.getByIndex(index)!;
        const result = makeResult(hex, [index % 6 + 1]);
        expect(() => interpreter.interpret(result)).not.toThrow();
      }
    });
  });
});

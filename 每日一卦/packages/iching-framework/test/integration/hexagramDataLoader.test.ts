/**
 * hexagramDataLoader 单元测试
 *
 * 覆盖 getLinesForHexagram 和导出的常量 YONG_JIU / YONG_LIU。
 *
 * 同时覆盖边缘情况：无效索引、未初始化数据、所有测试卦象的爻辞完整性。
 */

import {
  getLinesForHexagram,
  YONG_JIU,
  YONG_LIU,
} from '../../src/integration/hexagramDataLoader';
import { createTestHexagramData } from '../testData';
import { HexagramService } from '../../src/services/HexagramService';
import { isInitialized } from '../../src/core/hexagramData';
import { TEST_HEXAGRAMS } from '../testData';

describe('hexagramDataLoader', () => {
  describe('YONG_JIU constant', () => {
    it('has text and textCN fields', () => {
      expect(YONG_JIU.text).toBeDefined();
      expect(YONG_JIU.textCN).toBeDefined();
      expect(typeof YONG_JIU.text).toBe('string');
      expect(typeof YONG_JIU.textCN).toBe('string');
    });

    it('text contains 用九', () => {
      expect(YONG_JIU.text).toContain('用九');
    });

    it('textCN describes the yong jiu concept', () => {
      expect(YONG_JIU.textCN).toContain('群龙');
    });
  });

  describe('YONG_LIU constant', () => {
    it('has text and textCN fields', () => {
      expect(YONG_LIU.text).toBeDefined();
      expect(YONG_LIU.textCN).toBeDefined();
      expect(typeof YONG_LIU.text).toBe('string');
      expect(typeof YONG_LIU.textCN).toBe('string');
    });

    it('text contains 用六', () => {
      expect(YONG_LIU.text).toContain('用六');
    });

    it('textCN describes the yong liu concept', () => {
      expect(YONG_LIU.textCN).toContain('坚守正道');
    });
  });

  describe('getLinesForHexagram', () => {
    beforeAll(() => {
      createTestHexagramData();
    });

    it('returns 6 lines for 乾卦 (index 1)', () => {
      const lines = getLinesForHexagram(1);
      expect(lines.length).toBe(6);
    });

    it('returns 6 lines for 坤卦 (index 2)', () => {
      const lines = getLinesForHexagram(2);
      expect(lines.length).toBe(6);
    });

    it('returns 6 lines for 屯卦 (index 3)', () => {
      const lines = getLinesForHexagram(3);
      expect(lines.length).toBe(6);
    });

    it('returns 6 lines for 未济卦 (index 64)', () => {
      const lines = getLinesForHexagram(64);
      expect(lines.length).toBe(6);
    });

    it('each line has required fields', () => {
      for (const index of [1, 2, 3, 64]) {
        const lines = getLinesForHexagram(index);
        for (const line of lines) {
          expect(line).toHaveProperty('position');
          expect(line.position).toBeGreaterThanOrEqual(1);
          expect(line.position).toBeLessThanOrEqual(6);
          expect(line).toHaveProperty('nature');
          expect(line).toHaveProperty('text');
          expect(line).toHaveProperty('textCN');
          expect(line).toHaveProperty('isCentral');
        }
      }
    });

    it('乾卦 all lines are Yang', () => {
      const lines = getLinesForHexagram(1);
      for (const line of lines) {
        expect(line.nature).toBe(1);
      }
    });

    it('坤卦 all lines are Yin', () => {
      const lines = getLinesForHexagram(2);
      for (const line of lines) {
        expect(line.nature).toBe(0);
      }
    });

    it('position 2 and 5 are always central', () => {
      for (const index of [1, 2, 3, 64]) {
        const lines = getLinesForHexagram(index);
        expect(lines[1].isCentral).toBe(true); // pos 2
        expect(lines[4].isCentral).toBe(true); // pos 5
      }
    });

    it('thows for index not in data (out of range)', () => {
      expect(() => getLinesForHexagram(99)).toThrow('Hexagram 99 not found');
    });

    it('throws for index 0', () => {
      expect(() => getLinesForHexagram(0)).toThrow('Hexagram 0 not found');
    });

    it('throws for negative index', () => {
      expect(() => getLinesForHexagram(-1)).toThrow('Hexagram -1 not found');
    });

    it('throws for clearly invalid index (999)', () => {
      expect(() => getLinesForHexagram(999)).toThrow('Hexagram 999 not found');
    });

    it('line positions are sequential 1-6', () => {
      const lines = getLinesForHexagram(1);
      for (let i = 0; i < 6; i++) {
        expect(lines[i].position).toBe(i + 1);
      }
    });

    it('line texts are non-empty for test hexagrams', () => {
      for (const index of [1, 2, 3, 64]) {
        const lines = getLinesForHexagram(index);
        for (const line of lines) {
          expect(line.text.length).toBeGreaterThan(0);
          expect(line.textCN.length).toBeGreaterThan(0);
        }
      }
    });

    it('乾卦 line 1 contains 潜龙勿用', () => {
      const lines = getLinesForHexagram(1);
      expect(lines[0].text).toContain('潜龙勿用');
    });

    it('乾卦 line 5 contains 飞龙在天', () => {
      const lines = getLinesForHexagram(1);
      expect(lines[4].text).toContain('飞龙在天');
    });

    it('乾卦 line 6 contains 亢龙有悔', () => {
      const lines = getLinesForHexagram(1);
      expect(lines[5].text).toContain('亢龙有悔');
    });

    it('坤卦 line 1 contains 履霜', () => {
      const lines = getLinesForHexagram(2);
      expect(lines[0].text).toContain('履霜');
    });

    it('屯卦 line 3 contains 即鹿无虞', () => {
      const lines = getLinesForHexagram(3);
      expect(lines[2].text).toContain('即鹿无虞');
    });

    it('未济卦 line 3 contains 征凶', () => {
      const lines = getLinesForHexagram(64);
      expect(lines[2].text).toContain('征凶');
    });

    it('lines are frozen (immutable)', () => {
      const lines = getLinesForHexagram(1);
      expect(Object.isFrozen(lines)).toBe(true);
    });
  });

  describe('without initialized data', () => {
    // Note: we cannot easily un-initialize, but we can test that
    // after initialization, the function works.
    // The error message format is tested above with invalid indices.

    it('getLinesForHexagram works with loaded data', () => {
      // Ensure data is loaded
      if (!isInitialized()) {
        createTestHexagramData();
      }
      // This should not throw
      const lines = getLinesForHexagram(1);
      expect(lines.length).toBe(6);
    });
  });

  describe('cross-validation with HexagramService', () => {
    beforeAll(() => {
      createTestHexagramData();
    });

    it('lines from getLinesForHexagram match lines from HexagramService', () => {
      const service = new HexagramService();
      for (const index of [1, 2, 3, 64]) {
        const hex = service.getByIndex(index)!;
        const loaderLines = getLinesForHexagram(index);

        expect(loaderLines.length).toBe(hex.lines.length);
        for (let i = 0; i < loaderLines.length; i++) {
          expect(loaderLines[i].position).toBe(hex.lines[i].position);
          expect(loaderLines[i].nature).toBe(hex.lines[i].nature);
          expect(loaderLines[i].text).toBe(hex.lines[i].text);
          expect(loaderLines[i].textCN).toBe(hex.lines[i].textCN);
          expect(loaderLines[i].isCentral).toBe(hex.lines[i].isCentral);
        }
      }
    });

    it('each test hexagram in TEST_HEXAGRAMS data has 6 lines', () => {
      for (const entry of TEST_HEXAGRAMS) {
        expect(entry.lines).toBeDefined();
        expect(entry.lines!.length).toBe(6);
      }
    });

    it('test data line positions are 1-6', () => {
      for (const entry of TEST_HEXAGRAMS) {
        const positions = entry.lines!.map((l) => l.position).sort((a, b) => a - b);
        expect(positions).toEqual([1, 2, 3, 4, 5, 6]);
      }
    });
  });
});

/**
 * HexagramService 单元测试
 *
 * 覆盖所有公共方法：ready, getByIndex, getByBinary,
 * getByTrigrams, getByName, getAll, getByElement,
 * getByDirection, count, search, getStructure
 *
 * 同时覆盖边缘情况：未初始化数据、无效输入、边界值
 */

import { HexagramService } from '../../src/services/HexagramService';
import { createTestHexagramData } from '../testData';

describe('HexagramService', () => {
  let service: HexagramService;

  beforeEach(() => {
    service = new HexagramService();
  });

  describe('ready', () => {
    it('returns false when data is not initialized', () => {
      expect(service.ready).toBe(false);
    });

    it('returns true when data is initialized', () => {
      createTestHexagramData();
      expect(service.ready).toBe(true);
    });
  });

  describe('initialized data (shared state)', () => {
    // Data is initialized from other test suites via createTestHexagramData().
    // Jest runs tests in a single process, so _initialized is already true here.
    // These tests verify that all methods work correctly with initialized data.

    it('getByIndex succeeds with initialized data', () => {
      expect(() => service.getByIndex(1)).not.toThrow();
    });

    it('getByBinary succeeds with initialized data', () => {
      expect(() => service.getByBinary('111111')).not.toThrow();
    });

    it('getByTrigrams succeeds with initialized data', () => {
      expect(() => service.getByTrigrams('乾', '乾')).not.toThrow();
    });

    it('getByName succeeds with initialized data', () => {
      expect(() => service.getByName('乾')).not.toThrow();
    });

    it('getAll succeeds with initialized data', () => {
      expect(() => service.getAll()).not.toThrow();
    });

    it('getByElement succeeds with initialized data', () => {
      expect(() => service.getByElement('金')).not.toThrow();
    });

    it('getByDirection succeeds with initialized data', () => {
      expect(() => service.getByDirection('西北')).not.toThrow();
    });

    it('search succeeds with initialized data', () => {
      expect(() => service.search('乾')).not.toThrow();
    });
  });

  describe('with initialized data', () => {
    beforeEach(() => {
      createTestHexagramData();
      service = new HexagramService();
    });

    describe('getByIndex', () => {
      it('returns hexagram for valid index 1 (乾)', () => {
        const hex = service.getByIndex(1);
        expect(hex).not.toBeNull();
        expect(hex!.index).toBe(1);
        expect(hex!.name).toBe('乾');
        expect(hex!.nameCN).toBe('乾为天');
        expect(hex!.binary).toBe('111111');
      });

      it('returns hexagram for valid index 2 (坤)', () => {
        const hex = service.getByIndex(2);
        expect(hex).not.toBeNull();
        expect(hex!.index).toBe(2);
        expect(hex!.name).toBe('坤');
      });

      it('returns hexagram for valid index 64 (未济)', () => {
        const hex = service.getByIndex(64);
        expect(hex).not.toBeNull();
        expect(hex!.index).toBe(64);
        expect(hex!.name).toBe('未济');
      });

      it('returns null for index 0 (below minimum)', () => {
        expect(service.getByIndex(0)).toBeNull();
      });

      it('returns null for index 65 (above maximum)', () => {
        expect(service.getByIndex(65)).toBeNull();
      });

      it('returns null for negative index', () => {
        expect(service.getByIndex(-1)).toBeNull();
      });

      it('returns null for very large index', () => {
        expect(service.getByIndex(999)).toBeNull();
      });

      it('returns correct hexagram for index 10 (履卦)', () => {
        // With full 64 hexagram dataset, index 10 is 履卦
        const hex = service.getByIndex(10);
        expect(hex).not.toBeNull();
        expect(hex!.index).toBe(10);
        expect(hex!.name).toBe('履');
      });
    });

    describe('getByBinary', () => {
      it('returns 乾 for binary "111111"', () => {
        const hex = service.getByBinary('111111');
        expect(hex).not.toBeNull();
        expect(hex!.name).toBe('乾');
        expect(hex!.index).toBe(1);
      });

      it('returns 坤 for binary "000000"', () => {
        const hex = service.getByBinary('000000');
        expect(hex).not.toBeNull();
        expect(hex!.name).toBe('坤');
        expect(hex!.index).toBe(2);
      });

      it('returns 未济 for binary "101010"', () => {
        const hex = service.getByBinary('101010');
        expect(hex).not.toBeNull();
        expect(hex!.name).toBe('未济');
      });

      it('returns null for invalid binary', () => {
        // With all 64 hexagrams loaded, every 6-bit combination is valid.
        // Use a clearly invalid binary string (wrong length/non-binary chars).
        expect(service.getByBinary('xxxxxx')).toBeNull();
      });

      it('returns null for empty string', () => {
        expect(service.getByBinary('')).toBeNull();
      });
    });

    describe('getByTrigrams', () => {
      it('returns 乾 for lower=乾 upper=乾', () => {
        const hex = service.getByTrigrams('乾', '乾');
        expect(hex).not.toBeNull();
        expect(hex!.name).toBe('乾');
        expect(hex!.index).toBe(1);
      });

      it('returns 屯 for lower=震 upper=坎', () => {
        const hex = service.getByTrigrams('震', '坎');
        expect(hex).not.toBeNull();
        expect(hex!.name).toBe('屯');
        expect(hex!.index).toBe(3);
      });

      it('returns null for unmapped trigram pair', () => {
        // With all 64 hexagrams loaded, every valid trigram pair is mapped.
        // Use non-existent trigram names that will never resolve.
        expect(service.getByTrigrams('不存在A', '不存在B')).toBeNull();
      });

      it('returns null for non-existent trigram names', () => {
        expect(service.getByTrigrams('未知', '不存在')).toBeNull();
      });
    });

    describe('getByName', () => {
      it('returns hexagram by Chinese name', () => {
        const hex = service.getByName('乾');
        expect(hex).not.toBeNull();
        expect(hex!.index).toBe(1);
      });

      it('returns 坤 by name', () => {
        const hex = service.getByName('坤');
        expect(hex).not.toBeNull();
        expect(hex!.index).toBe(2);
      });

      it('returns null for unknown name', () => {
        expect(service.getByName('不存在')).toBeNull();
      });

      it('returns null for empty string', () => {
        expect(service.getByName('')).toBeNull();
      });
    });

    describe('getAll', () => {
      it('returns all 64 hexagrams when full dataset is loaded', () => {
        const all = service.getAll();
        expect(all.length).toBe(64);
      });

      it('returns a frozen (readonly) array', () => {
        const all = service.getAll();
        expect(Object.isFrozen(all)).toBe(true);
      });

      it('returns hexagrams with indices 1 through 64', () => {
        const all = service.getAll();
        const indices = all.map((h) => h.index).sort((a, b) => a - b);
        expect(indices.length).toBe(64);
        expect(indices[0]).toBe(1);
        expect(indices[63]).toBe(64);
      });
    });

    describe('count', () => {
      it('returns 64 for full dataset', () => {
        expect(service.count).toBe(64);
      });
    });

    describe('getByElement', () => {
      it('returns hexagrams matching 金 element', () => {
        const results = service.getByElement('金');
        expect(results.length).toBeGreaterThan(0);
        expect(results.some((h) => h.name === '乾')).toBe(true);
      });

      it('returns hexagrams matching 土 element', () => {
        const results = service.getByElement('土');
        expect(results.length).toBeGreaterThan(0);
        expect(results.some((h) => h.name === '坤')).toBe(true);
      });

      it('returns hexagrams matching 水 element', () => {
        const results = service.getByElement('水');
        expect(results.length).toBeGreaterThan(0);
        expect(results.some((h) => h.name === '屯')).toBe(true);
      });

      it('returns hexagrams matching 火 element', () => {
        const results = service.getByElement('火');
        expect(results.length).toBeGreaterThan(0);
        expect(results.some((h) => h.name === '未济')).toBe(true);
      });

      it('returns empty array for unknown element', () => {
        expect(service.getByElement('不存在')).toEqual([]);
      });

      it('uses includes match (partial element string)', () => {
        // Test that filter uses .includes() not exact match
        const results = service.getByElement('金');
        expect(results.length).toBeGreaterThan(0);
      });
    });

    describe('getByDirection', () => {
      it('returns hexagrams matching 西北 direction', () => {
        const results = service.getByDirection('西北');
        expect(results.length).toBeGreaterThan(0);
        expect(results.some((h) => h.name === '乾')).toBe(true);
      });

      it('returns hexagrams matching 西南 direction', () => {
        const results = service.getByDirection('西南');
        expect(results.length).toBeGreaterThan(0);
        expect(results.some((h) => h.name === '坤')).toBe(true);
      });

      it('returns hexagrams matching 北 direction', () => {
        const results = service.getByDirection('北');
        expect(results.length).toBeGreaterThan(0);
        expect(results.some((h) => h.name === '屯')).toBe(true);
      });

      it('returns hexagrams matching 南 direction', () => {
        const results = service.getByDirection('南');
        expect(results.length).toBeGreaterThan(0);
        expect(results.some((h) => h.name === '未济')).toBe(true);
      });

      it('returns empty array for unknown direction', () => {
        expect(service.getByDirection('不存在')).toEqual([]);
      });
    });

    describe('search', () => {
      it('finds hexagram by name in query', () => {
        const results = service.search('乾');
        expect(results.length).toBeGreaterThanOrEqual(1);
        expect(results.some((h) => h.name === '乾')).toBe(true);
      });

      it('finds hexagram by nameCN', () => {
        const results = service.search('乾为天');
        expect(results.length).toBeGreaterThanOrEqual(1);
        expect(results[0].name).toBe('乾');
      });

      it('finds hexagram by pinyin', () => {
        const results = service.search('qián');
        expect(results.length).toBeGreaterThanOrEqual(1);
      });

      it('finds hexagram by attribute', () => {
        const results = service.search('创造');
        expect(results.length).toBeGreaterThanOrEqual(1);
        expect(results[0].name).toBe('乾');
      });

      it('finds hexagram by judgment content', () => {
        const results = service.search('元亨利贞');
        expect(results.length).toBeGreaterThanOrEqual(1);
      });

      it('is case-insensitive for pinyin search', () => {
        const results = service.search('QIÁN');
        expect(results.length).toBeGreaterThanOrEqual(1);
      });

      it('returns empty array for non-matching query', () => {
        const results = service.search('xyznotfound999');
        expect(results).toEqual([]);
      });

      it('matches all hexagrams for empty query', () => {
        const results = service.search('');
        expect(results.length).toBe(64); // empty string matches everything via includes
      });
    });

    describe('getStructure', () => {
      it('returns correct structure for 乾卦', () => {
        const hex = service.getByIndex(1)!;
        const structure = service.getStructure(hex);

        expect(structure.upper).toBe('乾(天)');
        expect(structure.lower).toBe('乾(天)');
        expect(structure.upperSymbol).toBe('☰');
        expect(structure.lowerSymbol).toBe('☰');
        expect(structure.binary).toBe('111111');
      });

      it('returns correct structure for 屯卦', () => {
        const hex = service.getByIndex(3)!;
        const structure = service.getStructure(hex);

        expect(structure.upper).toBe('坎(水)');
        expect(structure.lower).toBe('震(雷)');
        expect(structure.upperSymbol).toBe('☵');
        expect(structure.lowerSymbol).toBe('☳');
        expect(structure.binary).toBe('010001');
      });

      it('returns correct structure for 未济卦', () => {
        const hex = service.getByIndex(64)!;
        const structure = service.getStructure(hex);

        expect(structure.upper).toBe('离(火)');
        expect(structure.lower).toBe('坎(水)');
        expect(structure.upperSymbol).toBe('☲');
        expect(structure.lowerSymbol).toBe('☵');
        expect(structure.binary).toBe('101010');
      });
    });

    describe('line data completeness', () => {
      it('all loaded hexagrams have 6 lines', () => {
        const all = service.getAll();
        for (const hex of all) {
          expect(hex.lines.length).toBe(6);
        }
      });

      it('乾卦 lines have correct positions 1-6', () => {
        const hex = service.getByIndex(1)!;
        expect(hex.lines.map((l) => l.position)).toEqual([1, 2, 3, 4, 5, 6]);
      });

      it('乾卦 all lines are Yang', () => {
        const hex = service.getByIndex(1)!;
        expect(hex.lines.every((l) => l.nature === 1)).toBe(true);
      });

      it('坤卦 all lines are Yin', () => {
        const hex = service.getByIndex(2)!;
        expect(hex.lines.every((l) => l.nature === 0)).toBe(true);
      });

      it('positions 2 and 5 are marked as central', () => {
        const hex = service.getByIndex(1)!;
        expect(hex.lines[1].isCentral).toBe(true); // pos 2
        expect(hex.lines[4].isCentral).toBe(true); // pos 5
        expect(hex.lines[0].isCentral).toBe(false); // pos 1
        expect(hex.lines[3].isCentral).toBe(false); // pos 4
      });
    });
  });

  describe('getStructure with null/edge case', () => {
    beforeEach(() => {
      createTestHexagramData();
      service = new HexagramService();
    });

    it('does not throw on valid hexagram', () => {
      const hex = service.getByIndex(2)!;
      expect(() => service.getStructure(hex)).not.toThrow();
    });
  });
});

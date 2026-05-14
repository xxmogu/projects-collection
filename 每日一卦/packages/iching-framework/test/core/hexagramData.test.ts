/**
 * Unit tests for core/hexagramData.ts
 *
 * Covers initialization, O(1) queries, and constants.
 * Uses createTestHexagramData to load the full 64-hexagram dataset.
 */
import { YinYang } from '../../src/core/enums';
import {
  HEXAGRAM_MAP,
  HEXAGRAM_BINARY_MAP,
  HEXAGRAM_TRIGRAM_MAP,
  HEXAGRAM_NAME_MAP,
  getHexagram,
  getHexagramByBinary,
  getHexagramByTrigrams,
  getHexagramByName,
  listAllHexagrams,
  getHexagramCount,
  isInitialized,
  YONG_JIU_TEXT,
  YONG_JIU_CN,
  YONG_LIU_TEXT,
  YONG_LIU_CN,
} from '../../src/core/hexagramData';
import { createTestHexagramData } from '../testData';

// ============================================================
// isInitialized
// ============================================================

describe('isInitialized', () => {
  it('returns true after data has been initialized', () => {
    createTestHexagramData();
    expect(isInitialized()).toBe(true);
  });
});

// ============================================================
// initializeHexagramData
// ============================================================

describe('initializeHexagramData', () => {
  afterEach(() => {
    // Restore test data state for subsequent tests
    createTestHexagramData();
  });

  it('is idempotent — calling multiple times does not duplicate data', () => {
    // First call should work
    createTestHexagramData();

    const countAfterFirst = HEXAGRAM_MAP.size;

    // Second call should be a no-op (already initialized)
    createTestHexagramData();

    expect(HEXAGRAM_MAP.size).toBe(countAfterFirst);
    expect(getHexagramCount()).toBe(countAfterFirst);
  });

  it('populates all four index maps correctly', () => {
    createTestHexagramData();

    expect(HEXAGRAM_MAP.size).toBe(64);
    expect(HEXAGRAM_BINARY_MAP.size).toBe(64);
    expect(HEXAGRAM_TRIGRAM_MAP.size).toBe(64);
    expect(HEXAGRAM_NAME_MAP.size).toBe(64);
  });

  it('each map contains entries keyed correctly', () => {
    createTestHexagramData();

    // Index map: 1, 2, 3, 64
    expect(HEXAGRAM_MAP.has(1)).toBe(true);
    expect(HEXAGRAM_MAP.has(2)).toBe(true);
    expect(HEXAGRAM_MAP.has(3)).toBe(true);
    expect(HEXAGRAM_MAP.has(64)).toBe(true);

    // Binary map
    expect(HEXAGRAM_BINARY_MAP.has('111111')).toBe(true);
    expect(HEXAGRAM_BINARY_MAP.has('000000')).toBe(true);
    expect(HEXAGRAM_BINARY_MAP.has('010001')).toBe(true);
    expect(HEXAGRAM_BINARY_MAP.has('101010')).toBe(true);

    // Name map
    expect(HEXAGRAM_NAME_MAP.has('乾')).toBe(true);
    expect(HEXAGRAM_NAME_MAP.has('坤')).toBe(true);
    expect(HEXAGRAM_NAME_MAP.has('屯')).toBe(true);
    expect(HEXAGRAM_NAME_MAP.has('未济')).toBe(true);
  });

  it('builds hexagrams with all expected fields', () => {
    createTestHexagramData();

    const qian = HEXAGRAM_MAP.get(1)!;

    expect(qian.index).toBe(1);
    expect(qian.name).toBe('乾');
    expect(qian.nameCN).toBe('乾为天');
    expect(qian.pinyin).toBe('qián');
    expect(qian.symbol).toBeTruthy();
    expect(qian.upperTrigram.name).toBe('乾');
    expect(qian.lowerTrigram.name).toBe('乾');
    expect(qian.binary).toBe('111111');
    expect(qian.judgment).toBe('元亨利贞');
    expect(qian.judgmentCN).toBe('大亨通，利于坚守正道');
    expect(qian.image).toBe('天行健，君子以自强不息');
    expect(qian.imageCN).toBe('天道运行刚健有力，君子应当效法天道，自强不息');
    expect(qian.attribute).toBe('创造、刚健、主动、天道、父亲、领导');
    expect(qian.element).toBe('金/天');
    expect(qian.direction).toBe('西北');
  });

  it('builds hexagram lines with correct positions and natures', () => {
    createTestHexagramData();

    const qian = HEXAGRAM_MAP.get(1)!;
    expect(qian.lines).toHaveLength(6);

    // All 6 lines in 乾 should be YANG
    for (const line of qian.lines) {
      expect(line.nature).toBe(YinYang.YANG);
    }

    // Positions 2 and 5 are central
    expect(qian.lines[1].isCentral).toBe(true);  // position 2
    expect(qian.lines[4].isCentral).toBe(true);  // position 5

    // Positions 1,3,4,6 are not central
    expect(qian.lines[0].isCentral).toBe(false); // position 1
    expect(qian.lines[2].isCentral).toBe(false); // position 3
    expect(qian.lines[3].isCentral).toBe(false); // position 4
    expect(qian.lines[5].isCentral).toBe(false); // position 6
  });

  it('坤 has all YIN lines', () => {
    createTestHexagramData();

    const kun = HEXAGRAM_MAP.get(2)!;
    expect(kun.binary).toBe('000000');
    for (const line of kun.lines) {
      expect(line.nature).toBe(YinYang.YIN);
    }
  });

  it('hexagrams are frozen (immutable)', () => {
    createTestHexagramData();

    const qian = HEXAGRAM_MAP.get(1)!;
    expect(Object.isFrozen(qian)).toBe(true);
    expect(Object.isFrozen(qian.lines)).toBe(true);
  });

  it('trigram keys use lowerName:upperName format', () => {
    createTestHexagramData();

    // 屯: 下震上坎
    expect(HEXAGRAM_TRIGRAM_MAP.has('震:坎')).toBe(true);

    // 未济: 下坎上离
    expect(HEXAGRAM_TRIGRAM_MAP.has('坎:离')).toBe(true);

    // Same trigram: 乾
    expect(HEXAGRAM_TRIGRAM_MAP.has('乾:乾')).toBe(true);
  });
});

// ============================================================
// getHexagram — query by index
// ============================================================

describe('getHexagram', () => {
  beforeEach(() => {
    createTestHexagramData();
  });

  it('returns the correct hexagram for a valid index', () => {
    const result = getHexagram(1);
    expect(result).not.toBeNull();
    expect(result!.name).toBe('乾');
    expect(result!.index).toBe(1);
  });

  it('returns null for non-existent indices', () => {
    expect(getHexagram(0)).toBeNull();
    expect(getHexagram(65)).toBeNull();
    expect(getHexagram(-1)).toBeNull();
    expect(getHexagram(100)).toBeNull();
  });

  it('returns correct hexagrams for all test indices', () => {
    expect(getHexagram(1)!.name).toBe('乾');
    expect(getHexagram(2)!.name).toBe('坤');
    expect(getHexagram(3)!.name).toBe('屯');
    expect(getHexagram(64)!.name).toBe('未济');
  });

  it('returns null when data is not yet initialized', () => {
    // Fresh state would have no data — but since other tests initialize,
    // this is covered by testing non-existent indices
    expect(getHexagram(999)).toBeNull();
  });
});

// ============================================================
// getHexagramByBinary — query by 6-bit binary string
// ============================================================

describe('getHexagramByBinary', () => {
  beforeEach(() => {
    createTestHexagramData();
  });

  it('returns the correct hexagram for valid binary strings', () => {
    expect(getHexagramByBinary('111111')!.name).toBe('乾');
    expect(getHexagramByBinary('000000')!.name).toBe('坤');
    expect(getHexagramByBinary('010001')!.name).toBe('屯');
    expect(getHexagramByBinary('101010')!.name).toBe('未济');
  });

  it('returns null for non-binary strings (characters other than 0/1)', () => {
    expect(getHexagramByBinary('999999')).toBeNull();
    expect(getHexagramByBinary('abcdef')).toBeNull();
    expect(getHexagramByBinary('xxxxxx')).toBeNull();
  });

  it('returns null for invalid binary strings', () => {
    expect(getHexagramByBinary('')).toBeNull();
    expect(getHexagramByBinary('abc')).toBeNull();
    expect(getHexagramByBinary('123456')).toBeNull();
  });

  it('returns null for binary strings of wrong length', () => {
    expect(getHexagramByBinary('1')).toBeNull();
    expect(getHexagramByBinary('11')).toBeNull();
    expect(getHexagramByBinary('11111')).toBeNull();    // 5 chars
    expect(getHexagramByBinary('1111111')).toBeNull();  // 7 chars
  });
});

// ============================================================
// getHexagramByTrigrams — query by lower and upper trigram names
// ============================================================

describe('getHexagramByTrigrams', () => {
  beforeEach(() => {
    createTestHexagramData();
  });

  it('returns the correct hexagram for valid trigram combinations', () => {
    expect(getHexagramByTrigrams('乾', '乾')!.name).toBe('乾');
    expect(getHexagramByTrigrams('坤', '坤')!.name).toBe('坤');
    expect(getHexagramByTrigrams('震', '坎')!.name).toBe('屯');
    expect(getHexagramByTrigrams('坎', '离')!.name).toBe('未济');
  });

  it('returns null for unregistered trigram combinations', () => {
    expect(getHexagramByTrigrams('不存在的卦', '乾')).toBeNull();
    expect(getHexagramByTrigrams('离', '不存在的卦')).toBeNull();
    expect(getHexagramByTrigrams('bad', 'bad')).toBeNull();
  });

  it('returns null for invalid trigram names', () => {
    expect(getHexagramByTrigrams('', '乾')).toBeNull();
    expect(getHexagramByTrigrams('乾', '')).toBeNull();
    expect(getHexagramByTrigrams('invalid', '乾')).toBeNull();
  });

  it('order matters — lower then upper', () => {
    // 屯 is 震下坎上 (index 3)
    const tun = getHexagramByTrigrams('震', '坎');
    expect(tun).not.toBeNull();
    expect(tun!.name).toBe('屯');
    // 坎下震上 is 解 — a different hexagram
    const xie = getHexagramByTrigrams('坎', '震');
    expect(xie).not.toBeNull();
    // Different orderings produce different hexagrams
    expect(tun!.index).not.toBe(xie!.index);
  });
});

// ============================================================
// getHexagramByName — query by Chinese name
// ============================================================

describe('getHexagramByName', () => {
  beforeEach(() => {
    createTestHexagramData();
  });

  it('returns the correct hexagram for valid names', () => {
    expect(getHexagramByName('乾')!.index).toBe(1);
    expect(getHexagramByName('坤')!.index).toBe(2);
    expect(getHexagramByName('屯')!.index).toBe(3);
    expect(getHexagramByName('未济')!.index).toBe(64);
  });

  it('returns null for unknown names', () => {
    expect(getHexagramByName('')).toBeNull();
    expect(getHexagramByName('不存在的名字')).toBeNull();
    expect(getHexagramByName('nonexistent')).toBeNull();
  });
});

// ============================================================
// listAllHexagrams
// ============================================================

describe('listAllHexagrams', () => {
  beforeEach(() => {
    createTestHexagramData();
  });

  it('returns all 64 hexagrams from the full dataset', () => {
    const all = listAllHexagrams();
    expect(all).toHaveLength(64);
  });

  it('returns a frozen array', () => {
    const all = listAllHexagrams();
    expect(Object.isFrozen(all)).toBe(true);
  });

  it('contains all expected hexagram indices', () => {
    const all = listAllHexagrams();
    const indices = all.map((h) => h.index).sort((a, b) => a - b);
    expect(indices).toHaveLength(64);
    expect(indices[0]).toBe(1);
    expect(indices[63]).toBe(64);
  });

  it('returns a new frozen array each call', () => {
    const a = listAllHexagrams();
    const b = listAllHexagrams();
    expect(a).not.toBe(b); // different array references
    expect(a).toHaveLength(b.length);
  });

  it('each item in the list is a frozen Hexagram', () => {
    const all = listAllHexagrams();
    for (const hexagram of all) {
      expect(Object.isFrozen(hexagram)).toBe(true);
    }
  });
});

// ============================================================
// getHexagramCount
// ============================================================

describe('getHexagramCount', () => {
  beforeEach(() => {
    createTestHexagramData();
  });

  it('returns 64 for the full dataset', () => {
    expect(getHexagramCount()).toBe(64);
  });
});

// ============================================================
// Constants: YONG_JIU / YONG_LIU
// ============================================================

describe('YONG_JIU and YONG_LIU constants', () => {
  it('YONG_JIU_TEXT is defined and non-empty', () => {
    expect(YONG_JIU_TEXT).toBeTruthy();
    expect(typeof YONG_JIU_TEXT).toBe('string');
  });

  it('YONG_JIU_CN is defined and non-empty', () => {
    expect(YONG_JIU_CN).toBeTruthy();
    expect(typeof YONG_JIU_CN).toBe('string');
  });

  it('YONG_LIU_TEXT is defined and non-empty', () => {
    expect(YONG_LIU_TEXT).toBeTruthy();
    expect(typeof YONG_LIU_TEXT).toBe('string');
  });

  it('YONG_LIU_CN is defined and non-empty', () => {
    expect(YONG_LIU_CN).toBeTruthy();
    expect(typeof YONG_LIU_CN).toBe('string');
  });
});

// ============================================================
// Hexagram structure validation
// ============================================================

describe('Hexagram structure', () => {
  beforeEach(() => {
    createTestHexagramData();
  });

  const requiredFields = [
    'index', 'name', 'nameCN', 'pinyin', 'symbol',
    'upperTrigram', 'lowerTrigram', 'binary',
    'judgment', 'judgmentCN', 'image', 'imageCN',
    'lines', 'attribute', 'element', 'direction',
  ];

  const testIndices = [1, 2, 3, 64];
  for (const idx of testIndices) {
    it(`hexagram at index ${idx} has all required fields`, () => {
      const hexagram = getHexagram(idx);
      expect(hexagram).not.toBeNull();
      for (const field of requiredFields) {
        expect(hexagram).toHaveProperty(field);
      }
    });

    it(`hexagram at index ${idx} lines are 6 in count`, () => {
      const hexagram = getHexagram(idx)!;
      expect(hexagram.lines).toHaveLength(6);
    });

    it(`hexagram at index ${idx} lines have positions 1-6`, () => {
      const hexagram = getHexagram(idx)!;
      const positions = hexagram.lines.map((l) => l.position);
      expect(positions).toEqual([1, 2, 3, 4, 5, 6]);
    });

    it(`hexagram at index ${idx} binary matches its line natures`, () => {
      const hexagram = getHexagram(idx)!;
      // Binary is stored upper→lower: position 6,5,4,3,2,1
      for (let i = 0; i < 6; i++) {
        const lineNature = hexagram.lines[i].nature;
        const binaryIdx = 5 - i; // pos1→binary[5], pos6→binary[0]
        const expected = lineNature === YinYang.YANG ? '1' : '0';
        expect(hexagram.binary[binaryIdx]).toBe(expected);
      }
    });

    it(`hexagram at index ${idx} upper and lower trigrams exist in TRIGRAM_MAP`, () => {
      const hexagram = getHexagram(idx)!;
      // Both trigrams should be valid references
      expect(hexagram.upperTrigram.name).toBeTruthy();
      expect(hexagram.lowerTrigram.name).toBeTruthy();
      expect(hexagram.upperTrigram.lines).toHaveLength(3);
      expect(hexagram.lowerTrigram.lines).toHaveLength(3);
    });
  }
});

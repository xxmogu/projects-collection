/**
 * 六十四卦数据原子
 *
 * 从 JSON 数据集加载全部 64 卦并构建 O(1) 查询索引。
 * 数据在模块加载时一次性初始化，不可变，线程安全。
 */

import type { Hexagram, Line } from './types';
import { YinYang } from './enums';
import { TRIGRAM_MAP } from './trigramData';

/**
 * 原始 JSON 数据结构
 */
export interface RawHexagramEntry {
  index: number;
  name: string;
  pinyin: string;
  name_cn: string;
  upper_trigram: string;
  lower_trigram: string;
  binary: string;
  judgment: string;
  judgment_cn: string;
  image: string;
  image_cn: string;
  attribute: string;
  element: string;
  direction: string;
  lines?: RawLineEntry[];
}

type NodeReadFileSync = (path: string, encoding: 'utf-8') => string;
type NodeRequire = (id: string) => unknown;

/** JSON 爻辞数据格式 */
interface RawLineEntry {
  position: number;
  yin_yang: string;
  original: string;
  explanation: string;
}

/**
 * 六十四卦 Unicode 基址：U+4DC0 = ䷀（乾卦）
 */
const HEXAGRAM_UNICODE_BASE = 0x4dc0;

/**
 * 将 raw JSON 条目转换为 Hexagram 领域对象
 * 纯函数原子：输入 raw + trigrams，输出 immutable Hexagram
 */
function buildHexagram(raw: RawHexagramEntry): Hexagram {
  // 解析上下卦名
  // JSON格式："乾(天)" → 提取 "乾"
  const upperName = raw.upper_trigram.split('(')[0];
  const lowerName = raw.lower_trigram.split('(')[0];

  const upperTrigram = TRIGRAM_MAP.get(upperName);
  const lowerTrigram = TRIGRAM_MAP.get(lowerName);

  if (!upperTrigram || !lowerTrigram) {
    throw new Error(
      `Hexagram ${raw.index}: 上下卦解析失败 upper=${upperName} lower=${lowerName}`
    );
  }

  // 构建六爻 — 从 JSON 爻辞数据填充
  const binary = raw.binary; // 上→下: pos6,pos5,pos4,pos3,pos2,pos1
  const rawLines = raw.lines ?? [];
  const lines: Line[] = [];
  for (let i = 0; i < 6; i++) {
    const pos = i + 1; // 1=初爻 ... 6=上爻
    const bitIdx = 5 - (i); // binary[0]=pos6, binary[5]=pos1
    const nature = binary[bitIdx] === '1' ? YinYang.YANG : YinYang.YIN;
    const lineEntry = rawLines.find((l) => l.position === pos);

    lines.push({
      position: pos,
      nature,
      text: lineEntry?.original ?? '',
      textCN: lineEntry?.explanation ?? '',
      isCentral: pos === 2 || pos === 5,
    });
  }

  // 生成 Unicode 卦符
  const symbol = String.fromCodePoint(HEXAGRAM_UNICODE_BASE + raw.index - 1);

  return Object.freeze({
    index: raw.index,
    name: raw.name,
    nameCN: raw.name_cn,
    pinyin: raw.pinyin,
    symbol,
    upperTrigram,
    lowerTrigram,
    binary,
    judgment: raw.judgment,
    judgmentCN: raw.judgment_cn,
    image: raw.image,
    imageCN: raw.image_cn,
    lines: Object.freeze(lines),
    attribute: raw.attribute,
    element: raw.element,
    direction: raw.direction,
  } as Hexagram);
}

// ============================================================
// 延迟加载 + 缓存机制
// ============================================================

let _initialized = false;

/** 卦序 → Hexagram */
export const HEXAGRAM_MAP: Map<number, Hexagram> = new Map();

/** 六爻二进制 → Hexagram */
export const HEXAGRAM_BINARY_MAP: Map<string, Hexagram> = new Map();

/** (下卦名, 上卦名) → Hexagram */
export const HEXAGRAM_TRIGRAM_MAP: Map<string, Hexagram> = new Map();

/** 卦名 → Hexagram */
export const HEXAGRAM_NAME_MAP: Map<string, Hexagram> = new Map();

// ============================================================
// 初始化函数
// ============================================================

/**
 * 从 JSON 原始数据初始化六十四卦数据
 * 幂等操作：多次调用仅执行一次初始化。
 *
 * @param jsonData — zhouyi_64_hexagrams.json 的 hexagrams 数组
 */
export function initializeHexagramData(rawHexagrams: RawHexagramEntry[]): void {
  if (_initialized) {return;}

  for (const raw of rawHexagrams) {
    const hexagram = buildHexagram(raw);

    HEXAGRAM_MAP.set(hexagram.index, hexagram);
    HEXAGRAM_BINARY_MAP.set(hexagram.binary, hexagram);
    HEXAGRAM_NAME_MAP.set(hexagram.name, hexagram);

    const trigramKey = `${hexagram.lowerTrigram.name}:${hexagram.upperTrigram.name}`;
    HEXAGRAM_TRIGRAM_MAP.set(trigramKey, hexagram);
  }

  _initialized = true;
}

/**
 * 使用 JSON 文件路径初始化（仅 Node.js 环境）
 * 浏览器中不可用 — 使用 initializeFromObject() 替代。
 *
 * 此函数仅在 Node.js 环境下可用，在浏览器/React Native 中调用会抛出错误。
 * 通过运行时环境检测避免打包工具尝试解析 'fs' 模块。
 */
export function initializeFromJsonFile(jsonPath: string): void {
  if (_initialized) {return;}

  const isNode = typeof process !== 'undefined' &&
    process.versions !== null &&
    process.versions.node !== null;

  if (!isNode) {
    throw new Error(
      'initializeFromJsonFile is only available in Node.js. ' +
      'Use initializeFromObject() in browser/React Native environments.'
    );
  }

  try {
    const readFileSync = getNodeReadFileSync();
    const raw = JSON.parse(readFileSync(jsonPath, 'utf-8'));
    initializeHexagramData(raw.hexagrams as RawHexagramEntry[]);
  } catch (err) {
    throw new Error(
      `Failed to load hexagram data from ${jsonPath}: ${err instanceof Error ? err.message : String(err)}`
    );
  }
}

function getNodeReadFileSync(): NodeReadFileSync {
  const requireFactory = Function(
    'return typeof require === "function" ? require : null'
  ) as () => NodeRequire | null;
  const nodeRequire = requireFactory();

  if (!nodeRequire) {
    throw new Error('Node.js require is not available.');
  }

  const fsModule = nodeRequire('fs') as { readFileSync?: NodeReadFileSync };
  if (typeof fsModule.readFileSync !== 'function') {
    throw new Error('Node.js fs.readFileSync is not available.');
  }

  return fsModule.readFileSync;
}

/**
 * 使用内联 JS 对象初始化（浏览器/RN 环境）
 */
export function initializeFromObject(data: { hexagrams: RawHexagramEntry[] }): void {
  if (_initialized) {return;}
  initializeHexagramData(data.hexagrams);
}

// ============================================================
// O(1) 查询原子
// ============================================================

/** 按卦序查卦 */
export function getHexagram(index: number): Hexagram | null {
  return HEXAGRAM_MAP.get(index) ?? null;
}

/** 按六爻二进制查卦 (上→下) */
export function getHexagramByBinary(binary: string): Hexagram | null {
  return HEXAGRAM_BINARY_MAP.get(binary) ?? null;
}

/** 按上下卦查卦 */
export function getHexagramByTrigrams(
  lowerName: string,
  upperName: string
): Hexagram | null {
  return HEXAGRAM_TRIGRAM_MAP.get(`${lowerName}:${upperName}`) ?? null;
}

/** 按卦名查卦 */
export function getHexagramByName(name: string): Hexagram | null {
  return HEXAGRAM_NAME_MAP.get(name) ?? null;
}

/** 列出全部 64 卦 */
export function listAllHexagrams(): readonly Hexagram[] {
  return Object.freeze([...HEXAGRAM_MAP.values()]) as readonly Hexagram[];
}

/** 获取卦象数量 */
export function getHexagramCount(): number {
  return HEXAGRAM_MAP.size;
}

/** 是否已初始化 */
export function isInitialized(): boolean {
  return _initialized;
}

// ============================================================
// 特殊爻辞：乾卦用九 / 坤卦用六
// ============================================================

export const YONG_JIU_TEXT = '见群龙无首，吉。';
export const YONG_JIU_CN = '群龙出现而没有首领，吉祥。这表示万物各得其所，没有主导者，是天地自然运行的最佳状态。';

export const YONG_LIU_TEXT = '利永贞。';
export const YONG_LIU_CN = '利于永远坚守正道。坤卦六爻全变，以柔顺之德为根本。';

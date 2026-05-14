/**
 * 数据格式适配器
 *
 * 实现 Python iching_engine 与 TypeScript iching-framework
 * 之间的数据格式双向转换。
 *
 * Python 模型使用 dataclass，TS 使用 interface。
 * 本模块提供 JSON ↔ 领域模型的双向映射。
 */

import type {
  Trigram, Hexagram, Line, ChangingLine,
  DivinationResult, HexagramReading,
} from '../core/types';
import { YinYang, Wuxing, DivinationMethodType } from '../core/enums';

// ============================================================
// JSON 序列化格式（与 Python engine 兼容）
// ============================================================

/** Python Trigram 的 JSON 序列化格式 */
export interface TrigramJson {
  name: string;
  symbol: string;
  element: string;
  direction: string;
  attribute: string;
  nature: string;
  body_part: string;
  family: string;
  upper: number;   // YinYang value
  middle: number;
  lower: number;
  binary: string;
}

/** Python Hexagram 的 JSON 序列化格式 */
export interface HexagramJson {
  index: number;
  name: string;
  name_cn: string;
  pinyin: string;
  upper_trigram: TrigramJson;
  lower_trigram: TrigramJson;
  binary: string;
  judgment: string;
  judgment_cn: string;
  image: string;
  image_cn: string;
  lines: LineJson[];
  attribute: string;
  element: string;
  direction: string;
}

export interface LineJson {
  position: number;
  nature: number;      // 0=YIN, 1=YANG
  text: string;
  text_cn: string;
  is_central: boolean;
}

export interface ChangingLineJson {
  position: number;
  original: number;   // 0=YIN, 1=YANG
  changed: number;
  original_text: string;
  original_text_cn: string;
  interpretation: string;
}

export interface DivinationResultJson {
  original_hexagram: HexagramJson;
  changing_lines: ChangingLineJson[];
  changed_hexagram: HexagramJson | null;
  mutual_hexagram: HexagramJson | null;
  reversed_hexagram: HexagramJson | null;
  opposite_hexagram: HexagramJson | null;
  method: string;
  timestamp: string;
  seed_info: Record<string, unknown>;
}

export interface HexagramReadingJson {
  result: DivinationResultJson;
  judgment_reading: string;
  image_reading: string;
  line_readings: LineReadingJson[];
  changing_analysis: string;
  mutual_reading: string;
  body_use_analysis: string;
  comprehensive: string;
  advice: string;
}

export interface LineReadingJson {
  position: number | string;
  position_name: string;
  nature: string;
  is_central: string;
  is_changing: string;
  original_text: string;
  explanation: string;
  change_info?: string;
}

// ============================================================
// Python → TypeScript 转换（JSON → TS 领域模型）
// ============================================================

const ELEMENT_MAP: Record<string, Wuxing> = {
  '金': Wuxing.JIN, '木': Wuxing.MU, '水': Wuxing.SHUI,
  '火': Wuxing.HUO, '土': Wuxing.TU,
};

const METHOD_TYPE_MAP: Record<string, DivinationMethodType> = {
  'time': DivinationMethodType.TIME,
  'number': DivinationMethodType.NUMBER,
  'random': DivinationMethodType.RANDOM,
  'date': DivinationMethodType.DATE,
  'material': DivinationMethodType.MATERIAL,
  'sound': DivinationMethodType.SOUND,
  'character': DivinationMethodType.CHARACTER,
};

function mapYinYang(val: number): YinYang {
  return val === 1 ? YinYang.YANG : YinYang.YIN;
}

function mapWuxing(val: string): Wuxing {
  return ELEMENT_MAP[val] ?? Wuxing.TU;
}

function mapMethodType(val: string): DivinationMethodType {
  return METHOD_TYPE_MAP[val] ?? DivinationMethodType.TIME;
}

/**
 * 将 Python Trigram JSON 转换为 TS Trigram
 */
export function trigramFromJson(json: TrigramJson): Trigram {
  return Object.freeze({
    name: json.name,
    symbol: json.symbol,
    element: mapWuxing(json.element),
    direction: json.direction,
    attribute: json.attribute,
    nature: json.nature,
    family: json.family,
    binary: json.binary,
    lines: Object.freeze([mapYinYang(json.upper), mapYinYang(json.middle), mapYinYang(json.lower)]),
  });
}

/**
 * 将 Python Line JSON 转换为 TS Line
 */
export function lineFromJson(json: LineJson): Line {
  return Object.freeze({
    position: json.position,
    nature: mapYinYang(json.nature),
    text: json.text,
    textCN: json.text_cn,
    isCentral: json.is_central,
  });
}

/**
 * 将 Python ChangingLine JSON 转换为 TS ChangingLine
 */
export function changingLineFromJson(json: ChangingLineJson): ChangingLine {
  return Object.freeze({
    position: json.position,
    original: mapYinYang(json.original),
    changed: mapYinYang(json.changed),
    originalText: json.original_text,
    originalTextCN: json.original_text_cn,
    interpretation: json.interpretation,
  });
}

/**
 * 将 Python Hexagram JSON 转换为 TS Hexagram
 */
export function hexagramFromJson(json: HexagramJson): Hexagram {
  return Object.freeze({
    index: json.index,
    name: json.name,
    nameCN: json.name_cn,
    pinyin: json.pinyin,
    symbol: String.fromCodePoint(0x4DC0 + json.index - 1),
    upperTrigram: trigramFromJson(json.upper_trigram),
    lowerTrigram: trigramFromJson(json.lower_trigram),
    binary: json.binary,
    judgment: json.judgment,
    judgmentCN: json.judgment_cn,
    image: json.image,
    imageCN: json.image_cn,
    lines: Object.freeze(json.lines.map(lineFromJson)),
    attribute: json.attribute,
    element: json.element,
    direction: json.direction,
  });
}

/**
 * 将 Python DivinationResult JSON 转换为 TS DivinationResult
 */
export function divinationResultFromJson(json: DivinationResultJson): DivinationResult {
  return Object.freeze({
    originalHexagram: hexagramFromJson(json.original_hexagram),
    changingLines: Object.freeze(json.changing_lines.map(changingLineFromJson)),
    changedHexagram: json.changed_hexagram ? hexagramFromJson(json.changed_hexagram) : null,
    mutualHexagram: json.mutual_hexagram ? hexagramFromJson(json.mutual_hexagram) : null,
    reversedHexagram: json.reversed_hexagram ? hexagramFromJson(json.reversed_hexagram) : null,
    oppositeHexagram: json.opposite_hexagram ? hexagramFromJson(json.opposite_hexagram) : null,
    method: mapMethodType(json.method),
    timestamp: json.timestamp,
    seedInfo: Object.freeze(json.seed_info),
  });
}

// ============================================================
// TypeScript → Python 转换（TS 领域模型 → JSON）
// ============================================================

/**
 * 将 TS Trigram 转换为 Python-compatible JSON
 */
export function trigramToJson(trigram: Trigram): TrigramJson {
  return {
    name: trigram.name,
    symbol: trigram.symbol,
    element: trigram.element,
    direction: trigram.direction,
    attribute: trigram.attribute,
    nature: trigram.nature,
    body_part: '',  // TS 模型无此字段
    family: trigram.family,
    upper: trigram.lines[0],
    middle: trigram.lines[1],
    lower: trigram.lines[2],
    binary: trigram.binary,
  };
}

/**
 * 将 TS Hexagram 转换为 Python-compatible JSON
 */
export function hexagramToJson(hexagram: Hexagram): HexagramJson {
  return {
    index: hexagram.index,
    name: hexagram.name,
    name_cn: hexagram.nameCN,
    pinyin: hexagram.pinyin,
    upper_trigram: trigramToJson(hexagram.upperTrigram),
    lower_trigram: trigramToJson(hexagram.lowerTrigram),
    binary: hexagram.binary,
    judgment: hexagram.judgment,
    judgment_cn: hexagram.judgmentCN,
    image: hexagram.image,
    image_cn: hexagram.imageCN,
    lines: hexagram.lines.map((l) => ({
      position: l.position,
      nature: l.nature,
      text: l.text,
      text_cn: l.textCN,
      is_central: l.isCentral,
    })),
    attribute: hexagram.attribute,
    element: hexagram.element,
    direction: hexagram.direction,
  };
}

/**
 * 将 TS DivinationResult 转换为 Python-compatible JSON
 */
export function divinationResultToJson(result: DivinationResult): DivinationResultJson {
  return {
    original_hexagram: hexagramToJson(result.originalHexagram),
    changing_lines: result.changingLines.map((cl) => ({
      position: cl.position,
      original: cl.original,
      changed: cl.changed,
      original_text: cl.originalText,
      original_text_cn: cl.originalTextCN,
      interpretation: cl.interpretation,
    })),
    changed_hexagram: result.changedHexagram ? hexagramToJson(result.changedHexagram) : null,
    mutual_hexagram: result.mutualHexagram ? hexagramToJson(result.mutualHexagram) : null,
    reversed_hexagram: result.reversedHexagram ? hexagramToJson(result.reversedHexagram) : null,
    opposite_hexagram: result.oppositeHexagram ? hexagramToJson(result.oppositeHexagram) : null,
    method: result.method,
    timestamp: result.timestamp,
    seed_info: { ...result.seedInfo },
  };
}

/**
 * 将 TS HexagramReading 转换为 Python-compatible JSON
 */
export function hexagramReadingToJson(reading: HexagramReading): HexagramReadingJson {
  return {
    result: divinationResultToJson(reading.result),
    judgment_reading: reading.judgmentReading,
    image_reading: reading.imageReading,
    line_readings: reading.lineReadings.map((lr) => ({
      position: lr.position,
      position_name: lr.positionName,
      nature: lr.natureLabel,
      is_central: lr.isCentral,
      is_changing: lr.isChanging,
      original_text: lr.originalText,
      explanation: lr.explanation,
      change_info: lr.changeInfo,
    })),
    changing_analysis: reading.changingAnalysis,
    mutual_reading: reading.mutualReading,
    body_use_analysis: [
      `【体用分析】`,
      `体卦：${reading.bodyUseAnalysis.bodyTrigram.name}（${reading.bodyUseAnalysis.bodyTrigram.symbol}）`,
      `用卦：${reading.bodyUseAnalysis.useTrigram.name}（${reading.bodyUseAnalysis.useTrigram.symbol}）`,
      `体用关系：${reading.bodyUseAnalysis.relation}`,
      reading.bodyUseAnalysis.description,
    ].join('\n'),
    comprehensive: reading.comprehensive,
    advice: reading.advice,
  };
}

// ============================================================
// 等价性校验
// ============================================================

/**
 * 比较两个 DivinationResult 的卦象序号是否一致
 * 用于跨语言行为等价验证
 */
export function resultHexagramEquals(
  result1: DivinationResult,
  result2: DivinationResult
): boolean {
  const sameOriginal = result1.originalHexagram.index === result2.originalHexagram.index;
  const sameChanging = result1.changingLines.length === result2.changingLines.length &&
    result1.changingLines.every((cl, i) =>
      cl.position === result2.changingLines[i]?.position
    );
  const sameChanged = (result1.changedHexagram?.index ?? null) ===
    (result2.changedHexagram?.index ?? null);
  return sameOriginal && sameChanging && sameChanged;
}

/**
 * 生成 Python 兼容的引擎结果对比摘要
 */
export function generateComparisonSummary(
  tsResult: DivinationResult,
  pythonResultJson: DivinationResultJson
): { match: boolean; details: string[] } {
  const details: string[] = [];
  let match = true;

  const pyIndex = pythonResultJson.original_hexagram.index;
  const tsIndex = tsResult.originalHexagram.index;

  details.push(`TS 本卦: #${tsIndex} ${tsResult.originalHexagram.nameCN}`);
  details.push(`PY 本卦: #${pyIndex} ${pythonResultJson.original_hexagram.name_cn}`);

  if (tsIndex !== pyIndex) {
    details.push('❌ 本卦不一致！');
    match = false;
  } else {
    details.push('✅ 本卦一致');
  }

  const tsChanging = tsResult.changingLines.map((cl) => cl.position);
  const pyChanging = pythonResultJson.changing_lines.map((cl) => cl.position);
  details.push(`TS 变爻: [${tsChanging.join(',')}] (${tsChanging.length}爻)`);
  details.push(`PY 变爻: [${pyChanging.join(',')}] (${pyChanging.length}爻)`);

  if (tsChanging.length !== pyChanging.length ||
      !tsChanging.every((p, i) => p === pyChanging[i])) {
    details.push('❌ 变爻不一致！');
    match = false;
  } else {
    details.push('✅ 变爻一致');
  }

  return { match, details };
}

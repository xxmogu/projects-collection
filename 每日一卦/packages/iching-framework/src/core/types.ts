/**
 * 核心类型定义
 *
 * 所有类型均为不可变(Readonly)数据契约。
 * 每个类型代表一个独立的领域概念，遵循单一职责。
 *
 * 层次结构：Trigram → Line → ChangingLine → Hexagram
 *           → DivinationResult → HexagramReading
 */

import {
  YinYang,
  Wuxing,
  DivinationMethodType,
  WuxingRelation,
} from './enums';

// ============================================================
// 八卦 (3-gram) — 最小卦单元
// ============================================================

/** 八卦 — 三爻组成的卦，六十四卦的基石 */
export interface Trigram {
  readonly name: string;
  readonly symbol: string;
  readonly element: Wuxing;
  readonly direction: string;
  readonly attribute: string;
  readonly nature: string;
  readonly family: string;
  readonly binary: string;   // 上→下 3位二进制
  readonly lines: readonly YinYang[];
}

// ============================================================
// 爻 (Line) — 卦的最小组成单元
// ============================================================

/** 爻 — 卦中的一横 */
export interface Line {
  readonly position: number;   // 1-6, 1=初爻
  readonly nature: YinYang;
  readonly text: string;       // 爻辞原文
  readonly textCN: string;     // 爻辞白话
  readonly isCentral: boolean; // 是否为中位 (2,5)
}

// ============================================================
// 变爻 (ChangingLine)
// ============================================================

/** 变爻 — 阴阳发生变化的爻 */
export interface ChangingLine {
  readonly position: number;
  readonly original: YinYang;
  readonly changed: YinYang;
  readonly originalText: string;
  readonly originalTextCN: string;
  readonly interpretation: string;
}

// ============================================================
// 六十四卦 (Hexagram)
// ============================================================

/** 六十四卦 — 六个爻组成的卦 */
export interface Hexagram {
  readonly index: number;           // 1-64
  readonly name: string;            // 卦名
  readonly nameCN: string;          // 全名 如"乾为天"
  readonly pinyin: string;
  readonly symbol: string;          // Unicode 卦符
  readonly upperTrigram: Trigram;
  readonly lowerTrigram: Trigram;
  readonly binary: string;          // 上→下 6位二进制
  readonly judgment: string;        // 卦辞原文
  readonly judgmentCN: string;      // 卦辞白话
  readonly image: string;           // 大象原文
  readonly imageCN: string;         // 大象白话
  readonly lines: readonly Line[];
  readonly attribute: string;
  readonly element: string;
  readonly direction: string;
}

// ============================================================
// 起卦结果 (DivinationResult)
// ============================================================

/** 完整起卦结果 — 包含本卦及所有衍生卦 */
export interface DivinationResult {
  readonly originalHexagram: Hexagram;
  readonly changingLines: readonly ChangingLine[];
  readonly changedHexagram: Hexagram | null;
  readonly mutualHexagram: Hexagram | null;
  readonly reversedHexagram: Hexagram | null;
  readonly oppositeHexagram: Hexagram | null;
  readonly method: DivinationMethodType;
  readonly timestamp: string;
  readonly seedInfo: Readonly<Record<string, unknown>>;
}

// ============================================================
// 卦象解读 (HexagramReading)
// ============================================================

/** 完整卦象解读 — 七层解读体系 */
export interface HexagramReading {
  readonly result: DivinationResult;
  readonly judgmentReading: string;
  readonly imageReading: string;
  readonly lineReadings: readonly LineReading[];
  readonly changingAnalysis: string;
  readonly mutualReading: string;
  readonly bodyUseAnalysis: BodyUseAnalysis;
  readonly comprehensive: string;
  readonly advice: string;
}

/** 单爻解读 */
export interface LineReading {
  readonly position: number;
  readonly positionName: string;
  readonly natureLabel: string;
  readonly isCentral: string;
  readonly isChanging: string;
  readonly originalText: string;
  readonly explanation: string;
  changeInfo?: string;
}

/** 体用生克分析结果 */
export interface BodyUseAnalysis {
  readonly bodyTrigram: Trigram;
  readonly useTrigram: Trigram;
  readonly bodyName: string;
  readonly useName: string;
  readonly relation: WuxingRelation;
  readonly description: string;
}

// ============================================================
// 每日卦象 (Daily)
// ============================================================

/** 每日卦象记录 */
export interface DailyHexagramRecord {
  readonly date: string;          // YYYY-MM-DD
  readonly hexagramIndex: number; // 1-64
  readonly isSpecial: boolean;
}

// ============================================================
// API 响应契约
// ============================================================

/** 统一 API 成功响应 */
export interface ApiResponse<T> {
  readonly success: true;
  readonly data: T;
}

/** 统一 API 错误响应 */
export interface ApiErrorResponse {
  readonly success: false;
  readonly message: string;
  readonly errors?: Readonly<Record<string, string[]>>;
}

// ============================================================
// 函数签名 I/O 契约类型
// ============================================================

/** 日常算法输入 */
export interface DailyAlgorithmInput {
  readonly dateStr: string;  // YYYY-MM-DD
  readonly epoch?: string;   // 基准日期，默认 2024-01-01
  readonly hour?: number;    // 每日起卦时辰，默认 8 点
}

/** 日常算法输出 */
export interface DailyAlgorithmOutput {
  readonly hexagramIndex: number;
  readonly daysSinceEpoch: number;
  readonly date: string;
  readonly hour: number;
  readonly calendar: 'lunar';
  readonly method: 'meihua-time';
  readonly lunarYear: number;
  readonly lunarMonth: number;
  readonly lunarDay: number;
  readonly isLeapMonth: boolean;
  readonly lunarText: string;
  readonly yearBranch: string;
  readonly yearBranchNumber: number;
  readonly hourBranch: string;
  readonly hourBranchNumber: number;
  readonly upperTrigramNumber: number;
  readonly lowerTrigramNumber: number;
  readonly upperTrigramName: string;
  readonly lowerTrigramName: string;
  readonly movingLine: number;
  readonly sumWithoutHour: number;
  readonly sumWithHour: number;
}

/** 时间起卦输入 */
export interface TimeDivinationInput {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
}

/** 数字起卦输入 */
export interface NumberDivinationInput {
  readonly n1: number;
  readonly n2?: number;
  readonly n3?: number;
}

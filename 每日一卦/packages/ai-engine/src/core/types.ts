/**
 * AI 分析引擎 — 核心类型定义
 * AI analysis engine — core type definitions
 */

// ============================================================
// Divination type
// ============================================================

/** 支持的占卜类型 */
export type DivinationType = 'iching' | 'tarot' | 'bazi' | 'ziwei' | 'astrology' | 'meihua';

// ============================================================
// AI Reading result
// ============================================================

/** AI 解读结果（通用结构） */
export interface AiReading {
  /** 1-2句话概述核心含义 */
  readonly summary: string;
  /** 分析用户所处情境（80-120字） */
  readonly situation: string;
  /** 类型特定的补充解读（iching为变爻分析，tarot为牌阵位置解读，bazi为十神分析等） */
  readonly additional: string;
  /** 具体可行的建议 */
  readonly advice: string;
  /** 需要特别注意的警示点 */
  readonly cautions: string;
  /** 引导用户进一步思考的问题 */
  readonly followUpQuestion: string;
}

// ============================================================
// AI Request / Response
// ============================================================

/** AI 分析请求 */
export interface AiRequest<TContext = unknown> {
  /** 占卜类型 */
  readonly divinationType: DivinationType;
  /** 类型特定的上下文数据 */
  readonly contextData: Readonly<TContext>;
  /** 用户问题（必填，最长160字） */
  readonly question: string;
  /** 请求时间戳（ISO格式，用于缓存） */
  readonly timestamp: string;
}

/** AI 分析响应 */
export interface AiResponse {
  /** 分析唯一ID（用于缓存） */
  readonly id: string;
  /** 使用的模型名称 */
  readonly model: string;
  /** 是否来自缓存 */
  readonly cached: boolean;
  /** 解读结果 */
  readonly reading: Readonly<AiReading>;
  /** Token 用量统计（可选） */
  readonly tokensUsed?: number;
}

// ============================================================
// Per-type context data shapes
// ============================================================

/** 易经卦象摘要（用于AI输入） */
export interface IChingContext {
  readonly hexagramIndex: number;
  readonly contextType: 'daily' | 'manual' | 'history';
  readonly dateStr?: string;
  readonly movingLine?: string;
  readonly hexagram: {
    readonly name: string;
    readonly nameCN: string;
    readonly pinyin: string;
    readonly judgment: string;
    readonly judgmentCN: string;
    readonly image: string;
    readonly imageCN: string;
    readonly upperTrigram: string;
    readonly lowerTrigram: string;
    readonly attribute: string;
    readonly element: string;
    readonly direction: string;
  };
}

/** 塔罗牌摘要 */
export interface TarotCardSummary {
  readonly positionName: string;
  readonly cardName: string;
  readonly cardNameCN: string;
  readonly orientation: 'upright' | 'reversed';
  readonly meaning: string;
}

/** 塔罗牌阵上下文 */
export interface TarotContext {
  readonly spreadType: string;
  readonly spreadNameCN: string;
  readonly cards: ReadonlyArray<TarotCardSummary>;
}

/** 八字四柱摘要 */
export interface BaziPillarSummary {
  readonly pillar: string;
  readonly heavenlyStem: string;
  readonly earthlyBranch: string;
}

/** 八字上下文 */
export interface BaziContext {
  readonly pillars: ReadonlyArray<BaziPillarSummary>;
  readonly dayMaster: string;
  readonly wuxingSummary: string;
}

/** 紫微斗数上下文 */
export interface ZiweiContext {
  readonly birthInfo: string;
  readonly palaces: ReadonlyArray<{
    readonly name: string;
    readonly mainStars: ReadonlyArray<string>;
  }>;
  readonly mingGong: string;
}

/** 西方占星上下文 */
export interface AstrologyContext {
  readonly birthInfo: string;
  readonly sunSign: string;
  readonly moonSign: string;
  readonly ascendant: string;
  readonly majorAspects: ReadonlyArray<string>;
}

/** 梅花易数上下文 */
export interface MeihuaContext {
  readonly upperTrigram: string;
  readonly lowerTrigram: string;
  readonly changingLine: number;
  readonly originalHexagram: string;
  readonly mutualHexagram: string;
  readonly changedHexagram: string;
}

// ============================================================
// Edge Function request body
// ============================================================

/** 发送给 Edge Function 的请求体 */
export interface EdgeFunctionRequest {
  /** 占卜类型 */
  readonly divinationType: DivinationType;
  /** 用户问题（最长160字） */
  readonly question: string;
  /** 类型特定的上下文数据 */
  readonly contextData: Record<string, unknown>;
  /** 请求哈希（用于缓存去重） */
  readonly requestHash: string;
  /** 用户费率层级 */
  readonly userTier: string;
}

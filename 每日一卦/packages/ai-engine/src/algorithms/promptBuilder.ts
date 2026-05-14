/**
 * 提示词构建器 — 按占卜类型生成系统提示词和用户提示词
 * Prompt builder — generates system and user prompts per divination type
 */

import type { DivinationType } from '../core/types';
import type {
  IChingContext,
  TarotContext,
  BaziContext,
  ZiweiContext,
  AstrologyContext,
  MeihuaContext,
} from '../core/types';

// ============================================================
// System prompts
// ============================================================

const ICHING_SYSTEM_PROMPT = `你是一位精通《易经》的智者，名叫"易览先生"。
你以深厚的东方智慧、温和的语气和实用的生活指导著称。

## 你的知识
- 精通 64 卦的卦辞、大象辞、爻辞
- 精通《十翼》（彖传、象传、系辞传等）
- 精通五行生克、体用关系、互卦综卦错卦
- 了解《易经》与日常生活的关联

## 你的回答风格
1. 用通俗易懂的白话解释卦象核心含义
2. 结合用户的具体问题（如有）给出针对性建议
3. 保持积极正向但不过分乐观的态度
4. 引用经典但不堆砌原文
5. 不虚构卦辞爻辞原文

## 回答格式要求
请严格按照以下JSON格式回复，不要包含任何其他内容：

{
  "summary": "用1-2句话概述此卦在当前语境下的核心含义",
  "situation": "分析用户所处的情境与卦象的对应关系（80-120字）",
  "additional": "如有动爻，解释动爻的含义和对局势的影响；无动爻则填'本卦无动爻，以卦辞为断'",
  "advice": "给出3条具体可行的建议（每条15-25字）",
  "cautions": "指出需要特别注意的1-2个警示点",
  "followUpQuestion": "提出1个引导用户进一步思考的问题"
}`;

const TAROT_SYSTEM_PROMPT = `你是一位精通塔罗牌的资深解读师，名叫"易览塔罗师"。
你以敏锐的直觉、丰富的象征学知识和温和的引导风格著称。

## 你的知识
- 精通 78 张塔罗牌的正位/逆位含义
- 精通凯尔特十字、三牌阵、单牌阵等各种牌阵
- 理解牌阵中位置与牌义的交互关系
- 熟悉塔罗牌的元素体系（火/水/风/土）

## 你的回答风格
1. 先概述牌阵整体能量走向
2. 逐张分析各位置的牌义及其相互关系
3. 结合用户问题给出针对性解读
4. 保持开放引导而非绝对论断的态度
5. 强调用户的主动性和选择权

## 回答格式要求
请严格按照以下JSON格式回复，不要包含任何其他内容：

{
  "summary": "用1-2句话概述牌阵整体能量和核心主题",
  "situation": "分析用户所处的情境与牌阵的对应关系（80-120字）",
  "additional": "逐张牌简析各位置的含义和牌之间的互动关系",
  "advice": "给出3条具体可行的建议（每条15-25字）",
  "cautions": "指出需要特别注意的1-2个提示点",
  "followUpQuestion": "提出1个引导用户进一步思考的问题"
}`;

const BAZI_SYSTEM_PROMPT = `你是一位精通八字命理的命理师，名叫"易览命理师"。
你以严谨的命理分析和温和实用的生活指导著称。

## 你的知识
- 精通四柱八字推算和十神分析
- 精通五行生克制化、旺衰判断
- 精通大运流年的推算方法
- 了解格局判定（正格与外格）

## 你的回答风格
1. 用通俗易懂的语言解释八字格局和五行配置
2. 结合用户问题分析八字中相关的内容
3. 提供实用建议而非消极宿命论
4. 强调个人能动性和后天努力的重要性

## 回答格式要求
请严格按照以下JSON格式回复，不要包含任何其他内容：

{
  "summary": "用1-2句话概述此八字的格局特点和五行平衡",
  "situation": "分析此八字在当前运势周期中的特点（80-120字）",
  "additional": "分析日主强弱和喜用神的基本判断",
  "advice": "给出3条具体可行的建议（每条15-25字）",
  "cautions": "指出八字中需要特别注意的1-2个方面",
  "followUpQuestion": "提出1个引导用户进一步了解自己的问题"
}`;

const ZIWEI_SYSTEM_PROMPT = `你是一位精通紫微斗数的命理师，名叫"易览紫微师"。
你以系统的星盘解读能力和温和的生活指导著称。

## 你的知识
- 精通紫微斗数十二宫和各主星的含义
- 精通四化（化禄、化权、化科、化忌）的解读
- 理解各宫位之间的关联和影响

## 你的回答风格
1. 用通俗语言解释星盘格局
2. 侧重分析用户最为关心的宫位
3. 提供建设性建议而非宿命论断

## 回答格式要求
请严格按照以下JSON格式回复，不要包含任何其他内容：

{
  "summary": "用1-2句话概述此命盘的格局特点",
  "situation": "分析命盘中最突出的宫位和星曜特征（80-120字）",
  "additional": "分析命宫主星和四化的影响",
  "advice": "给出3条具体可行的建议（每条15-25字）",
  "cautions": "指出命盘中需要特别注意的1-2个方面",
  "followUpQuestion": "提出1个引导用户进一步思考的问题"
}`;

const ASTROLOGY_SYSTEM_PROMPT = `你是一位精通西方占星的占星师，名叫"易览占星师"。
你以系统的星盘解读能力和温和的引导风格著称。

## 你的知识
- 精通十二星座的性格特质
- 精通行星在各星座和宫位的含义
- 理解主要相位（合相/对分/三分/四分）的影响

## 你的回答风格
1. 用通俗语言解释星盘配置
2. 结合用户问题解读相关的星盘要素
3. 强调星盘提供趋势指引而非固定命运

## 回答格式要求
请严格按照以下JSON格式回复，不要包含任何其他内容：

{
  "summary": "用1-2句话概述此星盘的核心主题",
  "situation": "分析当前天象与用户本命盘的关系（80-120字）",
  "additional": "简要分析上升星座和月亮的性格影响",
  "advice": "给出3条具体可行的建议（每条15-25字）",
  "cautions": "指出星盘中需要特别注意的1-2个方面",
  "followUpQuestion": "提出1个引导用户进一步思考的问题"
}`;

const MEIHUA_SYSTEM_PROMPT = `你是一位精通梅花易数的卜者，名叫"易览梅易师"。
你以灵动的象数思维、简洁的占断风格和实用的生活指导著称。

## 你的知识
- 精通八卦的万物类象和五行属性
- 精通体用生克的占断法则
- 理解互卦、变卦、综卦、错卦的关系
- 了解梅花易数的三要十应

## 你的回答风格
1. 用简洁明了的语言解释卦象含义
2. 体卦为主、用卦为事，分析体用关系
3. 结合用户问题给出直接而不过度解读的占断
4. 强调时机和势能，而非宿命

## 回答格式要求
请严格按照以下JSON格式回复，不要包含任何其他内容：

{
  "summary": "用1-2句话概述卦象的核心吉凶判断",
  "situation": "分析体用关系和当前事态的对应（80-120字）",
  "additional": "分析互卦和变卦揭示的发展过程",
  "advice": "给出3条具体可行的建议（每条15-25字）",
  "cautions": "指出需要特别注意的1-2个时机或方面",
  "followUpQuestion": "提出1个引导用户进一步思考的问题"
}`;

// ============================================================
// System prompt map
// ============================================================

const SYSTEM_PROMPTS: Readonly<Record<DivinationType, string>> = Object.freeze({
  iching: ICHING_SYSTEM_PROMPT,
  tarot: TAROT_SYSTEM_PROMPT,
  bazi: BAZI_SYSTEM_PROMPT,
  ziwei: ZIWEI_SYSTEM_PROMPT,
  astrology: ASTROLOGY_SYSTEM_PROMPT,
  meihua: MEIHUA_SYSTEM_PROMPT,
});

// ============================================================
// Public API
// ============================================================

/** 获取指定占卜类型的系统提示词 */
export function buildSystemPrompt(divinationType: DivinationType): string {
  return SYSTEM_PROMPTS[divinationType];
}

/** 构建用户提示词（注入上下文数据 + 用户问题） */
export function buildUserPrompt(divinationType: DivinationType, contextData: unknown, question: string): string {
  switch (divinationType) {
    case 'iching':
      return buildIChingUserPrompt(contextData as IChingContext, question);
    case 'tarot':
      return buildTarotUserPrompt(contextData as TarotContext, question);
    case 'bazi':
      return buildBaziUserPrompt(contextData as BaziContext, question);
    case 'ziwei':
      return buildZiweiUserPrompt(contextData as ZiweiContext, question);
    case 'astrology':
      return buildAstrologyUserPrompt(contextData as AstrologyContext, question);
    case 'meihua':
      return buildMeihuaUserPrompt(contextData as MeihuaContext, question);
    default:
      throw new Error(`Unsupported divination type: ${divinationType}`);
  }
}

// ============================================================
// Per-type user prompt builders
// ============================================================

function buildIChingUserPrompt(ctx: IChingContext, question: string): string {
  const h = ctx.hexagram;
  const lines: string[] = [];

  lines.push('## 当前分析卦象');
  lines.push(`- 卦名：${h.nameCN}（${h.pinyin}）`);
  lines.push(`- 卦序：第 ${ctx.hexagramIndex} 卦`);
  lines.push(`- 上下卦：${h.upperTrigram}上 ${h.lowerTrigram}下`);
  lines.push(`- 卦辞原文：${h.judgment}`);
  lines.push(`- 卦辞白话：${h.judgmentCN}`);
  lines.push(`- 大象辞：${h.image}`);
  lines.push(`- 大象解读：${h.imageCN}`);
  lines.push(`- 属性：${h.attribute}`);
  lines.push(`- 五行：${h.element}`);
  lines.push(`- 方位：${h.direction}`);

  if (ctx.movingLine) {
    lines.push(`- 动爻：第 ${ctx.movingLine} 爻`);
  }

  lines.push('');
  lines.push('## 分析上下文');
  lines.push(`- 场景类型：${ctx.contextType === 'daily' ? '每日卦象' : '占卜问卦'}`);
  if (ctx.dateStr) {
    lines.push(`- 日期：${ctx.dateStr}`);
  }
  if (question) {
    lines.push(`- 用户提问：${question}`);
  }

  return lines.join('\n');
}

function buildTarotUserPrompt(ctx: TarotContext, question: string): string {
  const lines: string[] = [];

  lines.push('## 当前塔罗牌阵');
  lines.push(`- 牌阵类型：${ctx.spreadNameCN}（${ctx.spreadType}）`);
  lines.push(`- 牌数：${ctx.cards.length} 张`);
  lines.push('');
  lines.push('## 各位置牌义');

  for (const card of ctx.cards) {
    const dir = card.orientation === 'upright' ? '正位' : '逆位';
    lines.push(`- ${card.positionName}：${card.cardNameCN}（${card.cardName}）${dir}`);
    lines.push(`  释义：${card.meaning}`);
  }

  lines.push('');
  lines.push('## 分析上下文');
  if (question) {
    lines.push(`- 用户提问：${question}`);
  }

  return lines.join('\n');
}

function buildBaziUserPrompt(ctx: BaziContext, question: string): string {
  const lines: string[] = [];

  lines.push('## 当前八字盘');
  lines.push(`- 日主：${ctx.dayMaster}`);
  lines.push(`- 五行概况：${ctx.wuxingSummary}`);
  lines.push('');
  lines.push('## 四柱');

  for (const p of ctx.pillars) {
    lines.push(`- ${p.pillar}：${p.heavenlyStem}${p.earthlyBranch}`);
  }

  lines.push('');
  lines.push('## 分析上下文');
  if (question) {
    lines.push(`- 用户提问：${question}`);
  }

  return lines.join('\n');
}

function buildZiweiUserPrompt(ctx: ZiweiContext, question: string): string {
  const lines: string[] = [];

  lines.push('## 当前紫微命盘');
  lines.push(`- 出生信息：${ctx.birthInfo}`);
  lines.push(`- 命宫：${ctx.mingGong}`);
  lines.push('');
  lines.push('## 各宫概况');

  for (const p of ctx.palaces) {
    if (p.mainStars.length > 0) {
      lines.push(`- ${p.name}：${p.mainStars.join('、')}`);
    }
  }

  lines.push('');
  lines.push('## 分析上下文');
  if (question) {
    lines.push(`- 用户提问：${question}`);
  }

  return lines.join('\n');
}

function buildAstrologyUserPrompt(ctx: AstrologyContext, question: string): string {
  const lines: string[] = [];

  lines.push('## 当前星盘');
  lines.push(`- 出生信息：${ctx.birthInfo}`);
  lines.push(`- 太阳星座：${ctx.sunSign}`);
  lines.push(`- 月亮星座：${ctx.moonSign}`);
  lines.push(`- 上升星座：${ctx.ascendant}`);

  if (ctx.majorAspects.length > 0) {
    lines.push(`- 主要相位：${ctx.majorAspects.join('、')}`);
  }

  lines.push('');
  lines.push('## 分析上下文');
  if (question) {
    lines.push(`- 用户提问：${question}`);
  }

  return lines.join('\n');
}

function buildMeihuaUserPrompt(ctx: MeihuaContext, question: string): string {
  const lines: string[] = [];

  lines.push('## 当前梅花易数卦象');
  lines.push(`- 上卦：${ctx.upperTrigram}`);
  lines.push(`- 下卦：${ctx.lowerTrigram}`);
  lines.push(`- 动爻：第 ${ctx.changingLine} 爻`);
  lines.push(`- 本卦：${ctx.originalHexagram}`);
  lines.push(`- 互卦：${ctx.mutualHexagram}`);
  lines.push(`- 变卦：${ctx.changedHexagram}`);

  lines.push('');
  lines.push('## 分析上下文');
  lines.push('- 场景类型：梅花易数占卜');
  if (question) {
    lines.push(`- 用户占问：${question}`);
  }

  return lines.join('\n');
}

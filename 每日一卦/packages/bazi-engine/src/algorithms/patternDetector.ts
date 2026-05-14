/**
 * 格局判定算法 — Pattern Detector
 *
 * 基于子平八字理论判定八字格局类型。
 * 正格（八格）以月支藏干透出取格，
 * 外格包括从格、化格、建禄格、月刃格。
 */
import type { Pillar } from '../core/types';
import { TIANGAN_WUXING } from '../core/data';

/** 格局判定结果 */
export interface PatternResult {
  /** 格局名称 */
  readonly name: string;
  /** 格局类型：正格 / 外格 */
  readonly type: '正格' | '外格';
  /** 格局描述 */
  readonly description: string;
}

/**
 * 判定八字格局
 * @param monthPillar 月柱
 * @param allPillars 全部四柱
 * @param dayGan 日干
 * @param dayWuxingCount 日主五行在命局中出现次数
 */
export function detectPattern(
  monthPillar: Pillar,
  allPillars: readonly Pillar[],
  dayGan: string,
  dayWuxingCount: number,
): PatternResult {
  // 收集四柱所有透出的天干
  const allGans = allPillars.map(p => p.gan);

  // 月支藏干
  const monthHidden = monthPillar.hiddenStems;

  // === 外格判定 ===

  // 从强格：日主极旺(>=5)，无克泄
  if (dayWuxingCount >= 5) {
    return {
      name: '从强格',
      type: '外格',
      description: '日主极旺，五行偏于一方，以顺势为用，从强神而去',
    };
  }

  // 从弱格：日主极弱(<=1)，财官食伤旺
  if (dayWuxingCount <= 1) {
    return {
      name: '从弱格',
      type: '外格',
      description: '日主极弱，命局财官食伤强旺，从弱势而去',
    };
  }

  // 建禄格：月支为日主禄地（甲禄在寅、乙禄在卯等）
  const luMap: Record<string, string> = {
    '甲': '寅', '乙': '卯', '丙': '巳', '丁': '午',
    '戊': '巳', '己': '午', '庚': '申', '辛': '酉',
    '壬': '亥', '癸': '子',
  };
  if (luMap[dayGan] === monthPillar.zhi) {
    return {
      name: '建禄格',
      type: '外格',
      description: '日主得月令禄地，自身强旺，以财官为用',
    };
  }

  // 月刃格：月支为日主羊刃（甲刃在卯、丙戊刃在午等）
  const renMap: Record<string, string> = {
    '甲': '卯', '丙': '午', '戊': '午', '庚': '酉', '壬': '子',
  };
  if (renMap[dayGan] === monthPillar.zhi) {
    return {
      name: '月刃格',
      type: '外格',
      description: '日主得月令羊刃，刚强之极，需官杀制伏',
    };
  }

  // === 正格判定：月支藏干透出取格 ===

  const normalPatterns: PatternResult[] = [];

  for (const [hiddenGan] of monthHidden) {
    if (allGans.includes(hiddenGan)) {
      const pattern = getNormalPattern(dayGan, hiddenGan);
      if (pattern) {normalPatterns.push(pattern);}
    }
  }

  if (normalPatterns.length > 0) {
    return normalPatterns[0]; // 取第一个透出的格局
  }

  // 无透出，以月支五行取格
  const pattern = getPatternByZhi(dayGan, monthPillar.zhi);
  return pattern ?? { name: '杂格', type: '正格', description: '格局不清，以五行流通论' };
}

/** 根据透出天干和日主关系确定格局 */
function getNormalPattern(dayGan: string, hiddenGan: string): PatternResult | null {
  const myElement = TIANGAN_WUXING[dayGan];
  const tElement = TIANGAN_WUXING[hiddenGan];

  if (myElement === tElement) {return null;}

  // 正官格：克我且异阴阳
  if (isOvercomeMe(myElement, tElement)) {
    return {
      name: '正官格',
      type: '正格',
      description: '月令正官透出，为人正直守规，有管理才能，宜配印星',
    };
  }

  // 七杀格：克我且同阴阳（由具体区分在下一步）
  // 偏印格：生我且同阴阳
  if (isGenerateMe(myElement, tElement)) {
    return {
      name: '正印格',
      type: '正格',
      description: '月令印星透出，聪明好学，得长辈助力，以官杀为喜',
    };
  }

  // 食神/伤官格：我生
  if (isIGenerate(myElement, tElement)) {
    return {
      name: '食神格',
      type: '正格',
      description: '月令食伤透出，才华横溢，有创造力，以印星制衡',
    };
  }

  // 偏财/正财格：我克
  if (isIOvercome(myElement, tElement)) {
    return {
      name: '正财格',
      type: '正格',
      description: '月令财星透出，善于理财经营，务实稳健，需身强担财',
    };
  }

  return null;
}

/** 以月支五行取格局（无透出时） */
function getPatternByZhi(dayGan: string, monthZhi: string): PatternResult | null {
  const zhiWuxingMap: Record<string, string> = {
    '寅': '木', '卯': '木', '巳': '火', '午': '火',
    '辰': '土', '戌': '土', '丑': '土', '未': '土',
    '申': '金', '酉': '金', '亥': '水', '子': '水',
  };
  const myElement = TIANGAN_WUXING[dayGan];
  const zhiElement = zhiWuxingMap[monthZhi] ?? '土';

  if (myElement === zhiElement) {return { name: '建禄格', type: '外格', description: '月令比肩，建禄得令' };}
  if (isOvercomeMe(myElement, zhiElement)) {return { name: '正官格', type: '正格', description: '月令官星当权' };}
  if (isGenerateMe(myElement, zhiElement)) {return { name: '正印格', type: '正格', description: '月令印星当权' };}
  if (isIGenerate(myElement, zhiElement)) {return { name: '食神格', type: '正格', description: '月令食伤当权' };}
  if (isIOvercome(myElement, zhiElement)) {return { name: '正财格', type: '正格', description: '月令财星当权' };}

  return null;
}

// 五行生克关系（x克y）
const keRelation: Record<string, string> = { '木': '土', '火': '金', '土': '水', '金': '木', '水': '火' };
// 五行生克关系（x生y）
const shengRelation: Record<string, string> = { '木': '火', '火': '土', '土': '金', '金': '水', '水': '木' };

function isIOvercome(my: string, target: string): boolean { return keRelation[my] === target; }
function isOvercomeMe(my: string, target: string): boolean { return keRelation[target] === my; }
function isIGenerate(my: string, target: string): boolean { return shengRelation[my] === target; }
function isGenerateMe(my: string, target: string): boolean { return shengRelation[target] === my; }

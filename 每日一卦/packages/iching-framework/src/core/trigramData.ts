/**
 * 八卦基础数据原子
 *
 * 不可变常量数据。八个卦是所有计算的基础。
 * 先天八卦数序：乾1 兑2 离3 震4 巽5 坎6 艮7 坤8
 */

import { YinYang, Wuxing } from './enums';
import type { Trigram } from './types';

/** 八卦 Map — O(1) 按名查找 */
export const TRIGRAM_MAP: ReadonlyMap<string, Trigram> = new Map(
  Object.entries({
    乾: {
      name: '乾', symbol: '☰', element: Wuxing.JIN,
      direction: '西北', attribute: '健', nature: '天', family: '父',
      binary: '111', lines: [YinYang.YANG, YinYang.YANG, YinYang.YANG],
    },
    兑: {
      name: '兑', symbol: '☱', element: Wuxing.JIN,
      direction: '西', attribute: '悦', nature: '泽', family: '少女',
      binary: '011', lines: [YinYang.YIN, YinYang.YANG, YinYang.YANG],
    },
    离: {
      name: '离', symbol: '☲', element: Wuxing.HUO,
      direction: '南', attribute: '丽', nature: '火', family: '中女',
      binary: '101', lines: [YinYang.YANG, YinYang.YIN, YinYang.YANG],
    },
    震: {
      name: '震', symbol: '☳', element: Wuxing.MU,
      direction: '东', attribute: '动', nature: '雷', family: '长男',
      binary: '001', lines: [YinYang.YIN, YinYang.YIN, YinYang.YANG],
    },
    巽: {
      name: '巽', symbol: '☴', element: Wuxing.MU,
      direction: '东南', attribute: '入', nature: '风', family: '长女',
      binary: '110', lines: [YinYang.YANG, YinYang.YANG, YinYang.YIN],
    },
    坎: {
      name: '坎', symbol: '☵', element: Wuxing.SHUI,
      direction: '北', attribute: '陷', nature: '水', family: '中男',
      binary: '010', lines: [YinYang.YIN, YinYang.YANG, YinYang.YIN],
    },
    艮: {
      name: '艮', symbol: '☶', element: Wuxing.TU,
      direction: '东北', attribute: '止', nature: '山', family: '少男',
      binary: '100', lines: [YinYang.YANG, YinYang.YIN, YinYang.YIN],
    },
    坤: {
      name: '坤', symbol: '☷', element: Wuxing.TU,
      direction: '西南', attribute: '顺', nature: '地', family: '母',
      binary: '000', lines: [YinYang.YIN, YinYang.YIN, YinYang.YIN],
    },
  }) as [string, Trigram][]
);

/**
 * 先天八卦数 → 卦名映射
 * 乾1 兑2 离3 震4 巽5 坎6 艮7 坤8
 */
export const XIANTIAN_NUMBER_TO_NAME: ReadonlyMap<number, string> = new Map([
  [1, '乾'], [2, '兑'], [3, '离'], [4, '震'],
  [5, '巽'], [6, '坎'], [7, '艮'], [8, '坤'],
]);

/** 卦名 → 先天八卦数映射 */
export const NAME_TO_XIANTIAN_NUMBER: ReadonlyMap<string, number> = new Map(
  Array.from(XIANTIAN_NUMBER_TO_NAME.entries()).map(([k, v]) => [v, k])
);

/**
 * 五行相生：木→火→土→金→水→木
 */
export const WUXING_GENERATE: ReadonlyMap<Wuxing, Wuxing> = new Map([
  [Wuxing.MU, Wuxing.HUO],
  [Wuxing.HUO, Wuxing.TU],
  [Wuxing.TU, Wuxing.JIN],
  [Wuxing.JIN, Wuxing.SHUI],
  [Wuxing.SHUI, Wuxing.MU],
]);

/**
 * 五行相克：木→土→水→火→金→木
 */
export const WUXING_RESTRICT: ReadonlyMap<Wuxing, Wuxing> = new Map([
  [Wuxing.MU, Wuxing.TU],
  [Wuxing.TU, Wuxing.SHUI],
  [Wuxing.SHUI, Wuxing.HUO],
  [Wuxing.HUO, Wuxing.JIN],
  [Wuxing.JIN, Wuxing.MU],
]);

/** 地支 */
export const DIZHI: readonly string[] = [
  '子', '丑', '寅', '卯', '辰', '巳',
  '午', '未', '申', '酉', '戌', '亥',
];

/** 天干 */
export const TIANGAN: readonly string[] = [
  '甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸',
];

/** 生肖 */
export const SHENGXIAO: readonly string[] = [
  '鼠', '牛', '虎', '兔', '龙', '蛇',
  '马', '羊', '猴', '鸡', '狗', '猪',
];

/**
 * 地支 → 八卦映射（后天八卦方位）
 */
export const DIZHI_TO_TRIGRAM: ReadonlyMap<string, string> = new Map([
  ['子', '坎'], ['丑', '艮'], ['寅', '艮'],
  ['卯', '震'], ['辰', '巽'], ['巳', '巽'],
  ['午', '离'], ['未', '坤'], ['申', '坤'],
  ['酉', '兑'], ['戌', '乾'], ['亥', '乾'],
]);

// ============================================================
// 纯函数：八卦查询原子
// ============================================================

/**
 * 根据先天八卦数(1-8)获取八卦对象
 * 纯函数，输出由输入唯一确定。
 */
export function getTrigramByNumber(num: number): Trigram | null {
  const name = XIANTIAN_NUMBER_TO_NAME.get(num);
  return name ? TRIGRAM_MAP.get(name) ?? null : null;
}

/**
 * 根据三爻二进制获取八卦对象
 * @param binary 上→下 3位二进制，如 "111"
 */
export function getTrigramByBinary(binary: string): Trigram | null {
  for (const trigram of TRIGRAM_MAP.values()) {
    if (trigram.binary === binary) {return trigram;}
  }
  return null;
}

/**
 * 分析两卦五行关系
 * 纯函数：输出仅由输入的两个卦的五行属性决定。
 */
export function analyzeWuxingRelation(a: Trigram, b: Trigram): {
  relation: string;
  description: string;
} {
  const ae = a.element;
  const be = b.element;

  if (ae === be) {
    return { relation: '比和', description: `体卦${a.name}(${ae})与用卦${b.name}(${be})五行相同，为比和之象。主客和谐，万事顺遂。` };
  }
  if (WUXING_GENERATE.get(ae) === be) {
    return { relation: '生', description: `体卦${a.name}(${ae})生用卦${b.name}(${be})，为体生用之象。自身精力有消耗，宜柔顺应事。` };
  }
  if (WUXING_GENERATE.get(be) === ae) {
    return { relation: '被生', description: `用卦${b.name}(${be})生体卦${a.name}(${ae})，为用生体之象。外力来助，有贵人扶持。大吉之象。` };
  }
  if (WUXING_RESTRICT.get(ae) === be) {
    return { relation: '克', description: `体卦${a.name}(${ae})克用卦${b.name}(${be})，为体克用之象。事可成但需付出较大心力。` };
  }
  if (WUXING_RESTRICT.get(be) === ae) {
    return { relation: '被克', description: `用卦${b.name}(${be})克体卦${a.name}(${ae})，为用克体之象。外在环境制约自身，宜等待时机。` };
  }
  return { relation: '未知', description: '五行关系未确定。' };
}

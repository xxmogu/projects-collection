/**
 * 六十四卦爻辞数据加载器
 *
 * 爻辞数据现已完整内嵌于 data/zhouyi_64_hexagrams.json，
 * 由 core/hexagramData.ts 的 buildHexagram() 在加载时自动解析。
 * 本模块仅提供便捷查询与特殊爻辞常量。
 */

import { HEXAGRAM_MAP } from '../core/hexagramData';
import type { Hexagram } from '../core/types';

/** 获取指定卦的所有爻辞（索引1-64） */
export function getLinesForHexagram(index: number): Hexagram['lines'] {
  const hex = HEXAGRAM_MAP.get(index);
  if (!hex) {throw new Error(`Hexagram ${index} not found`);}
  return hex.lines;
}

/** 用九/用六特殊爻辞 — 乾卦六爻皆变时用九，坤卦六爻皆变时用六 */
export const YONG_JIU = {
  text: '用九：见群龙无首，吉',
  textCN: '群龙出现而没有一个自居为首，吉祥。天德不可为首，刚而能柔。',
};

export const YONG_LIU = {
  text: '用六：利永贞',
  textCN: '利于永远坚守正道。坤德在于柔顺持久。',
};

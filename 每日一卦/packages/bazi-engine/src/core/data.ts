/**
 * 八字基础数据
 * 十天干、十二地支、五行生克、藏干等命理基础数据
 */
import { YinYang, WuxingElement } from './enums';

// ---- 十天干 ----
export const TIANGAN: readonly string[] = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];

// 天干阴阳
export const TIANGAN_YINYANG: Readonly<Record<string, YinYang>> = {
  '甲': YinYang.YANG, '乙': YinYang.YIN,
  '丙': YinYang.YANG, '丁': YinYang.YIN,
  '戊': YinYang.YANG, '己': YinYang.YIN,
  '庚': YinYang.YANG, '辛': YinYang.YIN,
  '壬': YinYang.YANG, '癸': YinYang.YIN,
};

// 天干五行
export const TIANGAN_WUXING: Readonly<Record<string, WuxingElement>> = {
  '甲': WuxingElement.WOOD, '乙': WuxingElement.WOOD,
  '丙': WuxingElement.FIRE, '丁': WuxingElement.FIRE,
  '戊': WuxingElement.EARTH, '己': WuxingElement.EARTH,
  '庚': WuxingElement.METAL, '辛': WuxingElement.METAL,
  '壬': WuxingElement.WATER, '癸': WuxingElement.WATER,
};

// ---- 十二地支 ----
export const DIZHI: readonly string[] = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];

// 地支阴阳
export const DIZHI_YINYANG: Readonly<Record<string, YinYang>> = {
  '子': YinYang.YANG, '丑': YinYang.YIN,
  '寅': YinYang.YANG, '卯': YinYang.YIN,
  '辰': YinYang.YANG, '巳': YinYang.YIN,
  '午': YinYang.YANG, '未': YinYang.YIN,
  '申': YinYang.YANG, '酉': YinYang.YIN,
  '戌': YinYang.YANG, '亥': YinYang.YIN,
};

// 地支五行
export const DIZHI_WUXING: Readonly<Record<string, WuxingElement>> = {
  '子': WuxingElement.WATER, '丑': WuxingElement.EARTH,
  '寅': WuxingElement.WOOD,   '卯': WuxingElement.WOOD,
  '辰': WuxingElement.EARTH,  '巳': WuxingElement.FIRE,
  '午': WuxingElement.FIRE,   '未': WuxingElement.EARTH,
  '申': WuxingElement.METAL,  '酉': WuxingElement.METAL,
  '戌': WuxingElement.EARTH,  '亥': WuxingElement.WATER,
};

// 地支藏干（传统三合法）
export const DIZHI_HIDDEN_STEMS: Readonly<Record<string, ReadonlyArray<[string, number]>>> = {
  '子': [['癸', 10]],
  '丑': [['己', 6], ['癸', 2], ['辛', 2]],
  '寅': [['甲', 6], ['丙', 2], ['戊', 2]],
  '卯': [['乙', 10]],
  '辰': [['戊', 6], ['乙', 2], ['癸', 2]],
  '巳': [['丙', 6], ['戊', 2], ['庚', 2]],
  '午': [['丁', 6], ['己', 4]],
  '未': [['己', 6], ['丁', 2], ['乙', 2]],
  '申': [['庚', 6], ['壬', 2], ['戊', 2]],
  '酉': [['辛', 10]],
  '戌': [['戊', 6], ['辛', 2], ['丁', 2]],
  '亥': [['壬', 6], ['甲', 4]],
};

// ---- 六十甲子 ----
export const SEXAGENARY_CYCLE: ReadonlyArray<readonly [string, string]> = (() => {
  const result: Array<[string, string]> = [];
  for (let i = 0; i < 60; i++) {
    result.push([TIANGAN[i % 10], DIZHI[i % 12]]);
  }
  return result;
})();

// 六十甲子索引
export const GANZHI_INDEX: Readonly<Record<string, number>> = (() => {
  const map: Record<string, number> = {};
  SEXAGENARY_CYCLE.forEach(([g, z], i) => {
    map[`${g}${z}`] = i;
  });
  return map;
})();

// ---- 纳音五行（六十甲子纳音表） ----
export const NAYIN_WUXING: Readonly<Record<number, WuxingElement>> = (() => {
  const map: Record<number, WuxingElement> = {};
  const initial: ReadonlyArray<readonly [number, WuxingElement]> = [
    // 金
    ...([0, 1, 30, 31, 42, 43].map(i => [i, WuxingElement.METAL] as const)),
    // 木
    ...([2, 3, 44, 45, 56, 57].map(i => [i, WuxingElement.WOOD] as const)),
    // 水
    ...([4, 5, 18, 19, 32, 33].map(i => [i, WuxingElement.WATER] as const)),
    // 火
    ...([6, 7, 20, 21, 46, 47].map(i => [i, WuxingElement.FIRE] as const)),
    // 土
    ...([8, 9, 22, 23, 34, 35].map(i => [i, WuxingElement.EARTH] as const)),
    // 剩余补全
    [10, WuxingElement.WATER], [11, WuxingElement.WATER],
    [12, WuxingElement.EARTH], [13, WuxingElement.EARTH],
    [14, WuxingElement.FIRE], [15, WuxingElement.FIRE],
    [16, WuxingElement.METAL], [17, WuxingElement.METAL],
    [24, WuxingElement.FIRE], [25, WuxingElement.FIRE],
    [26, WuxingElement.WATER], [27, WuxingElement.WATER],
    [28, WuxingElement.EARTH], [29, WuxingElement.EARTH],
    [36, WuxingElement.WOOD], [37, WuxingElement.WOOD],
    [38, WuxingElement.METAL], [39, WuxingElement.METAL],
    [40, WuxingElement.WATER], [41, WuxingElement.WATER],
    [48, WuxingElement.EARTH], [49, WuxingElement.EARTH],
    [50, WuxingElement.FIRE], [51, WuxingElement.FIRE],
    [52, WuxingElement.METAL], [53, WuxingElement.METAL],
    [54, WuxingElement.WOOD], [55, WuxingElement.WOOD],
    [58, WuxingElement.WATER], [59, WuxingElement.WATER],
  ];
  for (const [idx, elem] of initial) {
    if (!(idx in map)) {map[idx] = elem;}
  }
  return map;
})();

// 时辰对应表
export const HOUR_TO_DIZHI: Readonly<Record<number, string>> = {
  0: '子', 1: '子', 2: '丑', 3: '丑',
  4: '寅', 5: '寅', 6: '卯', 7: '卯',
  8: '辰', 9: '辰', 10: '巳', 11: '巳',
  12: '午', 13: '午', 14: '未', 15: '未',
  16: '申', 17: '申', 18: '酉', 19: '酉',
  20: '戌', 21: '戌', 22: '亥', 23: '亥',
};

// 月柱地支对应表
export const MONTH_DIZHI: Readonly<Record<number, string>> = {
  1: '寅', 2: '卯', 3: '辰', 4: '巳', 5: '午', 6: '未',
  7: '申', 8: '酉', 9: '戌', 10: '亥', 11: '子', 12: '丑',
};

// ---- 节气计算 ----
export interface JieqiInfo {
  readonly month: number;
  readonly name: string;
  readonly day: number;
  readonly isJie: boolean;
}

// 24节气近似日期（平年基准）
export const JIEQI_APPROX: ReadonlyArray<JieqiInfo> = [
  { month: 1, name: '小寒', day: 6, isJie: true },
  { month: 1, name: '大寒', day: 20, isJie: false },
  { month: 2, name: '立春', day: 4, isJie: true },
  { month: 2, name: '雨水', day: 19, isJie: false },
  { month: 3, name: '惊蛰', day: 6, isJie: true },
  { month: 3, name: '春分', day: 21, isJie: false },
  { month: 4, name: '清明', day: 5, isJie: true },
  { month: 4, name: '谷雨', day: 20, isJie: false },
  { month: 5, name: '立夏', day: 6, isJie: true },
  { month: 5, name: '小满', day: 21, isJie: false },
  { month: 6, name: '芒种', day: 6, isJie: true },
  { month: 6, name: '夏至', day: 22, isJie: false },
  { month: 7, name: '小暑', day: 7, isJie: true },
  { month: 7, name: '大暑', day: 23, isJie: false },
  { month: 8, name: '立秋', day: 8, isJie: true },
  { month: 8, name: '处暑', day: 23, isJie: false },
  { month: 9, name: '白露', day: 8, isJie: true },
  { month: 9, name: '秋分', day: 23, isJie: false },
  { month: 10, name: '寒露', day: 8, isJie: true },
  { month: 10, name: '霜降', day: 24, isJie: false },
  { month: 11, name: '立冬', day: 8, isJie: true },
  { month: 11, name: '小雪', day: 22, isJie: false },
  { month: 12, name: '大雪', day: 7, isJie: true },
  { month: 12, name: '冬至', day: 22, isJie: false },
];

// 节→月支对应
export const JIE_TO_MONTH_DIZHI: Readonly<Record<string, string>> = {
  '立春': '寅', '惊蛰': '卯', '清明': '辰', '立夏': '巳',
  '芒种': '午', '小暑': '未', '立秋': '申', '白露': '酉',
  '寒露': '戌', '立冬': '亥', '大雪': '子', '小寒': '丑',
};

/**
 * 五行强弱分析算法
 * 统计四柱中五行出现次数（含藏干加权）
 */
import type { Pillar } from '../core/types';
import { TIANGAN_WUXING } from '../core/data';

/**
 * 统计四柱中五行出现次数
 * 天干直接计数(1)，地支主气计数(1)，藏干加权计数(weight/10)
 */
export function countWuxing(pillars: readonly Pillar[]): Record<string, number> {
  const count: Record<string, number> = { '金': 0, '木': 0, '水': 0, '火': 0, '土': 0 };
  for (const pillar of pillars) {
    count[pillar.ganWuxing] += 1;
    count[pillar.zhiWuxing] += 1;
    for (const [hiddenGan, weight] of pillar.hiddenStems) {
      const elem = TIANGAN_WUXING[hiddenGan];
      count[elem] += weight / 10;
    }
  }
  return count;
}

/**
 * 生成五行综合分析
 * 判断日主强弱、找出最旺最弱五行
 */
export function analyzeWuxing(
  dayGan: string,
  wuxingCount: Record<string, number>,
): string {
  const element = TIANGAN_WUXING[dayGan];
  const total = Object.values(wuxingCount).reduce((a, b) => a + b, 0);

  const parts: string[] = [];
  parts.push(`日主${dayGan}（${element}命）`);

  if (total > 0) {
    let dominant: string = '土';
    let weak: string = '金';
    let maxVal = -1;
    let minVal = Infinity;
    for (const [k, v] of Object.entries(wuxingCount)) {
      if (v > maxVal) { maxVal = v; dominant = k; }
      if (v < minVal) { minVal = v; weak = k; }
    }
    parts.push(`五行中${wuxingCount[dominant].toFixed(1)}${dominant}最旺，${wuxingCount[weak].toFixed(1)}${weak}最弱`);
  }

  const myCount = wuxingCount[element];
  if (myCount >= 4) {
    parts.push('日主偏旺，宜泄不宜补');
  } else if (myCount <= 1.5) {
    parts.push('日主偏弱，宜生扶');
  } else {
    parts.push('日主中和，五行流通尚可');
  }

  return parts.join('；');
}

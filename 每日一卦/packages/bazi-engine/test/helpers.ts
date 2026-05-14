/**
 * bazi-engine 测试辅助函数
 */
import type { Pillar, BaziResult } from '../src/core/types';

/** 验证 Pillar 有完整的必要字段 */
export function assertValidPillar(pillar: Pillar, _label: string): void {
  expect(pillar.gan).toBeTruthy();
  expect(pillar.zhi).toBeTruthy();
  expect(pillar.ganWuxing).toBeTruthy();
  expect(pillar.zhiWuxing).toBeTruthy();
  expect(pillar.nayin).toBeTruthy();
  expect(pillar.ganzhi).toBe(`${pillar.gan}${pillar.zhi}`);
  expect(pillar.hiddenStems.length).toBeGreaterThanOrEqual(1);
  expect(pillar.ganYinyang).toBeTruthy();
  expect(pillar.zhiYinyang).toBeTruthy();
}

/** 验证 BaziResult 结构完整 */
export function assertValidBaziResult(result: BaziResult): void {
  assertValidPillar(result.yearPillar, '年柱');
  assertValidPillar(result.monthPillar, '月柱');
  assertValidPillar(result.dayPillar, '日柱');
  assertValidPillar(result.hourPillar, '时柱');
  expect(result.dayMaster).toBe(result.dayPillar.gan);
  expect(result.dayMasterWuxing).toBeTruthy();
  expect(result.dayMasterYinyang).toBeTruthy();
  expect(typeof result.qiyunAge).toBe('number');
  expect(typeof result.qiyunYear).toBe('number');
  expect(result.dayunList.length).toBe(12);
  expect(typeof result.comprehensive).toBe('string');
  expect(result.comprehensive.length).toBeGreaterThan(0);
}

/** 验证干支在有效范围内（0-59索引） */
export function assertValidGanzhi(gan: string, zhi: string): void {
  const tiangans = ['甲', '乙', '丙', '丁', '戊', '己', '庚', '辛', '壬', '癸'];
  const dizhis = ['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥'];
  expect(tiangans).toContain(gan);
  expect(dizhis).toContain(zhi);
}

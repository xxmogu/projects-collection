import type { YinYang, WuxingElement, Gender } from './enums';

/** 一柱（天干+地支） */
export interface Pillar {
  readonly gan: string;
  readonly zhi: string;
  readonly ganWuxing: WuxingElement;
  readonly zhiWuxing: WuxingElement;
  readonly nayin: WuxingElement;
  readonly hiddenStems: ReadonlyArray<readonly [string, number]>;
  readonly ganzhi: string;
  readonly ganYinyang: YinYang;
  readonly zhiYinyang: YinYang;
}

/** 十神信息 */
export interface Shishen {
  readonly name: string;
  readonly category: string;
  readonly description: string;
}

/** 一步大运 */
export interface DayunStep {
  readonly startAge: number;
  readonly endAge: number;
  readonly gan: string;
  readonly zhi: string;
  readonly ganzhi: string;
  readonly ganWuxing: WuxingElement;
  readonly zhiWuxing: WuxingElement;
  readonly nayin: WuxingElement;
  readonly startYear: number;
  readonly endYear: number;
}

/** 八字输入参数 */
export interface BaziInput {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute: number;
  readonly gender: Gender;
}

/** 八字排盘完整结果 */
export interface BaziResult {
  readonly yearPillar: Pillar;
  readonly monthPillar: Pillar;
  readonly dayPillar: Pillar;
  readonly hourPillar: Pillar;
  readonly birthYear: number;
  readonly birthMonth: number;
  readonly birthDay: number;
  readonly birthHour: number;
  readonly birthMinute: number;
  readonly gender: Gender;
  readonly dayMaster: string;
  readonly dayMasterWuxing: WuxingElement;
  readonly dayMasterYinyang: YinYang;
  readonly shishenMap: Readonly<Record<string, Shishen>>;
  readonly dayunList: ReadonlyArray<DayunStep>;
  readonly qiyunAge: number;
  readonly qiyunYear: number;
  readonly wuxingCount: Readonly<Record<string, number>>;
  readonly shensha: Readonly<Record<string, string>>;
  readonly comprehensive: string;
}

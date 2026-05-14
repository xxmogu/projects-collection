/**
 * 生辰八字核心排盘引擎
 * 基于传统子平八字命理学，实现完整的八字排盘
 */
import type { BaziResult, BaziInput, Shishen, Pillar } from './core/types';
import type { IInterpretationStyle } from './plugins/IInterpretationStyle';
import { TIANGAN_WUXING, TIANGAN_YINYANG } from './core/data';
import { calculatePillars } from './algorithms/pillarCalculator';
import { countWuxing, analyzeWuxing } from './algorithms/wuxingAnalyzer';
import { getShishen } from './algorithms/relationAnalyzer';
import { calculateShensha } from './algorithms/shenshaCalculator';
import { calculateDayun } from './algorithms/dayunCalculator';
import { detectPattern } from './algorithms/patternDetector';

export class BaziEngine {
  private _style: IInterpretationStyle | null = null;

  /** 设置解读风格插件（可选，无插件使用默认解读） */
  setInterpretationStyle(style: IInterpretationStyle): void {
    this._style = style;
  }

  /**
   * 完整八字排盘
   * @param input 八字输入参数
   * @returns 完整的八字排盘结果
   */
  calculate(input: BaziInput): BaziResult {
    const { year, month, day, hour, minute, gender } = input;

    if (year < 1900 || year > 2100) {throw new Error(`年份需在1900-2100之间`);}
    if (month < 1 || month > 12) {throw new Error(`月份需在1-12之间`);}
    if (day < 1 || day > 31) {throw new Error(`日期需在1-31之间`);}
    if (hour < 0 || hour > 23) {throw new Error(`小时需在0-23之间`);}

    // 四柱
    const [yearPillar, monthPillar, dayPillar, hourPillar] = calculatePillars(year, month, day, hour);
    const allPillars = [yearPillar, monthPillar, dayPillar, hourPillar];

    // 十神分析
    const pillarNames = ['年柱', '月柱', '日柱', '时柱'];
    const shishenMap: Record<string, Shishen> = {};
    for (let i = 0; i < allPillars.length; i++) {
      const ss = getShishen(dayPillar.gan, allPillars[i].gan);
      shishenMap[`${pillarNames[i]}(${allPillars[i].ganzhi})`] = ss;
    }

    // 五行统计
    const wuxingCount = countWuxing(allPillars);

    // 大运
    const { dayunList, qiyunAge, qiyunYear } = calculateDayun(
      yearPillar.gan, monthPillar.gan, monthPillar.zhi,
      gender, year, month, day,
    );

    // 神煞
    const shensha = calculateShensha(
      yearPillar.zhi, monthPillar.zhi, dayPillar.gan, dayPillar.zhi, hourPillar.zhi,
    );

    // 综合解读 — 有插件用插件，无插件用内置
    let comprehensive: string;
    if (this._style) {
      comprehensive = this._style.interpret({
        yearPillar, monthPillar, dayPillar, hourPillar,
        birthYear: year, birthMonth: month, birthDay: day,
        birthHour: hour, birthMinute: minute,
        gender,
        dayMaster: dayPillar.gan,
        dayMasterWuxing: TIANGAN_WUXING[dayPillar.gan],
        dayMasterYinyang: TIANGAN_YINYANG[dayPillar.gan],
        shishenMap, dayunList, qiyunAge, qiyunYear,
        wuxingCount, shensha, comprehensive: '',
      });
    } else {
      comprehensive = this._generateComprehensive(dayPillar.gan, wuxingCount, shishenMap, shensha, monthPillar, allPillars);
    }

    return {
      yearPillar, monthPillar, dayPillar, hourPillar,
      birthYear: year, birthMonth: month, birthDay: day,
      birthHour: hour, birthMinute: minute,
      gender,
      dayMaster: dayPillar.gan,
      dayMasterWuxing: TIANGAN_WUXING[dayPillar.gan],
      dayMasterYinyang: TIANGAN_YINYANG[dayPillar.gan],
      shishenMap, dayunList, qiyunAge, qiyunYear,
      wuxingCount, shensha, comprehensive,
    };
  }

  private _generateComprehensive(
    dayGan: string, wuxingCount: Record<string, number>,
    shishenMap: Record<string, Shishen>, shensha: Record<string, string>,
    monthPillar: Pillar, allPillars: readonly Pillar[],
  ): string {
    const wuxingAnalysis = analyzeWuxing(dayGan, wuxingCount);
    const dayWuxingCount = wuxingCount[TIANGAN_WUXING[dayGan]] ?? 0;
    const pattern = detectPattern(monthPillar, allPillars, dayGan, dayWuxingCount);

    const lines: string[] = [wuxingAnalysis];
    lines.push(`格局：${pattern.name}（${pattern.type}）`);

    const sn = Object.values(shishenMap).map(s => s.name);
    if (sn.includes('正官')) {lines.push('命带正官，有管理才能，重视规则与名誉');}
    if (sn.includes('食神')) {lines.push('命带食神，有福气，才华出众');}
    if (sn.includes('七杀')) {lines.push('命带七杀，魄力强，敢于面对挑战');}

    for (const desc of Object.values(shensha).slice(0, 3)) {
      lines.push(desc);
    }
    return lines.join('；');
  }
}

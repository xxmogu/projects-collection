/**
 * 八字解读服务 — BaziInterpreter
 *
 * Services 层主入口。组合所有算法模块，生成结构化解读结果。
 * 可选接受 IInterpretationStyle 插件进行风格化解读。
 */
import type { BaziInput, BaziResult, Shishen, Pillar, DayunStep } from '../core/types';
import type { IInterpretationStyle } from '../plugins/IInterpretationStyle';
import { TIANGAN_WUXING, TIANGAN_YINYANG } from '../core/data';
import { Gender } from '../core/enums';
import { calculatePillars } from '../algorithms/pillarCalculator';
import { countWuxing, analyzeWuxing } from '../algorithms/wuxingAnalyzer';
import { getShishen } from '../algorithms/relationAnalyzer';
import { calculateShensha } from '../algorithms/shenshaCalculator';
import { calculateDayun } from '../algorithms/dayunCalculator';
import { detectPattern } from '../algorithms/patternDetector';

export class BaziInterpreter {
  private _style: IInterpretationStyle | null;

  constructor(style?: IInterpretationStyle) {
    this._style = style ?? null;
  }

  setStyle(style: IInterpretationStyle): void {
    this._style = style;
  }

  /** 完整八字排盘与解读 */
  interpret(input: BaziInput): BaziResult {
    const { year, month, day, hour, minute, gender } = input;

    if (year < 1900 || year > 2100) {throw new Error('年份需在1900-2100之间');}
    if (month < 1 || month > 12) {throw new Error('月份需在1-12之间');}
    if (day < 1 || day > 31) {throw new Error('日期需在1-31之间');}
    if (hour < 0 || hour > 23) {throw new Error('小时需在0-23之间');}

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

    // 格局
    const dayWuxingCount = wuxingCount[TIANGAN_WUXING[dayPillar.gan]] ?? 0;
    const pattern = detectPattern(monthPillar, allPillars, dayPillar.gan, dayWuxingCount);

    // 综合解读 — 优先使用插件，否则用内置分析
    const comprehensive = this._style
      ? this._style.interpret(this._buildResultData(
          yearPillar, monthPillar, dayPillar, hourPillar, year, month, day, hour, minute,
          gender, shishenMap, wuxingCount, dayunList, qiyunAge, qiyunYear, shensha,
        ))
      : this._buildComprehensive(dayPillar.gan, wuxingCount, shishenMap, shensha, pattern.name);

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

  private _buildResultData(
    yearPillar: Pillar, monthPillar: Pillar, dayPillar: Pillar, hourPillar: Pillar,
    year: number, month: number, day: number, hour: number, minute: number,
    gender: Gender, shishenMap: Record<string, Shishen>,
    wuxingCount: Record<string, number>, dayunList: readonly DayunStep[],
    qiyunAge: number, qiyunYear: number, shensha: Record<string, string>,
  ): BaziResult {
    return {
      yearPillar, monthPillar, dayPillar, hourPillar,
      birthYear: year, birthMonth: month, birthDay: day,
      birthHour: hour, birthMinute: minute,
      gender,
      dayMaster: dayPillar.gan,
      dayMasterWuxing: TIANGAN_WUXING[dayPillar.gan],
      dayMasterYinyang: TIANGAN_YINYANG[dayPillar.gan],
      shishenMap, dayunList, qiyunAge, qiyunYear,
      wuxingCount, shensha, comprehensive: '',
    };
  }

  private _buildComprehensive(
    dayGan: string, wuxingCount: Record<string, number>,
    shishenMap: Record<string, Shishen>, shensha: Record<string, string>,
    patternName: string,
  ): string {
    const wuxingAnalysis = analyzeWuxing(dayGan, wuxingCount);
    const lines: string[] = [wuxingAnalysis];

    lines.push(`格局：${patternName}`);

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

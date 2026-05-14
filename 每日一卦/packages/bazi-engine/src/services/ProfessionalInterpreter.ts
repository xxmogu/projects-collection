/**
 * 专业解读风格 — ProfessionalInterpreter
 *
 * 实现 IInterpretationStyle，用专业命理术语解读八字。
 */
import type { IInterpretationStyle } from '../plugins/IInterpretationStyle';
import type { BaziResult } from '../core/types';

export class ProfessionalInterpreter implements IInterpretationStyle {
  readonly name = '专业术语';
  readonly description = '用传统子平命理专业术语进行深度解读';

  interpret(bazi: BaziResult): string {
    const lines: string[] = [];

    // 基本信息
    const genderStr = bazi.gender;
    lines.push(`乾造/坤造：${genderStr === '男' ? '乾造' : '坤造'}`);

    // 四柱
    lines.push(
      `四柱：年柱${bazi.yearPillar.ganzhi} ` +
      `月柱${bazi.monthPillar.ganzhi} ` +
      `日柱${bazi.dayPillar.ganzhi} ` +
      `时柱${bazi.hourPillar.ganzhi}`,
    );

    // 日主
    lines.push(`日主：${bazi.dayMaster}（${bazi.dayMasterWuxing}·${bazi.dayMasterYinyang}）`);

    // 纳音
    lines.push(`纳音：年${bazi.yearPillar.nayin} 月${bazi.monthPillar.nayin} 日${bazi.dayPillar.nayin} 时${bazi.hourPillar.nayin}`);

    // 十神
    const shishenStr = Object.entries(bazi.shishenMap)
      .map(([k, v]) => `${k}=${v.name}`)
      .join(' ');
    lines.push(`十神：${shishenStr}`);

    // 五行
    const wuxingStr = Object.entries(bazi.wuxingCount)
      .map(([k, v]) => `${k}:${v.toFixed(1)}`)
      .join(' ');
    lines.push(`五行统计：${wuxingStr}`);

    // 日主强弱
    const myCount = bazi.wuxingCount[bazi.dayMasterWuxing] ?? 0;
    if (myCount >= 4) {
      lines.push('日主身强，喜克泄耗（官杀/食伤/财星），忌生扶（印星/比劫）');
    } else if (myCount <= 1.5) {
      lines.push('日主身弱，喜生扶（印星/比劫），忌克泄耗（官杀/食伤/财星）');
    } else {
      lines.push('日主中和，宜视大运流年调候用神');
    }

    // 大运
    lines.push(`起运：${bazi.qiyunAge}岁（${bazi.qiyunYear}年）`);
    const dayunStr = bazi.dayunList.slice(0, 8).map(d => d.ganzhi).join(' → ');
    lines.push(`大运：${dayunStr}`);

    // 神煞
    for (const [name, desc] of Object.entries(bazi.shensha).slice(0, 3)) {
      lines.push(`${name}：${desc}`);
    }

    return lines.join('\n');
  }
}

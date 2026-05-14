/**
 * 基础解读风格 — BasicInterpreter
 *
 * 实现 IInterpretationStyle，用白话通俗语言解读八字。
 */
import type { IInterpretationStyle } from '../plugins/IInterpretationStyle';
import type { BaziResult } from '../core/types';

export class BasicInterpreter implements IInterpretationStyle {
  readonly name = '基础白话';
  readonly description = '用大众能理解的通俗语言解读八字命盘';

  interpret(bazi: BaziResult): string {
    const lines: string[] = [];

    lines.push(`您好！您的八字中日主是${bazi.dayMaster}（${bazi.dayMasterWuxing}命）。`);

    // 日主强弱
    const myCount = bazi.wuxingCount[bazi.dayMasterWuxing] ?? 0;
    if (myCount >= 4) {
      lines.push('您的命格比较旺，做事有冲劲，但要注意不要太强势。');
    } else if (myCount <= 1.5) {
      lines.push('您的命格偏弱一些，需要多借助他人的帮助，适合团队合作。');
    } else {
      lines.push('您的命格比较中和，性格平衡，适应力强。');
    }

    // 十神
    const sn = Object.values(bazi.shishenMap).map(s => s.name);
    if (sn.includes('正官')) {lines.push('您有管理天赋，适合在规范的环境中发展。');}
    if (sn.includes('正财')) {lines.push('您理财观念强，适合稳健投资。');}
    if (sn.includes('食神')) {lines.push('您有才华和创造力，适合艺术和创意工作。');}

    // 大运
    const currentDayun = bazi.dayunList[0];
    if (currentDayun) {
      lines.push(`您目前的大运是${currentDayun.ganzhi}，从${currentDayun.startAge}岁到${currentDayun.endAge}岁。`);
    }

    // 神煞
    const shenshaValues = Object.values(bazi.shensha).slice(0, 2);
    for (const desc of shenshaValues) {
      lines.push(desc);
    }

    return lines.join('\n');
  }
}

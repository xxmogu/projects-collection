/**
 * 大运流年计算算法
 * 阳男阴女顺排/阴男阳女逆排，三天为一岁起运
 */
import type { DayunStep } from '../core/types';
import { WuxingElement, Gender, YinYang } from '../core/enums';
import { TIANGAN_WUXING, DIZHI_WUXING, NAYIN_WUXING, SEXAGENARY_CYCLE, TIANGAN_YINYANG, JIEQI_APPROX } from '../core/data';

/**
 * 计算起运岁数
 * 根据出生日到最近"节"的天数，三天为一岁
 */
export function calculateQiyunAge(
  birthYear: number, birthMonth: number, birthDay: number, isShun: boolean,
): number {
  const allJie = JIEQI_APPROX.filter(j => j.isJie).map(j => ({ month: j.month, day: j.day }));

  if (isShun) {
    // 顺排：找下一个节
    for (const j of allJie) {
      if (j.month > birthMonth || (j.month === birthMonth && j.day >= birthDay)) {
        const targetDate = new Date(birthYear, j.month - 1, j.day);
        const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
        let diffDays = Math.floor((targetDate.getTime() - birthDate.getTime()) / 86400000);
        if (diffDays < 0) {
          const nextYear = new Date(birthYear + 1, j.month - 1, j.day);
          diffDays = Math.floor((nextYear.getTime() - birthDate.getTime()) / 86400000);
        }
        return Math.max(1, Math.floor(diffDays / 3));
      }
    }
    // 跨年到立春
    const targetDate = new Date(birthYear + 1, 1, 4); // 立春
    const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
    const diffDays = Math.floor((targetDate.getTime() - birthDate.getTime()) / 86400000);
    return Math.max(1, Math.floor(diffDays / 3));
  } else {
    // 逆排：找上一个节
    const reversed = [...allJie].reverse();
    for (const j of reversed) {
      if (j.month < birthMonth || (j.month === birthMonth && j.day <= birthDay)) {
        const targetDate = new Date(birthYear, j.month - 1, j.day);
        const birthDate = new Date(birthYear, birthMonth - 1, birthDay);
        let diffDays = Math.floor((birthDate.getTime() - targetDate.getTime()) / 86400000);
        if (diffDays < 0) {
          const prevYear = new Date(birthYear - 1, j.month - 1, j.day);
          diffDays = Math.floor((birthDate.getTime() - prevYear.getTime()) / 86400000);
        }
        return Math.max(1, Math.floor(diffDays / 3));
      }
    }
    return 1;
  }
}

/**
 * 计算大运
 * 阳男阴女顺排，阴男阳女逆排
 */
export function calculateDayun(
  yearGan: string, monthGan: string, monthZhi: string,
  gender: Gender, birthYear: number, birthMonth: number, birthDay: number,
): { dayunList: DayunStep[]; qiyunAge: number; qiyunYear: number } {
  const yearGanYang = TIANGAN_YINYANG[yearGan] === YinYang.YANG;
  const isMale = gender === Gender.MALE;
  const isShun = (yearGanYang && isMale) || (!yearGanYang && !isMale);

  const monthGanzhiIdx = (() => {
    for (let i = 0; i < 60; i++) {
      if (SEXAGENARY_CYCLE[i][0] === monthGan && SEXAGENARY_CYCLE[i][1] === monthZhi) {return i;}
    }
    return 0;
  })();

  const qiyunAge = calculateQiyunAge(birthYear, birthMonth, birthDay, isShun);
  const dayunList: DayunStep[] = [];
  let currentAge = qiyunAge;

  for (let step = 0; step < 12; step++) {
    const stepIdx = isShun
      ? ((monthGanzhiIdx + step + 1) % 60 + 60) % 60
      : ((monthGanzhiIdx - step - 1) % 60 + 60) % 60;
    const [gan, zhi] = SEXAGENARY_CYCLE[stepIdx];

    const startAge = currentAge;
    const endAge = startAge + 10;
    const startYear = birthYear + startAge;
    const endYear = birthYear + endAge;

    dayunList.push({
      startAge, endAge, gan, zhi,
      ganzhi: `${gan}${zhi}`,
      ganWuxing: TIANGAN_WUXING[gan],
      zhiWuxing: DIZHI_WUXING[zhi],
      nayin: NAYIN_WUXING[stepIdx] ?? WuxingElement.EARTH,
      startYear, endYear,
    });
    currentAge = endAge;
  }

  return { dayunList, qiyunAge, qiyunYear: birthYear + qiyunAge };
}

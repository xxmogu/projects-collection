/**
 * Ziwei frontend adapter.
 *
 * UI-facing shape is kept compatible with the previous module while chart
 * calculation is delegated to @yilan/ziwei.
 */

import ziweiData from '../../../../../data/ziwei_doushu.json';
import { ZiweiEngine, initializeZiweiData } from '@yilan/ziwei';

const DI_ZHI = Object.freeze(['子', '丑', '寅', '卯', '辰', '巳', '午', '未', '申', '酉', '戌', '亥']);
const PALACE_IDS = Object.freeze([
  'ming', 'xiongdi', 'fuqi', 'zinv', 'caibo', 'jie',
  'qianyi', 'jiaoyou', 'shiye', 'tianzhai', 'fude', 'fumu',
]);
const PALACE_ICONS = Object.freeze(['命', '兄', '夫', '子', '财', '疾', '迁', '友', '业', '田', '福', '父']);

initializeZiweiData(ziweiData);
const engine = new ZiweiEngine();

function parseBirthDate(birthDate) {
  const date = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    throw new Error('出生日期格式无效');
  }
  return date;
}

function normalizeGender(gender) {
  return gender === 'female' || gender === '女' ? 'female' : 'male';
}

function genderLabel(gender) {
  return normalizeGender(gender) === 'female' ? '女' : '男';
}

function adaptStar(star) {
  return {
    name: star.name,
    nature: star.nature,
    element: star.element,
    yinYang: star.yinYang,
    meaning: star.interpretation || star.character,
    keywords: [...star.keywords],
    specialties: star.specialties,
  };
}

function adaptPalace(reading, index) {
  return {
    id: PALACE_IDS[index] || `palace-${index + 1}`,
    name: reading.palace.name,
    emoji: PALACE_ICONS[index] || '宫',
    desc: reading.palace.meaning,
    diZhi: reading.earthlyBranch,
    stars: reading.majorStars.map(adaptStar),
    auxiliaryStars: reading.auxiliaryStars.map(star => ({
      name: star.name,
      category: star.categoryName,
      meaning: star.meaning,
    })),
    sihua: reading.sihua.map(item => ({
      name: item.transformation.name,
      target: item.targetStarName,
      meaning: item.transformation.meaning,
    })),
    ziweiIdx: index,
    summary: reading.summary,
  };
}

export function calculateZiwei(birthDate, birthHour, birthGender = 'male') {
  const date = parseBirthDate(birthDate);
  const hour = Number.parseInt(birthHour, 10) || 0;
  const gender = normalizeGender(birthGender);
  const input = {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour,
    minute: 0,
    gender,
  };
  const result = engine.calculate(input);
  const palaces = result.palaces.map(adaptPalace);
  const birthday = `${input.year}年${input.month}月${input.day}日${hour}时`;

  return {
    birthday,
    gender: genderLabel(gender),
    zodiac: result.zodiac,
    mingPalaceDiZhi: result.mingPalace.earthlyBranch,
    palaces,
    mainStars: result.mainStars,
    summary: result.summary,
    career: result.career,
    wealth: result.wealth,
    careerAdvice: result.career,
    wealthAdvice: result.wealth,
    birthInfo: {
      year: input.year,
      month: input.month,
      day: input.day,
      hour,
      yg: result.yearStem,
      yz: result.yearBranch,
    },
  };
}

export const PALACES = Object.freeze(ziweiData.twelve_palaces.palaces.map((palace, index) => ({
  id: PALACE_IDS[index] || `palace-${index + 1}`,
  name: palace.name,
  emoji: PALACE_ICONS[index] || '宫',
  desc: palace.meaning,
})));

export const ZIWEI_STARS = Object.freeze(Object.fromEntries(
  Object.values(ziweiData.zhuxing.groups).flatMap(group =>
    group.stars.map(star => [
      star.name,
      {
        name: star.name,
        nature: star.nature,
        element: star.element,
        yinYang: star.yin_yang,
        meaning: star.interpretation || star.character,
      },
    ]),
  ),
));

export { DI_ZHI };

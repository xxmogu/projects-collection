/**
 * 生辰八字前端适配层
 *
 * 前端只保留展示模型适配，排盘与命理算法统一委托给 @yilan/bazi。
 */

import { BaziEngine, Gender, getShishen, BasicInterpreter } from '@yilan/bazi';

const engine = new BaziEngine();
engine.setInterpretationStyle(new BasicInterpreter());

const SHENG_XIAO_BY_ZHI = Object.freeze({
  子: '鼠',
  丑: '牛',
  寅: '虎',
  卯: '兔',
  辰: '龙',
  巳: '蛇',
  午: '马',
  未: '羊',
  申: '猴',
  酉: '鸡',
  戌: '狗',
  亥: '猪',
});

const WUXING_ORDER = Object.freeze(['金', '木', '水', '火', '土']);

const MARRIAGE_ANALYSIS = Object.freeze({
  子: '配偶聪慧灵动，婚姻中需多沟通，避免冷暴力。',
  丑: '配偶稳重踏实，婚姻稳固，但需注意浪漫情趣的培养。',
  寅: '配偶独立有主见，婚姻需平等相处，互相尊重空间。',
  卯: '配偶温柔体贴，婚姻和谐美满，但需防外界诱惑。',
  辰: '配偶胸怀宽广，婚姻中理财有道，家庭经济稳定。',
  巳: '配偶热情智慧，婚姻充满活力，但需控制情绪波动。',
  午: '配偶光彩照人，婚姻浪漫热烈，但易有波折起伏。',
  未: '配偶温厚善良，婚姻平稳持久，互相扶持。',
  申: '配偶机敏灵活，婚姻中充满变化，需保持信任。',
  酉: '配偶精致讲究，婚姻讲究品质，但可能有完美主义倾向。',
  戌: '配偶忠诚可靠，婚姻可靠稳固，家庭责任感强。',
  亥: '配偶感性浪漫，婚姻温情脉脉，但易优柔寡断。',
});

export const WU_XING_COLORS = Object.freeze({
  金: '#F4C542',
  木: '#4CAF50',
  水: '#2196F3',
  火: '#F44336',
  土: '#8D6E63',
});

export const WU_XING_EMOJI = Object.freeze({
  金: '🪨',
  木: '🌿',
  水: '💧',
  火: '🔥',
  土: '🏔️',
});

function parseBirthDate(birthDate) {
  const date = new Date(`${birthDate}T00:00:00`);
  if (Number.isNaN(date.getTime())) {
    throw new Error('出生日期格式无效');
  }
  return date;
}

function parseGender(gender) {
  if (gender === 'female' || gender === '女') {
    return Gender.FEMALE;
  }
  return Gender.MALE;
}

function normalizeWuxingCount(counts) {
  return Object.fromEntries(
    WUXING_ORDER.map((element) => [element, counts[element] ?? 0]),
  );
}

function strongestAndWeakest(wuxingCount) {
  const sorted = Object.entries(wuxingCount).sort((a, b) => b[1] - a[1]);
  return {
    strongestWx: sorted[0]?.[0] ?? '木',
    weakestWx: sorted[sorted.length - 1]?.[0] ?? '金',
  };
}

function adaptPillar(name, pillar, dayGan) {
  const shishen = name === '日柱' ? '日主' : getShishen(dayGan, pillar.gan).name;
  return {
    name,
    gan: pillar.gan,
    zhi: pillar.zhi,
    ganWx: pillar.ganWuxing,
    zhiWx: pillar.zhiWuxing,
    ganYy: pillar.ganYinyang,
    zhiYy: pillar.zhiYinyang,
    shiShen: shishen,
    cangGan: pillar.hiddenStems.map(([stem]) => stem),
  };
}

function getMarriageAnalysis(dayBranch) {
  return MARRIAGE_ANALYSIS[dayBranch] || '婚姻感情需要用心经营，多沟通理解。';
}

export function calculateBazi(birthDate, birthHour, _isLunar = false, gender = 'male') {
  const date = parseBirthDate(birthDate);
  const hour = Number.parseInt(birthHour, 10) || 0;
  const input = {
    year: date.getFullYear(),
    month: date.getMonth() + 1,
    day: date.getDate(),
    hour,
    minute: 0,
    gender: parseGender(gender),
  };
  const result = engine.calculate(input);
  const pillars = [
    ['年柱', result.yearPillar],
    ['月柱', result.monthPillar],
    ['日柱', result.dayPillar],
    ['时柱', result.hourPillar],
  ].map(([name, pillar]) => adaptPillar(name, pillar, result.dayPillar.gan));

  const wxCount = normalizeWuxingCount(result.wuxingCount);
  const { strongestWx, weakestWx } = strongestAndWeakest(wxCount);
  const zodiac = SHENG_XIAO_BY_ZHI[result.yearPillar.zhi] || '未知';

  const baziSummary = [
    `您生于${input.year}年(${result.yearPillar.ganzhi}${zodiac}年)，${input.month}月${input.day}日${hour}时。`,
    `日主为${result.dayMaster}(${result.dayMasterWuxing})，${result.dayMasterYinyang}${result.dayMaster}日主。`,
    `五行以${strongestWx}最旺、${weakestWx}最弱。`,
  ].join('');

  return {
    pillars,
    zodiac,
    riGan: result.dayMaster,
    riWx: result.dayMasterWuxing,
    wxCount,
    baziSummary,
    advice: result.comprehensive,
    marriageAdvice: getMarriageAnalysis(result.dayPillar.zhi),
    strongestWx,
    weakestWx,
    dayunList: result.dayunList,
    shensha: result.shensha,
    comprehensive: result.comprehensive,
  };
}

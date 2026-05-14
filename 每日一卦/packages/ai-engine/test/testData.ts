/**
 * AI 引擎测试 — 固定测试数据
 */

import type {
  IChingContext,
  TarotContext,
  BaziContext,
  ZiweiContext,
  AstrologyContext,
  MeihuaContext,
} from '../src/core/types';

export const TEST_ICHING_CONTEXT: Readonly<IChingContext> = Object.freeze({
  hexagramIndex: 1,
  contextType: 'daily',
  dateStr: '2026-05-13',
  movingLine: '初九',
  hexagram: Object.freeze({
    name: 'Qian',
    nameCN: '乾',
    pinyin: 'qián',
    judgment: '元亨利贞',
    judgmentCN: '大亨通，利于守正',
    image: '天行健，君子以自强不息',
    imageCN: '天道运行刚健，君子应当自强不息',
    upperTrigram: '乾',
    lowerTrigram: '乾',
    attribute: '健',
    element: '金',
    direction: '西北',
  }),
});

export const TEST_TAROT_CONTEXT: Readonly<TarotContext> = Object.freeze({
  spreadType: 'three-card',
  spreadNameCN: '三牌阵',
  cards: Object.freeze([
    Object.freeze({
      positionName: '过去',
      cardName: 'The Fool',
      cardNameCN: '愚者',
      orientation: 'upright' as const,
      meaning: '新的开始，冒险精神',
    }),
    Object.freeze({
      positionName: '现在',
      cardName: 'The Magician',
      cardNameCN: '魔术师',
      orientation: 'upright' as const,
      meaning: '创造力，技能展现',
    }),
    Object.freeze({
      positionName: '未来',
      cardName: 'The World',
      cardNameCN: '世界',
      orientation: 'reversed' as const,
      meaning: '完成延迟，未竟之事',
    }),
  ]),
});

export const TEST_BAZI_CONTEXT: Readonly<BaziContext> = Object.freeze({
  pillars: Object.freeze([
    Object.freeze({ pillar: '年柱', heavenlyStem: '甲', earthlyBranch: '子' }),
    Object.freeze({ pillar: '月柱', heavenlyStem: '丙', earthlyBranch: '寅' }),
    Object.freeze({ pillar: '日柱', heavenlyStem: '戊', earthlyBranch: '午' }),
    Object.freeze({ pillar: '时柱', heavenlyStem: '庚', earthlyBranch: '申' }),
  ]),
  dayMaster: '戊土',
  wuxingSummary: '木2 火2 土2 金2 水0',
});

export const TEST_ZIWEI_CONTEXT: Readonly<ZiweiContext> = Object.freeze({
  birthInfo: '1990年5月15日 巳时 男',
  palaces: Object.freeze([
    Object.freeze({ name: '命宫', mainStars: Object.freeze(['紫微', '天相']) }),
    Object.freeze({ name: '兄弟宫', mainStars: Object.freeze(['天机']) }),
    Object.freeze({ name: '夫妻宫', mainStars: Object.freeze(['太阳', '天梁']) }),
  ]),
  mingGong: '寅',
});

export const TEST_ASTROLOGY_CONTEXT: Readonly<AstrologyContext> = Object.freeze({
  birthInfo: '1990-05-15 10:00 北京',
  sunSign: '金牛座',
  moonSign: '双鱼座',
  ascendant: '狮子座',
  majorAspects: Object.freeze(['日金合相', '月木三分']),
});

export const TEST_MEIHUA_CONTEXT: Readonly<MeihuaContext> = Object.freeze({
  upperTrigram: '乾',
  lowerTrigram: '震',
  changingLine: 3,
  originalHexagram: '天雷无妄',
  mutualHexagram: '风山渐',
  changedHexagram: '天火同人',
});

export const TEST_QUESTION = '我最近事业发展遇到瓶颈，应该如何突破？';

export const SAMPLE_AI_RESPONSE_JSON = JSON.stringify({
  summary: '此卦显示当前是积蓄力量的阶段，不宜冒进',
  situation: '你正处于事业的转折期，外在环境与内在准备都需要时间来磨合。卦象提示你稳住阵脚，等待更好的时机。',
  additional: '变爻初九显示初始阶段的变动是积极的，但需要谨慎把握节奏。',
  advice: '1. 沉下心来提升专业技能\n2. 留意身边的贵人相助\n3. 规划一个3个月的短期目标',
  cautions: '切忌急切跳槽或做出重大职业变动；注意与同事的沟通方式。',
  followUpQuestion: '你是否已经识别出当前瓶颈的真正根源是外部环境还是自身能力？',
});

export const SAMPLE_AI_RESPONSE_MALFORMED = '这不是合法的JSON格式，而是纯文本回复。';

export const SAMPLE_AI_RESPONSE_EMPTY = '{}';

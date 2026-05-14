import type { ZiweiDataJson } from '../src/core/types';

const PALACE_NAMES = [
  '命宫', '兄弟宫', '夫妻宫', '子女宫', '财帛宫', '疾厄宫',
  '迁移宫', '交友宫', '事业宫', '田宅宫', '福德宫', '父母宫',
] as const;

export const TEST_ZIWEI_JSON: ZiweiDataJson = Object.freeze({
  description: 'test ziwei data',
  source: 'test',
  total_categories: 3,
  categories: ['stars', 'palaces', 'sihua'],
  zhuxing: {
    name: '十四主星',
    description: 'test stars',
    groups: {
      north_dipper: {
        name: '北斗星系',
        stars: [
          {
            name: '紫微',
            pinyin: 'zi wei',
            element: '土',
            nature: '帝星',
            yin_yang: '阴',
            keywords: '尊贵、权威',
            character: '有领导气质',
            specialties: '管理、领导',
            body_part: '头',
            interpretation: '紫微坐守主领导与统筹。',
          },
          {
            name: '天机',
            pinyin: 'tian ji',
            element: '木',
            nature: '善星',
            yin_yang: '阴',
            keywords: '智慧、谋划',
            character: '思虑灵活',
            specialties: '策划、咨询',
            body_part: '神经',
            interpretation: '天机坐守主智慧与变动。',
          },
        ],
      },
      south_dipper: {
        name: '南斗星系',
        stars: [
          {
            name: '廉贞',
            pinyin: 'lian zhen',
            element: '火',
            nature: '囚星',
            yin_yang: '阴',
            keywords: '才华、执着',
            character: '才华与是非并见',
            specialties: '法律、公关',
            body_part: '血',
            interpretation: '廉贞坐守主才华与规则意识。',
          },
        ],
      },
    },
  },
  twelve_palaces: {
    name: '十二宫',
    description: 'test palaces',
    palaces: PALACE_NAMES.map((name, index) => ({
      name,
      pinyin: `palace-${index + 1}`,
      position: 'test position',
      meaning: `${name} meaning`,
      interpretation: `${name} interpretation`,
      related_to: `${name} related`,
    })),
  },
  sihua: {
    name: '四化',
    description: 'test sihua',
    items: [
      {
        name: '化禄',
        pinyin: 'hua lu',
        nature: '吉化',
        category: '财禄',
        meaning: 'increase',
        interpretation: 'good fortune',
        tiangan_rules: '甲干廉贞化禄、乙干天机化禄',
      },
      {
        name: '化权',
        pinyin: 'hua quan',
        nature: '吉化',
        category: '权力',
        meaning: 'authority',
        interpretation: 'authority',
        tiangan_rules: '甲干破军化权、乙干天梁化权',
      },
    ],
  },
  auxiliary_stars: {
    name: '辅星',
    description: 'test auxiliary stars',
    categories: {
      六吉星: {
        name: '六吉星',
        stars: [
          { name: '左辅', meaning: 'help' },
          { name: '右弼', meaning: 'support' },
        ],
      },
    },
  },
});

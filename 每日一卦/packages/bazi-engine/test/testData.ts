/**
 * bazi-engine 测试共享数据
 * 提供可复用的测试 fixtures
 */
import { Gender } from '../src/core/enums';
import type { BaziInput } from '../src/core/types';
import type { BaziDataJson } from '../src/core/baziDataLoader';

/** 标准测试输入：1984-02-15 08:00 男性 */
export const TEST_INPUT: BaziInput = Object.freeze({
  year: 1984,
  month: 2,
  day: 15,
  hour: 8,
  minute: 0,
  gender: Gender.MALE,
});

/** 女性测试输入：1990-05-20 14:30 */
export const TEST_INPUT_FEMALE: BaziInput = Object.freeze({
  year: 1990,
  month: 5,
  day: 20,
  hour: 14,
  minute: 30,
  gender: Gender.FEMALE,
});

/** 春节前出生：1984-01-15（在立春前） */
export const TEST_INPUT_BEFORE_LICHUN: BaziInput = Object.freeze({
  year: 1984,
  month: 1,
  day: 15,
  hour: 12,
  minute: 0,
  gender: Gender.MALE,
});

/** 最小 bazi JSON 数据（用于测试 baziDataLoader） */
export const TEST_BAZI_JSON: BaziDataJson = Object.freeze({
  description: '测试数据',
  source: 'test',
  total_categories: 4,
  categories: ['天干', '地支', '五行', '十神'],
  tiangan: {
    items: [
      { name: '甲', pinyin: 'jiǎ', yin_yang: '阳', element: '木', nature: '栋梁之木', direction: '东', season: '春', body_part: '头', character: '正直' },
      { name: '乙', pinyin: 'yǐ', yin_yang: '阴', element: '木', nature: '花草之木', direction: '东', season: '春', body_part: '颈', character: '柔顺' },
      { name: '丙', pinyin: 'bǐng', yin_yang: '阳', element: '火', nature: '太阳之火', direction: '南', season: '夏', body_part: '肩', character: '热情' },
    ],
  },
  dizhi: {
    items: [
      { name: '子', pinyin: 'zǐ', yin_yang: '阳', element: '水', animal: '鼠', direction: '北', season: '冬', month: '十一月', hour: '23-01', nature: '寒水', body_part: '膀胱', character: '智慧' },
      { name: '丑', pinyin: 'chǒu', yin_yang: '阴', element: '土', animal: '牛', direction: '东北', season: '冬', month: '十二月', hour: '01-03', nature: '湿土', body_part: '脾', character: '踏实' },
      { name: '寅', pinyin: 'yín', yin_yang: '阳', element: '木', animal: '虎', direction: '东北', season: '春', month: '正月', hour: '03-05', nature: '初春之木', body_part: '胆', character: '勇猛' },
    ],
  },
  wuxing: {
    items: [
      { element: '木', direction: '东', season: '春', color: '青', nature: '生发' },
      { element: '火', direction: '南', season: '夏', color: '赤', nature: '炎上' },
      { element: '土', direction: '中', season: '四季', color: '黄', nature: '稼穑' },
      { element: '金', direction: '西', season: '秋', color: '白', nature: '从革' },
      { element: '水', direction: '北', season: '冬', color: '黑', nature: '润下' },
    ],
  },
  shishen: {
    items: [
      { name: '比肩', relationship: '同我', description: '同五行同阴阳' },
      { name: '劫财', relationship: '同我', description: '同五行异阴阳' },
      { name: '食神', relationship: '我生', description: '我生且同阴阳' },
      { name: '伤官', relationship: '我生', description: '我生且异阴阳' },
      { name: '正财', relationship: '我克', description: '我克且异阴阳' },
      { name: '偏财', relationship: '我克', description: '我克且同阴阳' },
      { name: '正官', relationship: '克我', description: '克我且异阴阳' },
      { name: '七杀', relationship: '克我', description: '克我且同阴阳' },
      { name: '正印', relationship: '生我', description: '生我且异阴阳' },
      { name: '偏印', relationship: '生我', description: '生我且同阴阳' },
    ],
  },
});

export default TEST_INPUT;

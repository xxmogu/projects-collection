/**
 * 测试辅助数据 — 加载完整六十四卦数据集用于单元测试
 */
import type { RawHexagramEntry } from '../src/core/hexagramData';
import { initializeHexagramData } from '../src/core/hexagramData';
import zhouyiData from '../../../data/zhouyi_64_hexagrams.json';

// Re-export the type for test helpers
export type { RawHexagramEntry };

let _testDataLoaded = false;

/** 加载完整 64 卦数据（幂等） */
export function createTestHexagramData(): void {
  if (_testDataLoaded) {return;}
  initializeHexagramData(zhouyiData.hexagrams as RawHexagramEntry[]);
  _testDataLoaded = true;
}

/**
 * 最小测试数据集（4 卦）用于只需要少量数据的单元测试
 * 避免加载 64 卦的初始化开销
 */
export const TEST_HEXAGRAMS: RawHexagramEntry[] = [
  {
    index: 1, name: '乾', pinyin: 'qián', name_cn: '乾为天',
    upper_trigram: '乾(天)', lower_trigram: '乾(天)', binary: '111111',
    judgment: '元亨利贞', judgment_cn: '大亨通，利于坚守正道',
    image: '天行健', image_cn: '天道运行刚健有力',
    attribute: '创造、刚健', element: '金', direction: '西北',
    lines: [
      { position: 1, yin_yang: '阳', original: '初九：潜龙勿用', explanation: '龙潜藏于深渊，不宜施展。' },
      { position: 2, yin_yang: '阳', original: '九二：见龙在田', explanation: '龙出现在田野上。' },
      { position: 3, yin_yang: '阳', original: '九三：终日乾乾', explanation: '君子终日勤奋不懈。' },
      { position: 4, yin_yang: '阳', original: '九四：或跃在渊', explanation: '龙或腾跃或潜渊。' },
      { position: 5, yin_yang: '阳', original: '九五：飞龙在天', explanation: '龙飞翔于天空。' },
      { position: 6, yin_yang: '阳', original: '上九：亢龙有悔', explanation: '龙飞过高而后悔。' },
    ],
  },
  {
    index: 2, name: '坤', pinyin: 'kūn', name_cn: '坤为地',
    upper_trigram: '坤(地)', lower_trigram: '坤(地)', binary: '000000',
    judgment: '元亨，利牝马之贞', judgment_cn: '大亨通，利于母马般坚守正道',
    image: '地势坤', image_cn: '地势柔顺承载万物',
    attribute: '柔顺、包容', element: '土', direction: '西南',
    lines: [
      { position: 1, yin_yang: '阴', original: '初六：履霜', explanation: '踩到霜。' },
      { position: 2, yin_yang: '阴', original: '六二：直方大', explanation: '正直方正广大。' },
      { position: 3, yin_yang: '阴', original: '六三：含章可贞', explanation: '内含文采。' },
      { position: 4, yin_yang: '阴', original: '六四：括囊', explanation: '扎紧口袋。' },
      { position: 5, yin_yang: '阴', original: '六五：黄裳', explanation: '黄色衣裳。' },
      { position: 6, yin_yang: '阴', original: '上六：龙战于野', explanation: '龙在原野上交战。' },
    ],
  },
  {
    index: 3, name: '屯', pinyin: 'zhūn', name_cn: '水雷屯',
    upper_trigram: '坎(水)', lower_trigram: '震(雷)', binary: '010001',
    judgment: '元亨利贞', judgment_cn: '大亨通利于坚守',
    image: '云雷屯', image_cn: '云雷交加',
    attribute: '初生、艰难', element: '水', direction: '北',
    lines: [
      { position: 1, yin_yang: '阳', original: '初九：磐桓', explanation: '徘徊不前。' },
      { position: 2, yin_yang: '阴', original: '六二：屯如邅如', explanation: '艰难徘徊。' },
      { position: 3, yin_yang: '阴', original: '六三：即鹿无虞', explanation: '追逐鹿而无向导。' },
      { position: 4, yin_yang: '阴', original: '六四：乘马班如', explanation: '骑马盘旋。' },
      { position: 5, yin_yang: '阳', original: '九五：屯其膏', explanation: '囤积膏脂。' },
      { position: 6, yin_yang: '阴', original: '上六：乘马班如', explanation: '骑马盘旋哭泣。' },
    ],
  },
  {
    index: 64, name: '未济', pinyin: 'wèi jì', name_cn: '火水未济',
    upper_trigram: '离(火)', lower_trigram: '坎(水)', binary: '101010',
    judgment: '亨', judgment_cn: '通达，小狐渡河沾湿其尾，无所利',
    image: '火在水上', image_cn: '火在水上，未能济物',
    attribute: '未完成、过渡', element: '火', direction: '南',
    lines: [
      { position: 1, yin_yang: '阴', original: '初六：濡其尾', explanation: '浸湿尾巴。' },
      { position: 2, yin_yang: '阳', original: '九二：曳其轮', explanation: '拖住车轮。' },
      { position: 3, yin_yang: '阴', original: '六三：未济征凶', explanation: '未完成而征进则凶。' },
      { position: 4, yin_yang: '阳', original: '九四：贞吉悔亡', explanation: '守正则吉。' },
      { position: 5, yin_yang: '阴', original: '六五：贞吉无悔', explanation: '守正则吉无悔。' },
      { position: 6, yin_yang: '阳', original: '上九：有孚于饮酒', explanation: '诚信地饮酒。' },
    ],
  },
];

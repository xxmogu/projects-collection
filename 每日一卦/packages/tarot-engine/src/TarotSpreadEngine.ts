/**
 * 塔罗牌阵引擎
 * 经典牌阵布局与解读逻辑
 * 支持插件化牌阵扩展
 */
import type { DrawnCard, TarotSpread, TarotInterpretation, SpreadPosition } from './core/types';
import { SpreadType } from './core/enums';
import { TarotDeck } from './TarotDeck';
import { InterpretationService } from './services/InterpretationService';
import type { ISpreadPlugin } from './plugins/ISpreadPlugin';

// 内置牌阵位置定义
const SPREAD_POSITIONS: Readonly<Record<SpreadType, readonly SpreadPosition[]>> = {
  [SpreadType.SINGLE]: [{ name: '核心', description: '当前问题的核心指引' }],
  [SpreadType.THREE_CARD]: [
    { name: '过去', description: '过去的经历和影响因素' },
    { name: '现在', description: '当前的状况和核心问题' },
    { name: '未来', description: '未来的发展趋势和可能结果' },
  ],
  [SpreadType.FIVE_CARD]: [
    { name: '过去', description: '已发生的事件及其影响' },
    { name: '现在', description: '当前的状况与核心' },
    { name: '隐藏', description: '未察觉的因素或潜在障碍' },
    { name: '建议', description: '行动方向和应对策略' },
    { name: '结果', description: '可能的发展结果' },
  ],
  [SpreadType.HEXAGRAM]: [
    { name: '问题现状', description: '当前面临的核心问题' },
    { name: '影响因素', description: '影响问题的外部因素' },
    { name: '基础根源', description: '问题的深层根基与过去' },
    { name: '近期过去', description: '最近已发生的事件' },
    { name: '近期未来', description: '近期的可能发展' },
    { name: '最终结果', description: '问题的最终走向' },
  ],
  [SpreadType.RELATIONSHIP]: [
    { name: '自己', description: '问卜者自身状态与感受' },
    { name: '对方', description: '对方的真实状态与感受' },
    { name: '关系现状', description: '两人当前的关系本质' },
    { name: '阻碍', description: '关系中存在的障碍与问题' },
    { name: '结果', description: '关系的发展趋势' },
  ],
  [SpreadType.CELTIC_CROSS]: [
    { name: '1.现状核心', description: '当前问题的核心本质' },
    { name: '2.阻碍助力', description: '横跨于问题之上的障碍或助力' },
    { name: '3.根源基础', description: '问题的深层根源与过往基础' },
    { name: '4.近期过去', description: '刚刚过去的影响因素' },
    { name: '5.目标理想', description: '心中的目标或理想结局' },
    { name: '6.近期未来', description: '不久将来的发展趋势' },
    { name: '7.自我态度', description: '问卜者自身的态度与定位' },
    { name: '8.外部环境', description: '周围环境与他人的影响' },
    { name: '9.希望恐惧', description: '内心的希望或恐惧' },
    { name: '10.最终结果', description: '综合所有因素后的最终结果' },
  ],
};

export class TarotSpreadEngine {
  private _deck: TarotDeck;
  private _interpreter: InterpretationService;
  private _plugins = new Map<SpreadType, ISpreadPlugin>();

  constructor(seed?: number) {
    this._deck = new TarotDeck(seed);
    this._interpreter = new InterpretationService();
  }

  /** 注册自定义牌阵插件 */
  registerPlugin(plugin: ISpreadPlugin): void {
    if (this._plugins.has(plugin.spreadType)) {
      throw new Error(`牌阵 "${plugin.spreadType}" 已注册`);
    }
    this._plugins.set(plugin.spreadType, plugin);
  }

  /** 执行牌阵占卜 */
  performSpread(spreadType: SpreadType): TarotSpread {
    const positions = SPREAD_POSITIONS[spreadType];
    if (!positions) {throw new Error(`未知牌阵类型: ${spreadType}`);}

    this._deck.shuffle();
    this._deck.cut();
    const drawn = this._deck.draw(positions.length, true);

    const cards: DrawnCard[] = drawn.map((d, i) => ({
      ...d,
      positionName: positions[i].name,
    }));

    // 优先使用插件解读
    const plugin = this._plugins.get(spreadType);
    let interpretation: TarotInterpretation;
    if (plugin) {
      const pluginResult = plugin.interpret(cards.map(c => ({
        card: c.card,
        orientation: c.orientation,
        positionName: c.positionName,
      })));
      interpretation = {
        ...this._interpreter.interpret(spreadType, cards),
        ...pluginResult,
      };
    } else {
      interpretation = this._interpreter.interpret(spreadType, cards);
    }

    return {
      spreadType,
      cards,
      timestamp: new Date().toISOString(),
      interpretation,
    };
  }

  /** 抽取每日一牌 */
  drawDailyCard(): DrawnCard {
    this._deck.shuffle();
    const drawn = this._deck.draw(1, true);
    return { ...drawn[0], positionName: '今日指引' };
  }
}

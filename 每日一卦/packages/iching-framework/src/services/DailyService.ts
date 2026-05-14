/**
 * 每日一卦服务原子
 *
 * 组合 dailyAlgorithm + hexagramData + interpretation，
 * 提供面向应用的每日卦象获取与缓存。
 *
 * 单一职责：每日卦象的时间维度管理与缓存。
 */

import type { DailyAlgorithmOutput, DivinationResult, HexagramReading } from '../core/types';
import { determineDailyHexagram } from '../algorithms/dailyAlgorithm';
import { getHexagram } from '../core/hexagramData';
import { buildDivinationResult } from '../algorithms/hexagramBuilder';
import { DivinationMethodType } from '../core/enums';
import { InterpretationService } from './InterpretationService';
import { AtomStore } from '../atoms/AtomStore';
import { AtomKeys } from '../atoms/domainAtoms';

export class DailyService {
  private _interpreter: InterpretationService;
  private _store: AtomStore;

  constructor(
    interpreter?: InterpretationService,
    store?: AtomStore
  ) {
    this._interpreter = interpreter ?? new InterpretationService();
    this._store = store ?? AtomStore.instance;
  }

  /**
   * 获取今日卦象
   * 结果缓存到 AtomStore 中。
   */
  getToday(): DivinationResult {
    const today = new Date().toISOString().slice(0, 10);
    return this.getByDate(today);
  }

  /**
   * 获取今日卦象 + 完整解读
   */
  getTodayReading(): HexagramReading {
    const result = this.getToday();
    return this._interpreter.interpret(result);
  }

  /**
   * 获取指定日期的卦象
   *
   * 算法流程：
   * 1. 检查缓存 (AtomStore hexagramCache)
   * 2. 缓存未命中 → 运行 determineDailyHexagram 算法
   * 3. 查 hexagramData 获取完整卦象
   * 4. 缓存结果
   */
  getByDate(dateStr: string): DivinationResult {
    const cache = this._store.getValue<ReadonlyMap<string, number>>(
      AtomKeys.HEXAGRAM_CACHE
    );

    const dailyResult = determineDailyHexagram({ dateStr });

    // 检查缓存
    const cachedIndex = cache?.get(dateStr);
    let index: number;

    if (cachedIndex !== undefined) {
      index = cachedIndex;
    } else {
      index = dailyResult.hexagramIndex;

      // 更新缓存
      if (cache) {
        const newCache = new Map(cache);
        newCache.set(dateStr, index);
        this._store.setValue(AtomKeys.HEXAGRAM_CACHE, newCache);
      }
    }

    const hexagram = getHexagram(index);
    if (!hexagram) {
      throw new Error(`Hexagram not found for index ${index} (date: ${dateStr})`);
    }

    return this._buildDailyResult(hexagram, [dailyResult.movingLine], dailyResult);
  }

  /**
   * 获取日期范围内的卦象列表
   */
  getDateRange(startDate: string, endDate: string): DivinationResult[] {
    const start = new Date(startDate + 'T00:00:00Z');
    const end = new Date(endDate + 'T00:00:00Z');
    const results: DivinationResult[] = [];

    const current = new Date(start);
    while (current <= end) {
      const dateStr = current.toISOString().slice(0, 10);
      results.push(this.getByDate(dateStr));
      current.setUTCDate(current.getUTCDate() + 1);
    }

    return results;
  }

  /**
   * 获取昨日卦象
   */
  getYesterday(): DivinationResult {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() - 1);
    return this.getByDate(d.toISOString().slice(0, 10));
  }

  /**
   * 获取明日卦象（预览）
   */
  getTomorrow(): DivinationResult {
    const d = new Date();
    d.setUTCDate(d.getUTCDate() + 1);
    return this.getByDate(d.toISOString().slice(0, 10));
  }

  /**
   * 获取最近 7 天的卦象
   */
  getLastWeek(): DivinationResult[] {
    const today = new Date();
    const start = new Date(today);
    start.setUTCDate(start.getUTCDate() - 6);
    return this.getDateRange(
      start.toISOString().slice(0, 10),
      today.toISOString().slice(0, 10)
    );
  }

  /**
   * 清除日期缓存
   */
  clearCache(): void {
    this._store.setValue(AtomKeys.HEXAGRAM_CACHE, new Map<string, number>());
  }

  /**
   * 获取缓存大小
   */
  get cacheSize(): number {
    const cache = this._store.getValue<ReadonlyMap<string, number>>(
      AtomKeys.HEXAGRAM_CACHE
    );
    return cache?.size ?? 0;
  }

  // ---- 私有方法 ----

  private _buildDailyResult(
    hexagram: import('../core/types').Hexagram,
    changingPositions: number[],
    daily: DailyAlgorithmOutput
  ): DivinationResult {
    return buildDivinationResult({
      hexagram,
      changingPositions,
      method: DivinationMethodType.DATE,
      seedInfo: Object.freeze({
        date: daily.date,
        hour: daily.hour,
        method: daily.method,
        calendar: daily.calendar,
        lunarYear: daily.lunarYear,
        lunarMonth: daily.lunarMonth,
        lunarDay: daily.lunarDay,
        isLeapMonth: daily.isLeapMonth,
        lunarText: daily.lunarText,
        yearBranch: daily.yearBranch,
        yearBranchNumber: daily.yearBranchNumber,
        hourBranch: daily.hourBranch,
        hourBranchNumber: daily.hourBranchNumber,
        upperNum: daily.upperTrigramNumber,
        lowerNum: daily.lowerTrigramNumber,
        movingLine: daily.movingLine,
        sumWithoutHour: daily.sumWithoutHour,
        sumWithHour: daily.sumWithHour,
      }),
    });
  }
}

/**
 * 起卦调度服务原子
 *
 * 协调多种起卦方法与解读服务，
 * 提供统一的应用级起卦接口。
 *
 * 单一职责：起卦方法的统一调度。
 */

import type { DivinationResult, HexagramReading, TimeDivinationInput, NumberDivinationInput } from '../core/types';
import { InterpretationService } from './InterpretationService';
import { divineByTime, divineByNumbers, divineRandom, divineByDate } from '../algorithms/divinationMethods';

export class DivinationService {
  private _interpreter: InterpretationService;

  constructor(interpreter?: InterpretationService) {
    this._interpreter = interpreter ?? new InterpretationService();
  }

  /**
   * 时间起卦 + 解读
   */
  divineByTime(input?: TimeDivinationInput): {
    result: DivinationResult;
    reading: HexagramReading;
  } {
    const result = divineByTime(input);
    return { result, reading: this._interpreter.interpret(result) };
  }

  /**
   * 数字起卦 + 解读
   */
  divineByNumbers(input: NumberDivinationInput): {
    result: DivinationResult;
    reading: HexagramReading;
  } {
    const result = divineByNumbers(input);
    return { result, reading: this._interpreter.interpret(result) };
  }

  /**
   * 随机起卦 + 解读
   */
  divineRandom(seed?: number): {
    result: DivinationResult;
    reading: HexagramReading;
  } {
    const result = divineRandom(seed);
    return { result, reading: this._interpreter.interpret(result) };
  }

  /**
   * 日期起卦 + 解读（每日一卦）
   */
  divineByDate(dateStr?: string): {
    result: DivinationResult;
    reading: HexagramReading;
  } {
    const d = dateStr ?? new Date().toISOString().slice(0, 10);
    const result = divineByDate(d);
    return { result, reading: this._interpreter.interpret(result) };
  }

  /**
   * 解读已有起卦结果
   */
  interpret(result: DivinationResult): HexagramReading {
    return this._interpreter.interpret(result);
  }

  /**
   * 列出所有可用的起卦方法
   */
  listMethods(): Array<{ name: string; description: string }> {
    return [
      { name: 'time', description: '时间起卦（梅花易数核心方法）— 以年月日时之数成卦' },
      { name: 'number', description: '数字起卦 — 提供1-3个数字起卦' },
      { name: 'random', description: '随机起卦 — 模拟大衍筮法或金钱卦的随机性' },
      { name: 'date', description: '日期起卦 — 每日一卦专用，梅花易数年月日时法' },
    ];
  }
}

/**
 * 解读插件接口
 *
 * 支持扩展不同流派/风格的解读插件。
 * 可实现：儒理派、象数派、图书派等不同解读风格。
 */

import type { DivinationResult, HexagramReading } from '../core/types';

export interface IInterpretationPlugin {
  /** 插件名称 */
  readonly name: string;

  /**
   * 解读卦象结果
   * @param result 起卦结果
   * @returns 完整解读
   */
  interpret(result: DivinationResult): HexagramReading;

  /**
   * 解读后处理（可选）
   * 可在解读完成后进行修饰或增强。
   */
  postProcess?(reading: HexagramReading): HexagramReading;
}

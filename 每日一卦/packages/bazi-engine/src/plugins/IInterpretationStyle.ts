import type { BaziResult } from '../core/types';

/** 解读风格扩展接口 */
export interface IInterpretationStyle {
  readonly name: string;
  readonly description: string;
  interpret(bazi: BaziResult): string;
}

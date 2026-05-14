/**
 * 起卦方法插件接口
 *
 * 定义起卦方法的抽象契约。任何新的起卦方式
 * 只需实现此接口即可通过 MethodRegistry 注册使用。
 *
 * 原子编程原则：
 * - 每个方法是一个独立插件原子
 * - 输入/输出通过明确的类型契约约束
 * - 方法之间零耦合，可独立测试
 */

import type { DivinationResult } from '../core/types';

/**
 * 起卦方法接口
 *
 * 实现此接口的方法可注册到 MethodRegistry，
 * 通过 IChingEngine 统一调度。
 */
export interface IDivinationMethod {
  /** 方法唯一标识名 */
  readonly name: string;

  /** 方法描述 */
  readonly description: string;

  /**
   * 执行起卦
   * @param params 起卦参数（各方法自定义）
   * @returns DivinationResult 完整起卦结果
   */
  divine(params: Record<string, unknown>): DivinationResult;

  /**
   * 参数校验（可选实现）
   * 返回 true 表示参数通过校验。
   */
  validateParams?(params: Record<string, unknown>): boolean;

  /**
   * 方法元数据
   */
  readonly metadata?: Readonly<Record<string, string>>;
}

/**
 * 解读插件注册中心
 *
 * 管理所有 IInterpretationPlugin 的注册与调度。
 */

import { ComponentRegistry } from './ComponentRegistry';
import type { IInterpretationPlugin } from '../plugins/IInterpretationPlugin';
import type { DivinationResult, HexagramReading } from '../core/types';

export class PluginRegistry {
  private _registry = new ComponentRegistry<IInterpretationPlugin>();

  /** 注册解读插件 */
  register(plugin: IInterpretationPlugin): void {
    this._registry.register(plugin.name, plugin);
  }

  /** 注销解读插件 */
  unregister(name: string): boolean {
    return this._registry.unregister(name);
  }

  /** 获取指定插件 */
  get(name: string): IInterpretationPlugin | null {
    return this._registry.get(name);
  }

  /** 列出所有已注册插件 */
  listPlugins(): string[] {
    return this._registry.listNames();
  }

  /**
   * 使用指定插件解读
   */
  interpretWith(name: string, result: DivinationResult): HexagramReading {
    const plugin = this._registry.getRequired(name);
    return plugin.interpret(result);
  }

  /** 注册插件数量 */
  get count(): number {
    return this._registry.size;
  }
}

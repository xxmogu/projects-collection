/**
 * 牌阵注册中心 — SpreadRegistry
 *
 * 管理内置和插件牌阵的注册、查询和列表。
 */
import type { ISpreadPlugin } from '../plugins/ISpreadPlugin';
import type { SpreadType } from '../core/enums';

export class SpreadRegistry {
  private _plugins = new Map<SpreadType, ISpreadPlugin>();

  /** 注册一个牌阵插件 */
  register(plugin: ISpreadPlugin): void {
    if (this._plugins.has(plugin.spreadType)) {
      throw new Error(`牌阵 "${plugin.spreadType}" 已注册，请先取消注册`);
    }
    this._plugins.set(plugin.spreadType, plugin);
  }

  /** 获取指定类型的牌阵插件 */
  getSpread(type: SpreadType): ISpreadPlugin | undefined {
    return this._plugins.get(type);
  }

  /** 检查牌阵是否已注册 */
  has(type: SpreadType): boolean {
    return this._plugins.has(type);
  }

  /** 列出所有已注册的牌阵类型 */
  listSpreads(): SpreadType[] {
    return [...this._plugins.keys()];
  }

  /** 取消注册 */
  unregister(type: SpreadType): boolean {
    return this._plugins.delete(type);
  }

  /** 数量 */
  get size(): number {
    return this._plugins.size;
  }

  /** 清空所有注册 */
  clear(): void {
    this._plugins.clear();
  }
}

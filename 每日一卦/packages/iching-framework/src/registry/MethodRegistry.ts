/**
 * 起卦方法注册中心
 *
 * 管理所有起卦方法的注册、查找、调用。
 * 各方法以原子插件形式注册，支持运行时动态扩展。
 */

import { ComponentRegistry } from './ComponentRegistry';
import type { IDivinationMethod } from '../plugins/IDivinationMethod';
import type { DivinationResult } from '../core/types';

/**
 * 起卦方法注册中心
 *
 * 统一管理所有 IDivinationMethod 实现。
 * 支持动态注册新方法，实现可扩展的起卦体系。
 */
export class MethodRegistry {
  private _registry = new ComponentRegistry<IDivinationMethod>();

  /** 注册起卦方法 */
  register(method: IDivinationMethod): void {
    this._registry.register(method.name, method, method.metadata);
  }

  /** 注销起卦方法 */
  unregister(name: string): boolean {
    return this._registry.unregister(name);
  }

  /** 获取指定方法 */
  getMethod(name: string): IDivinationMethod | null {
    return this._registry.get(name);
  }

  /** 列出所有可用方法 */
  listMethods(): string[] {
    return this._registry.listNames();
  }

  /** 列出所有方法名及描述 */
  listMethodDescriptions(): Array<{ name: string; description: string }> {
    return this._registry.listAll().map(({ name }) => {
      const method = this._registry.get(name);
      return {
        name,
        description: method?.description ?? '',
      };
    });
  }

  /** 检查方法是否可用 */
  has(name: string): boolean {
    return this._registry.has(name);
  }

  /**
   * 调用指定方法起卦
   */
  divine(name: string, params: Record<string, unknown> = {}): DivinationResult {
    const method = this._registry.getRequired(name);
    return method.divine(params);
  }

  /** 已注册方法数 */
  get count(): number {
    return this._registry.size;
  }
}

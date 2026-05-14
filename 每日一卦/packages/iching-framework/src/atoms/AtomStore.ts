/**
 * 原子注册中心
 *
 * AtomStore 管理应用中所有 Atom 实例的注册与查找。
 * 遵循原子编程原则：
 * - 每个 Atom 有唯一 key
 * - 支持懒注册（首次访问时初始化）
 * - 支持批量重置（用于测试隔离或登出清理）
 */

import { Atom } from './Atom';

/**
 * 原子注册中心
 *
 * 全局单例，管理所有应用级原子状态。
 */
export class AtomStore {
  private static _instance: AtomStore | null = null;

  private _atoms: Map<string, Atom<unknown>> = new Map();
  private _lazyFactories: Map<string, () => Atom<unknown>> = new Map();

  private constructor() {}

  /** 获取单例 */
  static get instance(): AtomStore {
    if (!AtomStore._instance) {
      AtomStore._instance = new AtomStore();
    }
    return AtomStore._instance;
  }

  /** 重置单例（仅用于测试） */
  static resetInstance(): void {
    AtomStore._instance = null;
  }

  /**
   * 注册一个原子
   * @param key 全局唯一键
   * @param atom Atom 实例
   */
  register<T>(key: string, atom: Atom<T>): void {
    if (this._atoms.has(key)) {
      throw new Error(`Atom "${key}" already registered. Use replace() to override.`);
    }
    this._atoms.set(key, atom as Atom<unknown>);
  }

  /**
   * 注册懒加载原子（首次 get 时才初始化）
   */
  registerLazy<T>(key: string, factory: () => Atom<T>): void {
    this._lazyFactories.set(key, factory as () => Atom<unknown>);
  }

  /**
   * 替换已有原子
   */
  replace<T>(key: string, atom: Atom<T>): void {
    this._atoms.set(key, atom as Atom<unknown>);
  }

  /**
   * 获取原子
   * 如为懒注册则首次调用时初始化。
   */
  get<T>(key: string): Atom<T> | null {
    if (this._atoms.has(key)) {
      return this._atoms.get(key) as Atom<T>;
    }

    const factory = this._lazyFactories.get(key);
    if (factory) {
      const atom = factory();
      this._atoms.set(key, atom);
      this._lazyFactories.delete(key);
      return atom as Atom<T>;
    }

    return null;
  }

  /**
   * 获取原子值（快捷方式）
   */
  getValue<T>(key: string): T | null {
    const atom = this.get<T>(key);
    return atom?.value ?? null;
  }

  /**
   * 设置原子值
   */
  setValue<T>(key: string, value: T | ((prev: T) => T)): void {
    const atom = this.get<T>(key);
    if (!atom) {
      throw new Error(`Atom "${key}" not registered.`);
    }
    atom.set(value);
  }

  /**
   * 检查原子是否已注册
   */
  has(key: string): boolean {
    return this._atoms.has(key) || this._lazyFactories.has(key);
  }

  /**
   * 取消注册
   */
  unregister(key: string): void {
    this._atoms.delete(key);
    this._lazyFactories.delete(key);
  }

  /**
   * 订阅原子变化
   * @returns 取消订阅函数
   */
  subscribe<T>(key: string, listener: (value: T) => void): () => void {
    const atom = this.get<T>(key);
    if (!atom) {
      throw new Error(`Atom "${key}" not registered.`);
    }
    return atom.subscribe(listener as (value: unknown) => void);
  }

  /**
   * 列出所有已注册的原子键
   */
  listKeys(): string[] {
    const registered = Array.from(this._atoms.keys());
    const lazy = Array.from(this._lazyFactories.keys());
    return [...registered, ...lazy];
  }

  /**
   * 重置所有原子为其初始值
   * 用于登出清理或测试隔离。
   */
  resetAll(): void {
    this._atoms.forEach((atom) => atom.reset());
  }

  /**
   * 清除所有原子及其订阅
   */
  clear(): void {
    this._atoms.forEach((atom) => atom.clearListeners());
    this._atoms.clear();
    this._lazyFactories.clear();
  }
}

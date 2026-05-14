/**
 * 原子状态单元
 *
 * Atom 是最小状态管理单元。每个 Atom：
 * - 持有单一不可变状态值
 * - 提供 get/set/reset/subscribe 四个最小操作
 * - 支持派生计算（computed atom）
 * - 零外部依赖
 *
 * 原子编程原则：
 * 1. 一个 Atom 只管理一个状态
 * 2. 状态不可变（readonly）
 * 3. 订阅者只在自己关心的 Atom 变化时收到通知
 * 4. 派生 Atom 自动追踪上游依赖
 */

type Listener<T> = (value: T) => void;
type DeriveFn<T, U> = (value: T) => U;

/**
 * 基础原子 — 状态管理的不可分割最小单元
 */
export class Atom<T> {
  private _value: T;
  private _initialValue: T;
  private _listeners: Set<Listener<T>> = new Set();

  constructor(initialValue: T) {
    this._value = initialValue;
    this._initialValue = initialValue;
  }

  /** 获取当前值（只读快照） */
  get value(): T {
    return this._value;
  }

  /**
   * 更新值
   * 如值发生变化则通知所有订阅者。
   * @param next 新值或更新函数
   */
  set(next: T | ((prev: T) => T)): void {
    const resolved = typeof next === 'function'
      ? (next as (prev: T) => T)(this._value)
      : next;

    if (!Object.is(this._value, resolved)) {
      this._value = resolved;
      this._notify();
    }
  }

  /** 重置为初始值 */
  reset(): void {
    this.set(this._initialValue);
  }

  /**
   * 订阅变化
   * @returns 取消订阅函数
   */
  subscribe(listener: Listener<T>): () => void {
    this._listeners.add(listener);
    return () => {
      this._listeners.delete(listener);
    };
  }

  /** 获取当前订阅者数量 */
  get subscriberCount(): number {
    return this._listeners.size;
  }

  /** 移除所有订阅者 */
  clearListeners(): void {
    this._listeners.clear();
  }

  private _notify(): void {
    const val = this._value;
    this._listeners.forEach((fn) => {
      try { fn(val); } catch { /* swallow subscriber errors */ }
    });
  }
}

/**
 * 派生原子 — 从另一个 Atom 计算而来
 * 当上游 Atom 变化时自动重新计算。
 */
export class DerivedAtom<T, U> {
  private _derive: DeriveFn<T, U>;
  private _unsub: (() => void) | null = null;

  readonly value: Atom<U>;

  constructor(source: Atom<T>, derive: DeriveFn<T, U>) {
    this._derive = derive;
    this.value = new Atom<U>(derive(source.value));

    // 自动追踪上游变化
    this._unsub = source.subscribe((newVal) => {
      this.value.set(this._derive(newVal));
    });
  }

  /** 断开派生链 */
  destroy(): void {
    this._unsub?.();
    this._unsub = null;
  }
}

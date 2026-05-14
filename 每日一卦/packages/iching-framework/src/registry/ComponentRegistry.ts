/**
 * 通用组件注册中心
 *
 * 提供原子化的组件注册/查找/生命周期管理机制。
 * 所有可扩展模块（起卦方法、解读插件、存储后端）
 * 均通过统一的 Registry 模式管理。
 */

/**
 * 通用组件注册表
 *
 * 泛型注册中心：T 为组件类型。
 *
 * 原子原则：
 * - 每个 Registry 实例管理一种组件类型
 * - 注册与查找是独立的原子操作
 * - 支持动态注册/注销（运行时扩展）
 */
export class ComponentRegistry<T> {
  private _components: Map<string, T> = new Map();
  private _metadata: Map<string, Readonly<Record<string, string>>> = new Map();

  /**
   * 注册组件
   * @param name 唯一标识
   * @param component 组件实例
   * @param metadata 可选元数据
   */
  register(
    name: string,
    component: T,
    metadata?: Readonly<Record<string, string>>
  ): void {
    if (this._components.has(name)) {
      throw new Error(
        `Component "${name}" already registered. Unregister first or use replace().`
      );
    }
    this._components.set(name, component);
    if (metadata) {
      this._metadata.set(name, metadata);
    }
  }

  /**
   * 替换已注册组件
   */
  replace(name: string, component: T): void {
    if (!this._components.has(name)) {
      throw new Error(`Component "${name}" not found. Use register() first.`);
    }
    this._components.set(name, component);
  }

  /**
   * 获取组件
   */
  get(name: string): T | null {
    return this._components.get(name) ?? null;
  }

  /**
   * 获取组件（带错误抛出）
   */
  getRequired(name: string): T {
    const component = this._components.get(name);
    if (!component) {
      throw new Error(`Required component "${name}" not registered.`);
    }
    return component;
  }

  /**
   * 注销组件
   */
  unregister(name: string): boolean {
    this._metadata.delete(name);
    return this._components.delete(name);
  }

  /**
   * 检查是否已注册
   */
  has(name: string): boolean {
    return this._components.has(name);
  }

  /**
   * 列出所有已注册组件名称
   */
  listNames(): string[] {
    return Array.from(this._components.keys());
  }

  /**
   * 列出所有已注册组件及元数据
   */
  listAll(): Array<{ name: string; metadata: Readonly<Record<string, string>> | null }> {
    return Array.from(this._components.keys()).map((name) => ({
      name,
      metadata: this._metadata.get(name) ?? null,
    }));
  }

  /**
   * 获取注册组件总数
   */
  get size(): number {
    return this._components.size;
  }

  /**
   * 清空所有注册
   */
  clear(): void {
    this._components.clear();
    this._metadata.clear();
  }

  /**
   * 遍历所有组件
   */
  forEach(fn: (name: string, component: T) => void): void {
    this._components.forEach((comp, name) => fn(name, comp));
  }

  /**
   * 批量注册
   */
  registerAll(entries: Array<{ name: string; component: T; metadata?: Readonly<Record<string, string>> }>): void {
    for (const { name, component, metadata } of entries) {
      this.register(name, component, metadata);
    }
  }
}

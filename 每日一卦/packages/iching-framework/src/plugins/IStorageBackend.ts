/**
 * 存储后端接口
 *
 * 抽象持久化操作，支持多种存储后端：
 * - JSON 文件存储（开发环境）
 * - SQLite（移动端本地）
 * - PostgreSQL（服务端生产环境）
 * - Redis（缓存层）
 * - AsyncStorage（React Native）
 */

/**
 * 存储后端接口
 *
 * 实现此接口即可替换存储层，影响零业务逻辑。
 */
export interface IStorageBackend {
  /** 保存数据 */
  save(key: string, data: Record<string, unknown>): Promise<void>;

  /** 加载数据 */
  load(key: string): Promise<Record<string, unknown> | null>;

  /** 删除数据 */
  delete(key: string): Promise<void>;

  /** 列出匹配前缀的所有 key */
  listKeys(prefix?: string): Promise<string[]>;

  /** 检查 key 是否存在 */
  exists(key: string): Promise<boolean>;
}

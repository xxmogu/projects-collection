/**
 * 卦象服务原子
 *
 * 提供卦象数据的查询与缓存访问。
 * 依赖于 hexagramData 原子（只读数据）。
 *
 * 单一职责：卦象数据的读取与检索。
 */

import type { Hexagram } from '../core/types';
import {
  HEXAGRAM_MAP,
  getHexagram,
  getHexagramByBinary,
  getHexagramByTrigrams,
  getHexagramByName,
  listAllHexagrams,
  isInitialized,
} from '../core/hexagramData';

/**
 * 卦象服务 — 封装所有卦象查询操作
 */
export class HexagramService {
  /**
   * 检查数据是否已初始化
   */
  get ready(): boolean {
    return isInitialized();
  }

  /**
   * 按序号获取卦象 (1-64)
   */
  getByIndex(index: number): Hexagram | null {
    this._ensureReady();
    if (index < 1 || index > 64) {return null;}
    return getHexagram(index);
  }

  /**
   * 按六爻二进制获取卦象
   * @param binary 上→下 6位，如 "111111"
   */
  getByBinary(binary: string): Hexagram | null {
    this._ensureReady();
    return getHexagramByBinary(binary);
  }

  /**
   * 按上下卦获取卦象
   */
  getByTrigrams(lowerName: string, upperName: string): Hexagram | null {
    this._ensureReady();
    return getHexagramByTrigrams(lowerName, upperName);
  }

  /**
   * 按卦名获取卦象
   */
  getByName(name: string): Hexagram | null {
    this._ensureReady();
    return getHexagramByName(name);
  }

  /**
   * 获取全部 64 卦
   */
  getAll(): readonly Hexagram[] {
    this._ensureReady();
    return listAllHexagrams();
  }

  /**
   * 按五行筛选卦象
   */
  getByElement(element: string): Hexagram[] {
    this._ensureReady();
    return Array.from(HEXAGRAM_MAP.values()).filter(
      (h) => h.element.includes(element)
    );
  }

  /**
   * 按方位筛选卦象
   */
  getByDirection(direction: string): Hexagram[] {
    this._ensureReady();
    return Array.from(HEXAGRAM_MAP.values()).filter(
      (h) => h.direction.includes(direction)
    );
  }

  /**
   * 获取卦象总数
   */
  get count(): number {
    return HEXAGRAM_MAP.size;
  }

  /**
   * 搜索（按卦名/全名/拼音/属性模糊匹配）
   */
  search(query: string): Hexagram[] {
    this._ensureReady();
    const q = query.toLowerCase();
    return Array.from(HEXAGRAM_MAP.values()).filter(
      (h) =>
        h.name.includes(q) ||
        h.nameCN.includes(q) ||
        h.pinyin.includes(q) ||
        h.attribute.includes(q) ||
        h.judgment.includes(q)
    );
  }

  /**
   * 获取卦象的上下卦信息
   */
  getStructure(hexagram: Hexagram): {
    upper: string;
    lower: string;
    upperSymbol: string;
    lowerSymbol: string;
    binary: string;
  } {
    return {
      upper: `${hexagram.upperTrigram.name}(${hexagram.upperTrigram.nature})`,
      lower: `${hexagram.lowerTrigram.name}(${hexagram.lowerTrigram.nature})`,
      upperSymbol: hexagram.upperTrigram.symbol,
      lowerSymbol: hexagram.lowerTrigram.symbol,
      binary: hexagram.binary,
    };
  }

  /**
   * 确保数据已初始化，否则抛出明确错误
   */
  private _ensureReady(): void {
    if (!isInitialized()) {
      throw new Error(
        'Hexagram data not initialized. Call initializeHexagramData() or initializeFromJsonFile() first.'
      );
    }
  }
}

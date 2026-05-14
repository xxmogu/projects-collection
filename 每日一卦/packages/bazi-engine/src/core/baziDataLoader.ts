/**
 * 八字数据加载器
 * 从 data/shengchen_bazi.json 加载数据，构建 O(1) 索引
 * 参考 iching-framework hexagramData.ts 的 idempotent 初始化模式
 */

/** 天干 JSON 条目 */
export interface TianganEntry {
  readonly name: string;
  readonly pinyin: string;
  readonly yin_yang: string;
  readonly element: string;
  readonly nature: string;
  readonly direction: string;
  readonly season: string;
  readonly body_part: string;
  readonly character: string;
}

/** 地支 JSON 条目 */
export interface DizhiEntry {
  readonly name: string;
  readonly pinyin: string;
  readonly yin_yang: string;
  readonly element: string;
  readonly animal: string;
  readonly direction: string;
  readonly season: string;
  readonly month: string;
  readonly hour: string;
  readonly nature: string;
  readonly body_part: string;
  readonly character: string;
}

/** 五行 JSON 条目 */
export interface WuxingEntry {
  readonly element: string;
  readonly direction: string;
  readonly season: string;
  readonly color: string;
  readonly nature: string;
}

/** 十神 JSON 条目 */
export interface ShishenEntry {
  readonly name: string;
  readonly relationship: string;
  readonly description: string;
}

/** 八字数据 JSON 顶层结构 */
export interface BaziDataJson {
  readonly description: string;
  readonly source: string;
  readonly total_categories: number;
  readonly categories: readonly string[];
  readonly tiangan: { readonly items: readonly TianganEntry[] };
  readonly dizhi?: { readonly items: readonly DizhiEntry[] };
  readonly wuxing?: { readonly items: readonly WuxingEntry[] };
  readonly shishen?: { readonly items: readonly ShishenEntry[] };
}

/** 加载后的不可变八字数据 */
export interface BaziData {
  readonly tiangan: ReadonlyArray<TianganEntry>;
  readonly tianganByName: ReadonlyMap<string, TianganEntry>;
  readonly dizhi: ReadonlyArray<DizhiEntry>;
  readonly dizhiByName: ReadonlyMap<string, DizhiEntry>;
  readonly wuxing: ReadonlyArray<WuxingEntry>;
  readonly wuxingByName: ReadonlyMap<string, WuxingEntry>;
  readonly shishen: ReadonlyArray<ShishenEntry>;
  readonly shishenByName: ReadonlyMap<string, ShishenEntry>;
}

let _baziData: BaziData | null = null;

/** 从 JSON 初始化八字数据（idempotent） */
export function initializeBaziData(json: BaziDataJson): BaziData {
  if (_baziData) {return _baziData;}

  const tiangan = Object.freeze([...json.tiangan.items]) as ReadonlyArray<TianganEntry>;
  const tianganByName = new Map(tiangan.map(t => [t.name, t]));

  const dizhiRaw = json.dizhi?.items ?? [];
  const dizhi = Object.freeze([...dizhiRaw]) as ReadonlyArray<DizhiEntry>;
  const dizhiByName = new Map(dizhi.map(d => [d.name, d]));

  const wuxingRaw = json.wuxing?.items ?? [];
  const wuxing = Object.freeze([...wuxingRaw]) as ReadonlyArray<WuxingEntry>;
  const wuxingByName = new Map(wuxing.map(w => [w.element, w]));

  const shishenRaw = json.shishen?.items ?? [];
  const shishen = Object.freeze([...shishenRaw]) as ReadonlyArray<ShishenEntry>;
  const shishenByName = new Map(shishen.map(s => [s.name, s]));

  _baziData = Object.freeze({
    tiangan, tianganByName,
    dizhi, dizhiByName,
    wuxing, wuxingByName,
    shishen, shishenByName,
  });

  return _baziData;
}

/** 获取已加载的八字数据（未初始化则抛错） */
export function getBaziData(): BaziData {
  if (!_baziData) {throw new Error('八字数据未初始化，请先调用 initializeBaziData()');}
  return _baziData;
}

/** 重置数据（测试用） */
export function resetBaziData(): void {
  _baziData = null;
}

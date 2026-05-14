export type ZiweiGender = 'male' | 'female';

export interface ZiweiInput {
  readonly year: number;
  readonly month: number;
  readonly day: number;
  readonly hour: number;
  readonly minute?: number;
  readonly gender: ZiweiGender;
}

export interface ZiweiStarEntry {
  readonly name: string;
  readonly pinyin?: string;
  readonly element?: string;
  readonly nature?: string;
  readonly yin_yang?: string;
  readonly keywords?: string;
  readonly character?: string;
  readonly specialties?: string;
  readonly body_part?: string;
  readonly interpretation?: string;
}

export interface ZiweiStarGroupJson {
  readonly name: string;
  readonly stars: readonly ZiweiStarEntry[];
}

export interface ZiweiPalaceEntry {
  readonly name: string;
  readonly pinyin: string;
  readonly position: string;
  readonly meaning: string;
  readonly interpretation: string;
  readonly related_to: string;
}

export interface ZiweiSihuaEntry {
  readonly name: string;
  readonly pinyin: string;
  readonly nature: string;
  readonly category: string;
  readonly meaning: string;
  readonly interpretation: string;
  readonly tiangan_rules: string;
}

export interface ZiweiAuxiliaryStarEntry {
  readonly name: string;
  readonly meaning: string;
}

export interface ZiweiAuxiliaryCategoryJson {
  readonly name: string;
  readonly stars: readonly ZiweiAuxiliaryStarEntry[];
}

export interface ZiweiDataJson {
  readonly description: string;
  readonly source: string;
  readonly total_categories: number;
  readonly categories: readonly string[];
  readonly zhuxing: {
    readonly name: string;
    readonly description: string;
    readonly groups: Readonly<Record<string, ZiweiStarGroupJson>>;
  };
  readonly twelve_palaces: {
    readonly name: string;
    readonly description: string;
    readonly palaces: readonly ZiweiPalaceEntry[];
  };
  readonly sihua: {
    readonly name: string;
    readonly description: string;
    readonly items: readonly ZiweiSihuaEntry[];
  };
  readonly auxiliary_stars: {
    readonly name: string;
    readonly description: string;
    readonly categories: Readonly<Record<string, ZiweiAuxiliaryCategoryJson>>;
  };
}

export interface ZiweiStar {
  readonly name: string;
  readonly pinyin: string;
  readonly element: string;
  readonly nature: string;
  readonly yinYang: string;
  readonly keywords: readonly string[];
  readonly character: string;
  readonly specialties: string;
  readonly bodyPart: string;
  readonly interpretation: string;
  readonly groupKey: string;
  readonly groupName: string;
}

export interface ZiweiPalace {
  readonly name: string;
  readonly pinyin: string;
  readonly position: string;
  readonly meaning: string;
  readonly interpretation: string;
  readonly relatedTo: string;
}

export interface ZiweiSihua {
  readonly name: string;
  readonly pinyin: string;
  readonly nature: string;
  readonly category: string;
  readonly meaning: string;
  readonly interpretation: string;
  readonly tianganRules: string;
}

export interface ZiweiAuxiliaryStar {
  readonly name: string;
  readonly meaning: string;
  readonly categoryName: string;
}

export interface ZiweiData {
  readonly majorStars: readonly ZiweiStar[];
  readonly majorStarByName: ReadonlyMap<string, ZiweiStar>;
  readonly palaces: readonly ZiweiPalace[];
  readonly palaceByName: ReadonlyMap<string, ZiweiPalace>;
  readonly sihua: readonly ZiweiSihua[];
  readonly sihuaByName: ReadonlyMap<string, ZiweiSihua>;
  readonly auxiliaryStars: readonly ZiweiAuxiliaryStar[];
  readonly auxiliaryStarByName: ReadonlyMap<string, ZiweiAuxiliaryStar>;
}

export interface ZiweiStarPlacement {
  readonly star: ZiweiStar;
  readonly palaceIndex: number;
}

export interface ZiweiAuxiliaryPlacement {
  readonly star: ZiweiAuxiliaryStar;
  readonly palaceIndex: number;
}

export interface ZiweiSihuaAssignment {
  readonly transformation: ZiweiSihua;
  readonly targetStarName: string;
  readonly palaceIndex: number | null;
}

export interface ZiweiPalaceReading {
  readonly palace: ZiweiPalace;
  readonly earthlyBranch: string;
  readonly majorStars: readonly ZiweiStar[];
  readonly auxiliaryStars: readonly ZiweiAuxiliaryStar[];
  readonly sihua: readonly ZiweiSihuaAssignment[];
  readonly summary: string;
}

export interface ZiweiResult {
  readonly input: ZiweiInput;
  readonly yearStem: string;
  readonly yearBranch: string;
  readonly zodiac: string;
  readonly mingPalace: ZiweiPalaceReading;
  readonly bodyPalace: ZiweiPalaceReading;
  readonly palaces: readonly ZiweiPalaceReading[];
  readonly mainStars: readonly string[];
  readonly summary: string;
  readonly career: string;
  readonly wealth: string;
}

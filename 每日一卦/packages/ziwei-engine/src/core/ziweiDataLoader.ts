import type {
  ZiweiAuxiliaryStar,
  ZiweiData,
  ZiweiDataJson,
  ZiweiPalace,
  ZiweiSihua,
  ZiweiStar,
} from './types';

let ziweiData: ZiweiData | null = null;

function splitKeywords(keywords: string | undefined): readonly string[] {
  if (!keywords) {
    return Object.freeze([]);
  }
  return Object.freeze(keywords.split(/[、,，]/).map(item => item.trim()).filter(Boolean));
}

function normalizeMajorStars(json: ZiweiDataJson): readonly ZiweiStar[] {
  const stars = Object.entries(json.zhuxing.groups).flatMap(([groupKey, group]) =>
    group.stars.map((star): ZiweiStar => ({
      name: star.name,
      pinyin: star.pinyin ?? '',
      element: star.element ?? '',
      nature: star.nature ?? '',
      yinYang: star.yin_yang ?? '',
      keywords: splitKeywords(star.keywords),
      character: star.character ?? '',
      specialties: star.specialties ?? '',
      bodyPart: star.body_part ?? '',
      interpretation: star.interpretation ?? '',
      groupKey,
      groupName: group.name,
    })),
  );
  return Object.freeze(stars);
}

function normalizePalaces(json: ZiweiDataJson): readonly ZiweiPalace[] {
  return Object.freeze(json.twelve_palaces.palaces.map((palace): ZiweiPalace => ({
    name: palace.name,
    pinyin: palace.pinyin,
    position: palace.position,
    meaning: palace.meaning,
    interpretation: palace.interpretation,
    relatedTo: palace.related_to,
  })));
}

function normalizeSihua(json: ZiweiDataJson): readonly ZiweiSihua[] {
  return Object.freeze(json.sihua.items.map((item): ZiweiSihua => ({
    name: item.name,
    pinyin: item.pinyin,
    nature: item.nature,
    category: item.category,
    meaning: item.meaning,
    interpretation: item.interpretation,
    tianganRules: item.tiangan_rules,
  })));
}

function normalizeAuxiliaryStars(json: ZiweiDataJson): readonly ZiweiAuxiliaryStar[] {
  const stars = Object.values(json.auxiliary_stars.categories).flatMap(category =>
    category.stars.map((star): ZiweiAuxiliaryStar => ({
      name: star.name,
      meaning: star.meaning,
      categoryName: category.name,
    })),
  );
  return Object.freeze(stars);
}

export function initializeZiweiData(json: ZiweiDataJson): ZiweiData {
  if (ziweiData) {
    return ziweiData;
  }

  const majorStars = normalizeMajorStars(json);
  const palaces = normalizePalaces(json);
  const sihua = normalizeSihua(json);
  const auxiliaryStars = normalizeAuxiliaryStars(json);

  ziweiData = Object.freeze({
    majorStars,
    majorStarByName: new Map(majorStars.map(star => [star.name, star])),
    palaces,
    palaceByName: new Map(palaces.map(palace => [palace.name, palace])),
    sihua,
    sihuaByName: new Map(sihua.map(item => [item.name, item])),
    auxiliaryStars,
    auxiliaryStarByName: new Map(auxiliaryStars.map(star => [star.name, star])),
  });

  return ziweiData;
}

export function getZiweiData(): ZiweiData {
  if (!ziweiData) {
    throw new Error('Ziwei data has not been initialized. Call initializeZiweiData() first.');
  }
  return ziweiData;
}

export function resetZiweiData(): void {
  ziweiData = null;
}

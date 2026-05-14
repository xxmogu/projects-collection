import type { ZiweiPalaceReading } from '../core/types';

function starList(reading: ZiweiPalaceReading): string {
  return reading.majorStars.map(star => star.name).join('、');
}

export function summarizePalace(reading: ZiweiPalaceReading): string {
  const stars = starList(reading);
  if (!stars) {
    return `${reading.palace.name}在${reading.earthlyBranch}位，${reading.palace.interpretation}`;
  }

  const leadStar = reading.majorStars[0];
  const sihuaText = reading.sihua.length > 0
    ? `，并见${reading.sihua.map(item => item.transformation.name).join('、')}`
    : '';

  return `${reading.palace.name}在${reading.earthlyBranch}位，主星${stars}${sihuaText}。${leadStar.interpretation}`;
}

export function buildZiweiSummary(
  mingPalace: ZiweiPalaceReading,
  bodyPalace: ZiweiPalaceReading,
  zodiac: string,
): string {
  const mingStars = starList(mingPalace) || '无主星';
  const bodyStars = starList(bodyPalace) || '无主星';
  return `命主属${zodiac}，命宫在${mingPalace.earthlyBranch}位，主星为${mingStars}；身宫在${bodyPalace.earthlyBranch}位，主星为${bodyStars}。`;
}

export function buildDomainAdvice(label: string, reading: ZiweiPalaceReading): string {
  const leadStar = reading.majorStars[0];
  if (!leadStar) {
    return `${label}宫暂未见主星，宜以宫位本义为基础，稳步推进并重视长期积累。`;
  }
  return `${label}宫见${leadStar.name}，${leadStar.specialties || leadStar.character}。${leadStar.interpretation}`;
}

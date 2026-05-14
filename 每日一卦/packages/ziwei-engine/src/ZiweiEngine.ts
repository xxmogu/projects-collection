import type {
  ZiweiDataJson,
  ZiweiInput,
  ZiweiPalaceReading,
  ZiweiResult,
} from './core/types';
import { getZiweiData, initializeZiweiData } from './core/ziweiDataLoader';
import {
  calculateBodyPalaceIndex,
  calculateMingPalaceIndex,
  earthlyBranchForPalace,
  getYearStemBranch,
  validateDateParts,
} from './algorithms/palaceCalculator';
import { assignSihua, placeAuxiliaryStars, placeMajorStars } from './algorithms/starPlacement';
import { buildDomainAdvice, buildZiweiSummary, summarizePalace } from './algorithms/interpretation';

export class ZiweiEngine {
  constructor(data?: ZiweiDataJson) {
    if (data) {
      initializeZiweiData(data);
    }
  }

  calculate(input: ZiweiInput): ZiweiResult {
    this.validateInput(input);
    const data = getZiweiData();
    const stemBranch = getYearStemBranch(input.year);
    const mingPalaceIndex = calculateMingPalaceIndex(input.month, input.hour);
    const bodyPalaceBranchIndex = calculateBodyPalaceIndex(input.month, input.hour);
    const bodyPalaceIndex = ((bodyPalaceBranchIndex - mingPalaceIndex) % 12 + 12) % 12;
    const majorPlacements = placeMajorStars(data.majorStars, input);
    const auxiliaryPlacements = placeAuxiliaryStars(data.auxiliaryStars, input);
    const sihuaAssignments = assignSihua(data.sihua, majorPlacements, stemBranch.stem);

    const palaces = data.palaces.map((palace, palaceIndex): ZiweiPalaceReading => {
      const reading = {
        palace,
        earthlyBranch: earthlyBranchForPalace(mingPalaceIndex, palaceIndex),
        majorStars: majorPlacements
          .filter(item => item.palaceIndex === palaceIndex)
          .map(item => item.star),
        auxiliaryStars: auxiliaryPlacements
          .filter(item => item.palaceIndex === palaceIndex)
          .map(item => item.star),
        sihua: sihuaAssignments.filter(item => item.palaceIndex === palaceIndex),
        summary: '',
      };
      return { ...reading, summary: summarizePalace(reading) };
    });

    const mingPalace = palaces[0];
    const bodyPalace = palaces[bodyPalaceIndex];
    const careerIndex = data.palaces.findIndex(palace => palace.name === '事业宫');
    const wealthIndex = data.palaces.findIndex(palace => palace.name === '财帛宫');
    const careerPalace = palaces[careerIndex >= 0 ? careerIndex : 8];
    const wealthPalace = palaces[wealthIndex >= 0 ? wealthIndex : 4];

    return {
      input,
      yearStem: stemBranch.stem,
      yearBranch: stemBranch.branch,
      zodiac: stemBranch.zodiac,
      mingPalace,
      bodyPalace,
      palaces,
      mainStars: majorPlacements.map(item => item.star.name),
      summary: buildZiweiSummary(mingPalace, bodyPalace, stemBranch.zodiac),
      career: buildDomainAdvice('事业', careerPalace),
      wealth: buildDomainAdvice('财帛', wealthPalace),
    };
  }

  private validateInput(input: ZiweiInput): void {
    validateDateParts(input.year, input.month, input.day);
    if (!Number.isInteger(input.hour) || input.hour < 0 || input.hour > 23) {
      throw new Error('Hour must be an integer between 0 and 23.');
    }
    if (input.gender !== 'male' && input.gender !== 'female') {
      throw new Error('Gender must be male or female.');
    }
  }
}

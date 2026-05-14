/**
 * 卦象衍生构建器原子
 *
 * 从本卦派生出变卦、互卦、综卦、错卦。
 * 每个构建函数都是纯函数：输入 Hexagram + 变爻位置 → 输出衍生卦。
 */

import type { Hexagram, ChangingLine, DivinationResult } from '../core/types';
import { YinYang, DivinationMethodType } from '../core/enums';
import {
  getHexagramByBinary,
} from '../core/hexagramData';

/**
 * 翻转单个爻的阴阳属性
 * 最小原子：bit flip
 */
export function flipYinYang(nature: YinYang): YinYang {
  return nature === YinYang.YANG ? YinYang.YIN : YinYang.YANG;
}

/**
 * 构建变卦（之卦）
 *
 * 将指定位置的爻阴阳反转，得到新的六爻二进制，
 * 查找对应的卦象。
 *
 * @param hexagram 本卦
 * @param changingPositions 变爻位置数组 (1-6)
 * @returns 变卦 Hexagram | null
 */
export function buildChangedHexagram(
  hexagram: Hexagram,
  changingPositions: readonly number[]
): { hexagram: Hexagram | null; changingLines: ChangingLine[] } {
  if (changingPositions.length === 0) {
    return { hexagram: null, changingLines: [] };
  }

  const binaryArr = hexagram.binary.split(''); // 上→下
  const changingLines: ChangingLine[] = [];

  for (const pos of changingPositions) {
    const line = hexagram.lines[pos - 1];
    const newNature = flipYinYang(line.nature);

    // binary 索引：pos6→0, pos5→1, ..., pos1→5
    const idx = 6 - pos;
    binaryArr[idx] = newNature === YinYang.YANG ? '1' : '0';

    changingLines.push({
      position: pos,
      original: line.nature,
      changed: newNature,
      originalText: line.text,
      originalTextCN: line.textCN,
      interpretation: '',
    });
  }

  const changedBinary = binaryArr.join('');
  const changedHexagram = getHexagramByBinary(changedBinary);

  return {
    hexagram: changedHexagram ?? null,
    changingLines: Object.freeze(changingLines) as ChangingLine[],
  };
}

/**
 * 构建互卦
 *
 * 互卦下卦 = 本卦二、三、四爻 (pos2,pos3,pos4)
 * 互卦上卦 = 本卦三、四、五爻 (pos3,pos4,pos5)
 *
 * binary 是上→下: pos6,pos5,pos4,pos3,pos2,pos1 → indices 0,1,2,3,4,5
 * - 互卦上卦 = pos5,pos4,pos3 → binary[1],binary[2],binary[3]
 * - 互卦下卦 = pos4,pos3,pos2 → binary[2],binary[3],binary[4]
 */
export function buildMutualHexagram(hexagram: Hexagram): Hexagram | null {
  const b = hexagram.binary;
  const mutualTop = b[1] + b[2] + b[3];     // pos5,pos4,pos3
  const mutualBottom = b[2] + b[3] + b[4];   // pos4,pos3,pos2
  const mutualBinary = mutualTop + mutualBottom;

  return getHexagramByBinary(mutualBinary);
}

/**
 * 构建综卦（上下颠倒）
 * 将六爻二进制反转。
 */
export function buildReversedHexagram(hexagram: Hexagram): Hexagram | null {
  const reversedBinary = hexagram.binary.split('').reverse().join('');
  return getHexagramByBinary(reversedBinary);
}

/**
 * 构建错卦（阴阳全变）
 * 所有爻的阴阳属性取反。
 */
export function buildOppositeHexagram(hexagram: Hexagram): Hexagram | null {
  const oppositeBinary = hexagram.binary
    .split('')
    .map((b) => (b === '1' ? '0' : '1'))
    .join('');
  return getHexagramByBinary(oppositeBinary);
}

/**
 * 从本卦构建完整的 DivinationResult（含变卦/互卦/综卦/错卦）
 *
 * 复合原子函数：组合上述四个构建器，产生完整起卦结果。
 */
export function buildDivinationResult(params: {
  hexagram: Hexagram;
  changingPositions: readonly number[];
  method: DivinationMethodType;
  seedInfo: Readonly<Record<string, unknown>>;
}): DivinationResult {
  const { hexagram, changingPositions, method, seedInfo } = params;

  const { hexagram: changed, changingLines } = buildChangedHexagram(
    hexagram,
    changingPositions
  );

  return Object.freeze({
    originalHexagram: hexagram,
    changingLines,
    changedHexagram: changed,
    mutualHexagram: buildMutualHexagram(hexagram),
    reversedHexagram: buildReversedHexagram(hexagram),
    oppositeHexagram: buildOppositeHexagram(hexagram),
    method,
    timestamp: new Date().toISOString(),
    seedInfo,
  } as DivinationResult);
}

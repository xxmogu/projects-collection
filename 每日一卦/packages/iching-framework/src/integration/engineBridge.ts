/**
 * 引擎桥接层
 *
 * 将 Python iching_engine 的核心算法以 SHA-256 确定性方式
 * 在 TypeScript 侧重新实现，确保与 Python 引擎行为完全一致。
 *
 * 核心桥接：
 * 1. SHA-256 日期哈希 → 与 Python DateBasedDivination.divine() 等价
 * 2. 时间/数字起卦委托给 algorithms/ 层（消除重复代码）
 * 3. 完整结果构建委托给 hexagramBuilder（消除重复代码）
 *
 * 兼容性保证：
 * - 相同日期输入 → 相同 SHA-256 哈希 → 相同卦象
 * - 使用与 Python 相同的字节提取逻辑
 */

import type { DivinationResult, Hexagram } from '../core/types';
import { DivinationMethodType } from '../core/enums';
import {
  HEXAGRAM_MAP,
  HEXAGRAM_BINARY_MAP,
} from '../core/hexagramData';
import {
  buildChangedHexagram,
} from '../algorithms/hexagramBuilder';
import {
  divineByTime,
  divineByNumbers,
} from '../algorithms/divinationMethods';

// Re-export algorithm functions under bridge names for backward compatibility
export { divineByTime as divineByTimeBridge, divineByNumbers as divineByNumbersBridge };

// ============================================================
// SHA-256 工具（与 Python hashlib.sha256().digest() 等价）
// ============================================================

async function sha256Digest(input: string): Promise<Uint8Array> {
  const encoder = new TextEncoder();
  const data = encoder.encode(input);
  const hash = await crypto.subtle.digest('SHA-256', data);
  return new Uint8Array(hash);
}

function readBigEndianU32(bytes: Uint8Array, offset: number = 0): number {
  return ((bytes[offset] << 24) |
          (bytes[offset + 1] << 16) |
          (bytes[offset + 2] << 8) |
          bytes[offset + 3]) >>> 0;
}

// ============================================================
// 日期确定性起卦（SHA-256 版，与 Python 等价）
// ============================================================

export async function divineByDateSHA256(dateStr: string): Promise<DivinationResult> {
  const hashBytes = await sha256Digest(dateStr);

  const hexagramIndex = (readBigEndianU32(hashBytes, 0) % 64) + 1;
  const hexagram = HEXAGRAM_MAP.get(hexagramIndex);
  if (!hexagram) {
    throw new Error(`DateSHA256: hexagram not found for index ${hexagramIndex}`);
  }

  const movingLine = (hashBytes[4] % 6) + 1;
  const isStatic = (hashBytes[5] % 8) === 0;
  const changingPositions: number[] = isStatic ? [] : [movingLine];

  return buildFullResult(hexagram, changingPositions, DivinationMethodType.DATE, {
    date: dateStr,
    hash_hex: Array.from(hashBytes.slice(0, 8))
      .map(b => b.toString(16).padStart(2, '0')).join(''),
    moving_line: isStatic ? null : movingLine,
    algorithm: 'SHA-256',
  });
}

export async function computeDateHashBytes(dateStr: string): Promise<Uint8Array> {
  return sha256Digest(dateStr);
}

export function hexagramIndexFromHash(hashBytes: Uint8Array): number {
  return (readBigEndianU32(hashBytes, 0) % 64) + 1;
}

export function changingLineFromHash(hashBytes: Uint8Array): { positions: number[]; isStatic: boolean } {
  const movingLine = (hashBytes[4] % 6) + 1;
  const isStatic = (hashBytes[5] % 8) === 0;
  return { positions: isStatic ? [] : [movingLine], isStatic };
}

// ============================================================
// 完整结果构建（与 Python DivinationMethod._build_result() 等价）
// ============================================================

function buildFullResult(
  hexagram: Hexagram,
  changingPositions: number[],
  method: DivinationMethodType,
  seedInfo: Record<string, unknown> = {}
): DivinationResult {
  const { hexagram: changed, changingLines } = buildChangedHexagram(hexagram, changingPositions);

  // 互卦
  const b = hexagram.binary;
  const mutualTop = b[1] + b[2] + b[3];
  const mutualBottom = b[2] + b[3] + b[4];
  const mutualBinary = mutualTop + mutualBottom;
  const mutual = HEXAGRAM_BINARY_MAP.get(mutualBinary) ?? null;

  // 综卦
  const reversedBinary = b.split('').reverse().join('');
  const reversed = HEXAGRAM_BINARY_MAP.get(reversedBinary) ?? null;

  // 错卦
  const oppositeBinary = b.split('').map((c: string) => c === '1' ? '0' : '1').join('');
  const opposite = HEXAGRAM_BINARY_MAP.get(oppositeBinary) ?? null;

  return Object.freeze({
    originalHexagram: hexagram,
    changingLines: Object.freeze(changingLines),
    changedHexagram: changed,
    mutualHexagram: mutual,
    reversedHexagram: reversed,
    oppositeHexagram: opposite,
    method,
    timestamp: new Date().toISOString(),
    seedInfo: Object.freeze(seedInfo),
  } as DivinationResult);
}

// ============================================================
// 等价性验证
// ============================================================

export async function verifyEquivalence(
  dateStr: string,
  pythonHexagramIndex: number,
  pythonChangingLines: number[]
): Promise<{ equivalent: boolean; tsIndex: number; tsChangingLines: number[]; message: string }> {
  const tsResult = await divineByDateSHA256(dateStr);
  const tsIndex = tsResult.originalHexagram.index;
  const tsChangingLines = tsResult.changingLines.map(cl => cl.position);

  const sameIndex = tsIndex === pythonHexagramIndex;
  const sameChanging = tsChangingLines.length === pythonChangingLines.length &&
    tsChangingLines.every((p, i) => p === pythonChangingLines[i]);

  return {
    equivalent: sameIndex && sameChanging,
    tsIndex,
    tsChangingLines,
    message: sameIndex && sameChanging
      ? `✅ 等价: ${dateStr} → 卦#${tsIndex}`
      : `❌ 不等价: TS=#${tsIndex}[${tsChangingLines}], PY=#${pythonHexagramIndex}[${pythonChangingLines}]`,
  };
}

export async function verifyEquivalenceBatch(
  cases: Array<{ dateStr: string; pythonHexagramIndex: number; pythonChangingLines: number[] }>
): Promise<Array<{ dateStr: string; equivalent: boolean; tsIndex: number; tsChangingLines: number[]; message: string }>> {
  return Promise.all(cases.map(async c => {
    const r = await verifyEquivalence(c.dateStr, c.pythonHexagramIndex, c.pythonChangingLines);
    return { ...r, dateStr: c.dateStr };
  }));
}

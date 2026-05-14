/**
 * 响应解析器 — 解析 AI JSON 响应为结构化 AiReading
 * Response parser — parses AI JSON response into structured AiReading
 */

import type { AiReading } from '../core/types';

/** 原始 AI 输出（JSON 解析后的对象） */
interface RawReadingOutput {
  summary?: unknown;
  situation?: unknown;
  additional?: unknown;
  advice?: unknown;
  cautions?: unknown;
  followUpQuestion?: unknown;
  // Legacy field support (iching Edge Function uses "changingLines")
  changingLines?: unknown;
}

/** 标准化解读结果为不可变 AiReading */
export function parseAiResponse(rawContent: string): Readonly<AiReading> {
  try {
    const parsed: RawReadingOutput = JSON.parse(rawContent);
    return normalizeReading(parsed);
  } catch {
    // 非 JSON 格式：降级为全文摘要
    return Object.freeze({
      summary: rawContent.slice(0, 200),
      situation: '',
      additional: '',
      advice: '',
      cautions: '',
      followUpQuestion: '',
    });
  }
}

/** 将原始解析字段标准化为 AiReading */
export function normalizeReading(source: RawReadingOutput): Readonly<AiReading> {
  const src = source && typeof source === 'object' ? source : {};

  // 兼容旧字段名 "changingLines" 和新字段名 "additional"
  const additional = String(
    (src.additional !== undefined ? src.additional : src.changingLines) ?? ''
  );

  return Object.freeze({
    summary: String(src.summary ?? '').slice(0, 200),
    situation: String(src.situation ?? ''),
    additional,
    advice: String(src.advice ?? ''),
    cautions: String(src.cautions ?? ''),
    followUpQuestion: String(src.followUpQuestion ?? ''),
  });
}

/** 空解读（用于初始化） */
export const EMPTY_READING: Readonly<AiReading> = Object.freeze({
  summary: '',
  situation: '',
  additional: '',
  advice: '',
  cautions: '',
  followUpQuestion: '',
});

/**
 * responseParser 单元测试
 */

import { parseAiResponse, normalizeReading, EMPTY_READING } from '../../src/algorithms/responseParser';
import {
  SAMPLE_AI_RESPONSE_JSON,
  SAMPLE_AI_RESPONSE_MALFORMED,
  SAMPLE_AI_RESPONSE_EMPTY,
} from '../testData';

describe('parseAiResponse', () => {
  it('parses valid JSON response', () => {
    const result = parseAiResponse(SAMPLE_AI_RESPONSE_JSON);
    expect(result.summary).toContain('积蓄力量');
    expect(result.situation).toContain('转折期');
    expect(result.additional).toContain('初九');
    expect(result.advice).toContain('专业技能');
    expect(result.cautions).toContain('跳槽');
    expect(result.followUpQuestion).toContain('瓶颈');
  });

  it('falls back for malformed JSON', () => {
    const result = parseAiResponse(SAMPLE_AI_RESPONSE_MALFORMED);
    expect(result.summary).toBe(SAMPLE_AI_RESPONSE_MALFORMED.slice(0, 200));
    expect(result.situation).toBe('');
    expect(result.additional).toBe('');
    expect(result.advice).toBe('');
  });

  it('handles empty JSON object', () => {
    const result = parseAiResponse(SAMPLE_AI_RESPONSE_EMPTY);
    expect(result.summary).toBe('');
    expect(result.situation).toBe('');
  });

  it('handles empty string', () => {
    const result = parseAiResponse('');
    expect(result.summary).toBe('');
  });

  it('returns frozen object', () => {
    const result = parseAiResponse(SAMPLE_AI_RESPONSE_JSON);
    expect(Object.isFrozen(result)).toBe(true);
  });
});

describe('normalizeReading', () => {
  it('normalizes valid reading object', () => {
    const reading = normalizeReading({
      summary: '测试摘要',
      situation: '测试情境',
      additional: '测试补充',
      advice: '测试建议',
      cautions: '测试警示',
      followUpQuestion: '测试问题',
    });
    expect(reading.summary).toBe('测试摘要');
    expect(reading.situation).toBe('测试情境');
    expect(reading.additional).toBe('测试补充');
  });

  it('handles null/undefined input', () => {
    const result = normalizeReading(null as never);
    expect(result.summary).toBe('');
    expect(result.situation).toBe('');
  });

  it('compatibly reads changingLines as additional', () => {
    const reading = normalizeReading({
      changingLines: '变爻分析内容',
    });
    expect(reading.additional).toBe('变爻分析内容');
  });

  it('prefers additional over changingLines', () => {
    const reading = normalizeReading({
      additional: '新版字段',
      changingLines: '旧版字段',
    });
    expect(reading.additional).toBe('新版字段');
  });

  it('truncates long summaries', () => {
    const longSummary = 'x'.repeat(300);
    const reading = normalizeReading({ summary: longSummary });
    expect(reading.summary.length).toBe(200);
  });

  it('coerces non-string fields to strings', () => {
    const reading = normalizeReading({ summary: 123, situation: true });
    expect(reading.summary).toBe('123');
    expect(reading.situation).toBe('true');
  });
});

describe('EMPTY_READING', () => {
  it('is frozen', () => {
    expect(Object.isFrozen(EMPTY_READING)).toBe(true);
  });

  it('has empty string fields', () => {
    expect(EMPTY_READING.summary).toBe('');
    expect(EMPTY_READING.situation).toBe('');
    expect(EMPTY_READING.additional).toBe('');
    expect(EMPTY_READING.advice).toBe('');
    expect(EMPTY_READING.cautions).toBe('');
    expect(EMPTY_READING.followUpQuestion).toBe('');
  });
});

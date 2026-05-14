/**
 * AI 引擎测试 — 工厂函数与工具函数
 */

import type { AiRequest, AiResponse, AiReading, DivinationType } from '../src/core/types';
import type { AiProviderResponse, AiMessage } from '../src/plugins/IAiProvider';
import type { IAiProvider } from '../src/plugins/IAiProvider';
import { AiService } from '../src/services/AiService';
import { TEST_QUESTION, TEST_ICHING_CONTEXT, SAMPLE_AI_RESPONSE_JSON } from './testData';

/** 创建测试用的 AI 请求 */
export function makeTestRequest<TContext>(
  divinationType: DivinationType,
  contextData: TContext,
  question?: string
): Readonly<AiRequest<TContext>> {
  return Object.freeze({
    divinationType,
    contextData: Object.freeze(contextData),
    question: question ?? TEST_QUESTION,
    timestamp: new Date().toISOString(),
  });
}

/** 创建模拟的 AI 提供者响应 */
export function makeProviderResponse(overrides?: Partial<AiProviderResponse>): AiProviderResponse {
  return {
    id: overrides?.id ?? 'test-response-id',
    model: overrides?.model ?? 'deepseek-chat',
    content: overrides?.content ?? SAMPLE_AI_RESPONSE_JSON,
    tokensUsed: overrides?.tokensUsed ?? 500,
  };
}

/** 创建模拟的 AI 提供者 */
export function createMockProvider(responses?: readonly AiProviderResponse[]): IAiProvider {
  const queue = [...(responses ?? [makeProviderResponse()])];
  return {
    sendMessage: async (_messages: readonly AiMessage[]): Promise<AiProviderResponse> => {
      const next = queue.shift();
      if (!next) {
        throw new Error('Mock provider: no more responses queued');
      }
      return next;
    },
  };
}

/** 创建带模拟提供者的 AiService */
export function createTestAiService(responses?: readonly AiProviderResponse[]): AiService {
  return new AiService({ provider: createMockProvider(responses) });
}

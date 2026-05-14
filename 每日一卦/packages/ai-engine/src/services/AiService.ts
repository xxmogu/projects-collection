/**
 * AI 服务层 — 编排提示词构建、提供者调用、响应解析和结果组装
 * AI service — orchestrates prompt building, provider calls, response parsing
 */

import type { AiRequest, AiResponse } from '../core/types';
import { buildSystemPrompt, buildUserPrompt } from '../algorithms/promptBuilder';
import { parseAiResponse } from '../algorithms/responseParser';
import type { IAiProvider } from '../plugins/IAiProvider';

/** AI 服务配置 */
export interface AiServiceConfig {
  readonly provider: IAiProvider;
}

/** AI 服务 */
export class AiService {
  private readonly provider: IAiProvider;

  constructor(config: Readonly<AiServiceConfig>) {
    this.provider = config.provider;
  }

  /** 执行 AI 分析 */
  async analyze<TContext>(request: Readonly<AiRequest<TContext>>): Promise<Readonly<AiResponse>> {
    const systemPrompt = buildSystemPrompt(request.divinationType);
    const userPrompt = buildUserPrompt(request.divinationType, request.contextData, request.question);

    const providerResponse = await this.provider.sendMessage([
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userPrompt },
    ]);

    const reading = parseAiResponse(providerResponse.content);

    return Object.freeze({
      id: providerResponse.id,
      model: providerResponse.model,
      cached: false,
      reading,
      tokensUsed: providerResponse.tokensUsed,
    });
  }
}

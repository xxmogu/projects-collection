/**
 * DeepSeek 提供者 — 使用 OpenAI 兼容协议调用 DeepSeek API
 * DeepSeek provider — calls DeepSeek API via OpenAI-compatible protocol
 */

import type { IAiProvider, AiMessage, AiProviderResponse } from '../IAiProvider';

/** DeepSeek API 配置 */
export interface DeepSeekConfig {
  readonly apiKey: string;
  readonly baseUrl?: string;
  readonly model?: string;
}

const DEFAULT_BASE_URL = 'https://api.deepseek.com';
const DEFAULT_MODEL = 'deepseek-chat';

/** DeepSeek 提供者实现 */
export class DeepSeekProvider implements IAiProvider {
  private readonly apiKey: string;
  private readonly baseUrl: string;
  private readonly model: string;

  constructor(config: Readonly<DeepSeekConfig>) {
    this.apiKey = config.apiKey;
    this.baseUrl = config.baseUrl ?? DEFAULT_BASE_URL;
    this.model = config.model ?? DEFAULT_MODEL;
  }

  async sendMessage(messages: readonly AiMessage[]): Promise<AiProviderResponse> {
    const response = await fetch(`${this.baseUrl}/v1/chat/completions`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${this.apiKey}`,
      },
      body: JSON.stringify({
        model: this.model,
        messages,
        temperature: 0.7,
        max_tokens: 1024,
        response_format: { type: 'json_object' },
      }),
    });

    if (!response.ok) {
      const errorBody = await response.text();
      throw new Error(`DeepSeek API error ${response.status}: ${errorBody}`);
    }

    const data = await response.json() as Record<string, unknown>;
    const choices = data.choices as Array<{ message?: { content?: string } }> | undefined;
    const content = choices?.[0]?.message?.content ?? '';

    if (!content) {
      throw new Error('Empty response from DeepSeek');
    }

    const usage = data.usage as { total_tokens?: number } | undefined;

    return {
      id: String(data.id ?? ''),
      model: String(data.model ?? this.model),
      content,
      tokensUsed: usage?.total_tokens,
    };
  }
}

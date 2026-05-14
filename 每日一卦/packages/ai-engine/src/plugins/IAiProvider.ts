/**
 * AI 服务提供者接口
 * AI service provider interface — abstraction for LLM providers
 */

/** AI 消息格式（兼容 OpenAI 协议） */
export interface AiMessage {
  readonly role: 'system' | 'user';
  readonly content: string;
}

/** AI 提供者响应 */
export interface AiProviderResponse {
  readonly id: string;
  readonly model: string;
  readonly content: string;
  readonly tokensUsed?: number;
}

/** AI 服务提供者接口 */
export interface IAiProvider {
  /** 发送消息并获取响应 */
  readonly sendMessage: (messages: readonly AiMessage[]) => Promise<AiProviderResponse>;
}

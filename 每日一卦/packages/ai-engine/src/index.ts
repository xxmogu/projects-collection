/**
 * 易览 AI 分析引擎 — @yilan/ai
 * AI-powered divination analysis engine with multi-type support and DeepSeek integration
 */

// Main service
export { AiService } from './services/AiService';
export type { AiServiceConfig } from './services/AiService';

// Algorithms layer
export { buildSystemPrompt, buildUserPrompt } from './algorithms/promptBuilder';
export { parseAiResponse, normalizeReading, EMPTY_READING } from './algorithms/responseParser';
export { getDailyLimit, checkRateLimit } from './algorithms/rateLimiter';
export type { RateLimitResult } from './algorithms/rateLimiter';

// Plugins layer
export type { IAiProvider, AiMessage, AiProviderResponse } from './plugins/IAiProvider';
export { DeepSeekProvider } from './plugins/implementations/DeepSeekProvider';
export type { DeepSeekConfig } from './plugins/implementations/DeepSeekProvider';

// Types and enums
export type {
  DivinationType,
  AiReading,
  AiRequest,
  AiResponse,
  IChingContext,
  TarotContext,
  TarotCardSummary,
  BaziContext,
  BaziPillarSummary,
  ZiweiContext,
  AstrologyContext,
  MeihuaContext,
  EdgeFunctionRequest,
} from './core/types';

export { RateLimitTier, RATE_LIMIT_MAP } from './core/enums';
export type { RateLimitTier as RateLimitTierType } from './core/enums';

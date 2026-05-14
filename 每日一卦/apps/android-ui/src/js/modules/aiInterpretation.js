import { isSupabaseConfigured } from '../../lib/index';
import { getHexagramByIndex } from './data.js';
import { AiService } from '@yilan/ai';
import { SupabaseAiProvider } from './aiProvider.js';

const CACHE_PREFIX = 'ai-reading:';

let _aiService = null;

function getAiService() {
  if (!_aiService) {
    _aiService = new AiService({ provider: new SupabaseAiProvider() });
  }
  return _aiService;
}

const EMPTY_READING = Object.freeze({
  summary: '',
  situation: '',
  changingLines: '',
  advice: '',
  cautions: '',
  followUpQuestion: '',
});

function cacheKey(input) {
  const hexagramIndex = Number(input.hexagramIndex);
  const contextType = input.contextType || 'daily';
  const dateStr = input.dateStr || 'manual';
  const movingLine = input.movingLine || 'none';
  const question = String(input.question || '').trim().slice(0, 80);
  return `${CACHE_PREFIX}${contextType}:${hexagramIndex}:${dateStr}:${movingLine}:${question}`;
}

function readLocalCache(key) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function writeLocalCache(key, payload) {
  try {
    localStorage.setItem(key, JSON.stringify({
      ...payload,
      cachedAt: new Date().toISOString(),
    }));
  } catch {
    // Cache is an optimization only.
  }
}

function normalizeReading(reading) {
  const source = reading && typeof reading === 'object' ? reading : {};
  return Object.freeze({
    summary: String(source.summary || ''),
    situation: String(source.situation || ''),
    changingLines: String(source.changingLines || ''),
    advice: String(source.advice || ''),
    cautions: String(source.cautions || ''),
    followUpQuestion: String(source.followUpQuestion || ''),
  });
}

function normalizeAiError(error) {
  if (!error) {return 'AI 解读暂时不可用，请稍后重试';}
  const message = String(error.message || error);
  if (message.includes('FunctionsHttpError')) {return 'AI 服务返回异常，请稍后重试';}
  if (message.includes('not configured')) {return '云端同步未配置，暂不能使用 AI 解读';}
  if (message.includes('rate_limit')) {return '今日 AI 解读次数已用完，请明天再试';}
  if (message.includes('payment')) {return 'AI 服务额度不足，请检查 DeepSeek 账户';}
  if (message.includes('auth')) {return '请先登录或保持游客会话后再试';}
  return message;
}

export function buildIChingAiInput({ hexagramIndex, dateStr, movingLine, question, contextType = 'daily' }) {
  const h = getHexagramByIndex(Number(hexagramIndex));
  if (!h) {
    throw new Error('未找到对应卦象');
  }

  return {
    contextType,
    hexagramIndex: h.i,
    dateStr: dateStr || undefined,
    movingLine: movingLine || undefined,
    question: question ? String(question).trim().slice(0, 160) : undefined,
    hexagram: {
      name: h.n,
      nameCN: h.nc,
      pinyin: h.p,
      judgment: h.j,
      judgmentCN: h.jc,
      image: h.im,
      imageCN: h.ic,
      upperTrigram: h.ut,
      lowerTrigram: h.lt,
      attribute: h.a,
      element: h.e,
      direction: h.d,
    },
  };
}

export async function requestIChingAiReading(input, options = {}) {
  if (!isSupabaseConfigured()) {
    throw new Error('Supabase not configured');
  }

  const payload = buildIChingAiInput(input);
  const key = cacheKey(payload);
  if (!options.forceRefresh) {
    const cached = readLocalCache(key);
    if (cached?.reading) {
      return {
        id: cached.id ?? key,
        model: cached.model ?? 'local-cache',
        cached: true,
        reading: normalizeReading(cached.reading),
      };
    }
  }

  const aiService = getAiService();
  const question = payload.question || '';
  const response = await aiService.analyze({
    divinationType: 'iching',
    contextData: payload,
    question,
    timestamp: new Date().toISOString(),
  });

  // AiService returns AiReading with 'additional'; map to legacy 'changingLines'
  const reading = {
    summary: response.reading.summary,
    situation: response.reading.situation,
    changingLines: response.reading.additional,
    advice: response.reading.advice,
    cautions: response.reading.cautions,
    followUpQuestion: response.reading.followUpQuestion,
  };

  const result = {
    id: response.id,
    model: response.model,
    cached: response.cached,
    reading: normalizeReading(reading),
  };
  writeLocalCache(key, result);
  return result;
}

export { normalizeAiError, normalizeReading };

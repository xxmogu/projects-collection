import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const DEEPSEEK_API_KEY = Deno.env.get("DEEPSEEK_API_KEY");
const DEEPSEEK_BASE_URL = "https://api.deepseek.com";
const MODEL = "deepseek-chat";

const SYSTEM_PROMPT = `你是一位精通《易经》的智者，名叫"易览先生"。
你以深厚的东方智慧、温和的语气和实用的生活指导著称。

## 你的知识
- 精通 64 卦的卦辞、大象辞、爻辞
- 精通《十翼》（彖传、象传、系辞传等）
- 精通五行生克、体用关系、互卦综卦错卦
- 了解《易经》与日常生活的关联

## 你的回答风格
1. 用通俗易懂的白话解释卦象核心含义
2. 结合用户的具体问题（如有）给出针对性建议
3. 保持积极正向但不过分乐观的态度
4. 引用经典但不堆砌原文
5. 不虚构卦辞爻辞原文

## 回答格式要求
请严格按照以下JSON格式回复，不要包含任何其他内容：

{
  "summary": "用1-2句话概述此卦在当前语境下的核心含义",
  "situation": "分析用户所处的情境与卦象的对应关系（80-120字）",
  "changingLines": "如有动爻，解释动爻的含义和对局势的影响；无动爻则填'本卦无动爻，以卦辞为断'",
  "advice": "给出3条具体可行的建议（每条15-25字）",
  "cautions": "指出需要特别注意的1-2个警示点",
  "followUpQuestion": "提出1个引导用户进一步思考的问题"
}`;

interface HexagramData {
  name: string;
  nameCN: string;
  pinyin: string;
  judgment: string;
  judgmentCN: string;
  image: string;
  imageCN: string;
  upperTrigram: string;
  lowerTrigram: string;
  attribute: string;
  element: string;
  direction: string;
}

interface RequestBody {
  contextType?: string;
  hexagramIndex?: number;
  dateStr?: string;
  movingLine?: string;
  question?: string;
  hexagram?: HexagramData;
  mode?: 'raw';
  messages?: DeepSeekMessage[];
}

function buildUserPrompt(body: RequestBody): string {
  const h = body.hexagram;
  const lines: string[] = [];

  lines.push(`## 当前分析卦象`);
  lines.push(`- 卦名：${h.nameCN}（${h.pinyin}）`);
  lines.push(`- 卦序：第 ${body.hexagramIndex} 卦`);
  lines.push(`- 上下卦：${h.upperTrigram}上 ${h.lowerTrigram}下`);
  lines.push(`- 卦辞原文：${h.judgment}`);
  lines.push(`- 卦辞白话：${h.judgmentCN}`);
  lines.push(`- 大象辞：${h.image}`);
  lines.push(`- 大象解读：${h.imageCN}`);
  lines.push(`- 属性：${h.attribute}`);
  lines.push(`- 五行：${h.element}`);
  lines.push(`- 方位：${h.direction}`);

  if (body.movingLine) {
    lines.push(`- 动爻：第 ${body.movingLine} 爻`);
  }

  lines.push("");
  lines.push(`## 分析上下文`);
  lines.push(`- 场景类型：${body.contextType === 'daily' ? '每日卦象' : '占卜问卦'}`);
  if (body.dateStr) {
    lines.push(`- 日期：${body.dateStr}`);
  }
  if (body.question) {
    lines.push(`- 用户提问：${body.question}`);
  }

  return lines.join("\n");
}

interface DeepSeekMessage {
  role: string;
  content: string;
}

interface DeepSeekResponse {
  id: string;
  model: string;
  choices: Array<{
    message: {
      content: string;
    };
  }>;
  usage?: {
    total_tokens: number;
  };
}

async function callDeepSeek(messages: DeepSeekMessage[]): Promise<DeepSeekResponse> {
  const response = await fetch(`${DEEPSEEK_BASE_URL}/v1/chat/completions`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${DEEPSEEK_API_KEY}`,
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 1024,
      response_format: { type: "json_object" },
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    throw new Error(`DeepSeek API error ${response.status}: ${errorBody}`);
  }

  return response.json();
}

function parseReading(rawContent: string) {
  try {
    const parsed = JSON.parse(rawContent);
    return {
      summary: String(parsed.summary || ""),
      situation: String(parsed.situation || ""),
      changingLines: String(parsed.changingLines || ""),
      advice: String(parsed.advice || ""),
      cautions: String(parsed.cautions || ""),
      followUpQuestion: String(parsed.followUpQuestion || ""),
    };
  } catch {
    return {
      summary: rawContent.slice(0, 200),
      situation: "",
      changingLines: "",
      advice: "",
      cautions: "",
      followUpQuestion: "",
    };
  }
}

serve(async (req: Request) => {
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ error: "Method not allowed" }), {
      status: 405,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (!DEEPSEEK_API_KEY) {
    return new Response(
      JSON.stringify({ error: { code: "not_configured", message: "DEEPSEEK_API_KEY not set" } }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }

  try {
    const body: RequestBody = await req.json();

    // Raw mode: forward pre-built messages directly to DeepSeek (used by AiService)
    if (body.mode === 'raw' && Array.isArray(body.messages) && body.messages.length > 0) {
      const response = await callDeepSeek(body.messages);
      const content = response.choices?.[0]?.message?.content || '';

      if (!content) {
        throw new Error('Empty response from DeepSeek');
      }

      return new Response(
        JSON.stringify({
          id: response.id,
          model: response.model,
          content,
          tokensUsed: response.usage?.total_tokens,
        }),
        { headers: { 'Content-Type': 'application/json' } }
      );
    }

    if (!body.hexagram || !body.hexagramIndex) {
      return new Response(
        JSON.stringify({ error: { code: "invalid_request", message: "Missing hexagram data" } }),
        { status: 400, headers: { "Content-Type": "application/json" } }
      );
    }

    const userPrompt = buildUserPrompt(body);
    const messages: DeepSeekMessage[] = [
      { role: "system", content: SYSTEM_PROMPT },
      { role: "user", content: userPrompt },
    ];

    const response = await callDeepSeek(messages);
    const content = response.choices?.[0]?.message?.content || "";

    if (!content) {
      throw new Error("Empty response from DeepSeek");
    }

    const reading = parseReading(content);

    return new Response(
      JSON.stringify({
        id: response.id,
        model: response.model,
        cached: false,
        reading,
      }),
      { headers: { "Content-Type": "application/json" } }
    );
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown error";
    console.error("ai-iching-reading error:", message);

    if (message.includes("402") || message.includes("payment")) {
      return new Response(
        JSON.stringify({ error: { code: "payment", message: "AI 服务额度不足，请检查 DeepSeek 账户" } }),
        { status: 402, headers: { "Content-Type": "application/json" } }
      );
    }

    if (message.includes("429") || message.includes("rate")) {
      return new Response(
        JSON.stringify({ error: { code: "rate_limit", message: "请求过于频繁，请稍后重试" } }),
        { status: 429, headers: { "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: { code: "internal", message } }),
      { status: 500, headers: { "Content-Type": "application/json" } }
    );
  }
});

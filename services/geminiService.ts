
import { GoogleGenAI, Type } from "@google/genai";
import { IntelligenceReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

const reportSchema = {
  type: Type.OBJECT,
  properties: {
    languages: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "检测到的主要语言列表（如：中文、英语、俄语）。"
    },
    overallSentiment: {
      type: Type.STRING,
      description: "整体情感：正面, 负面, 中性, 或 高风险/预警。"
    },
    sentimentScore: {
      type: Type.NUMBER,
      description: "从 -100（负面）到 100（正面）的得分。"
    },
    keyNarratives: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "识别出的主要叙事或观点，请使用中文。"
    },
    mentionsCount: {
      type: Type.NUMBER,
      description: "相关的总提及量估算。"
    },
    sources: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          platform: { type: Type.STRING },
          count: { type: Type.NUMBER },
          sampleContent: { type: Type.STRING, description: "典型内容摘要，必须真实且与 URL 对应。" },
          url: { type: Type.STRING, description: "该情报来源的真实、可访问的互联网原始链接。严禁编造。" },
          origin: { type: Type.STRING, description: "内容的潜在地理或组织来源。" }
        },
        required: ["platform", "count", "sampleContent", "url"]
      }
    },
    riskAssessment: {
      type: Type.STRING,
      description: "对安全、声誉或信息战风险的详细分析，请使用中文。"
    },
    propagationPath: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: "叙事如何在各平台间传播的路径追踪，请使用中文。"
    }
  },
  required: ["languages", "overallSentiment", "sentimentScore", "keyNarratives", "mentionsCount", "sources", "riskAssessment", "propagationPath"]
};

export async function analyzeKeyword(keyword: string): Promise<IntelligenceReport> {
  // 使用 gemini-3-flash-preview 替换 pro 模型，Flash 模型通常拥有更高的 RPM 配额
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: `你是一个高级 OSINT 情报分析官。请对关键词 "${keyword}" 进行深入的情报搜集。
    任务核心要求：
    1. 【时间限制】：仅搜集发布时间在过去 72 小时（3天）之内的实时内容。对于陈旧信息请忽略。
    2. 【平台覆盖】：重点搜索 X (Twitter), Telegram, Facebook, Reddit 以及全球主流新闻媒体。
    3. 【来源真实性】：必须提供真实的、可点击的原始链接 (URL)。严禁编造任何虚假链接或数据。
    4. 【深度分析】：评估信息的真实性、来源可追溯性、叙事演变路径以及潜在的安全或公关风险。
    5. 【语言】：所有分析结论、摘要和报告正文必须使用简体中文。
    
    当前参考时间：${new Date().toLocaleString()}。请确保所有情报的时效性严格控制在 72 小时内。
    按照请求的 JSON 结构提供响应。`,
    config: {
      tools: [{ googleSearch: {} }],
      responseMimeType: "application/json",
      responseSchema: reportSchema,
    },
  });

  const result = JSON.parse(response.text);
  
  return {
    ...result,
    id: Math.random().toString(36).substr(2, 9),
    keyword,
    timestamp: new Date().toISOString(),
  };
}

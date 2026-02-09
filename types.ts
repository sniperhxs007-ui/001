
export enum Platform {
  X = 'X (推特)',
  TELEGRAM = 'Telegram (电报)',
  FACEBOOK = 'Facebook',
  REDDIT = 'Reddit',
  INSTAGRAM = 'Instagram',
  WEBSITE = '全球网页'
}

export enum Sentiment {
  POSITIVE = '正面',
  NEGATIVE = '负面',
  NEUTRAL = '中性',
  RISK = '高风险/预警'
}

export interface IntelligenceReport {
  id: string;
  keyword: string;
  timestamp: string;
  languages: string[];
  sentimentScore: number;
  overallSentiment: Sentiment;
  keyNarratives: string[];
  mentionsCount: number;
  sources: {
    platform: Platform;
    count: number;
    sampleContent: string;
    url: string;
    origin?: string;
  }[];
  riskAssessment: string;
  propagationPath: string[];
}

export interface AnalysisState {
  isAnalyzing: boolean;
  analyzingKeywords: string[]; // 当前正在分析的关键词列表
  error: string | null;
  reports: IntelligenceReport[]; // 改为数组，存储多个报告
}

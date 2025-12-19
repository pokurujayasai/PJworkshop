
export type SentimentType = 'POSITIVE' | 'NEGATIVE' | 'NEUTRAL';

export interface SentimentResult {
  sentiment: SentimentType;
  confidence: number;
  explanation: string;
  keywords: string[];
  emotions: {
    joy: number;
    anger: number;
    sadness: number;
    surprise: number;
  };
}

export interface ReviewEntry {
  id: string;
  text: string;
  timestamp: number;
  analysis?: SentimentResult;
  isLoading: boolean;
  error?: string;
}

export interface DashboardStats {
  total: number;
  positive: number;
  negative: number;
  neutral: number;
  avgConfidence: number;
}

export type AnalysisStatus = 'idle' | 'analyzing' | 'completed' | 'error';

export interface Recommendation {
  element: string;
  suggestion: string;
  reason: string;
}

export interface AnalyzeResponse {
  url: string;
  forms: number;
  inputs: number;
  buttons: number;
  links: number;
  recommendations: Recommendation[];
}

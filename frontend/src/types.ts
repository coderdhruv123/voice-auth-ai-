export enum Language {
  ENGLISH = 'English',
  TAMIL = 'Tamil',
  HINDI = 'Hindi',
  TELUGU = 'Telugu',
  MALAYALAM = 'Malayalam'
}

export interface AnalysisResult {
  isHuman: boolean;
  confidence: number;
  reasoning: string;
  detectedLanguage: string;
  artifacts: string[];
  technicalDetails?: {
    spectralFlatness?: string;
    pitchConsistency?: string;
    backgroundNoise?: string;
  };
}

export interface AudioState {
  blob: Blob | null;
  url: string | null;
  fileName: string | null;
  duration: number;
}

export interface SavedRecord {
  id?: number;
  username: string;
  timestamp: number;
  fileName: string;
  duration: number;
  language: string;
  blob: Blob;
  result: AnalysisResult;
}

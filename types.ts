export interface PracticeSession {
  id: string;
  date: string; // ISO string
  durationMinutes: number;
  pieces: string[]; // List of pieces practiced (names for display)
  pieceIds?: string[]; // IDs of specific RepertoireItems
  notes: string;
  mood: 'great' | 'good' | 'neutral' | 'bad' | 'frustrated';
  aiFeedback?: string;
}

export type PieceStatus = 'planned' | 'learning' | 'polishing' | 'mastered' | 'maintained';
export type Difficulty = 'beginner' | 'intermediate' | 'advanced' | 'professional';
export type Language = 'en' | 'ja';

export interface RepertoireItem {
  id: string;
  title: string;
  composer: string;
  difficulty: Difficulty;
  status: PieceStatus;
  targetTempo?: number;
  notes?: string;
  addedDate: string;
}

export interface UserStats {
  totalSessions: number;
  totalMinutes: number;
  currentStreak: number;
  lastPracticeDate: string | null;
}

export enum ViewState {
  DASHBOARD = 'DASHBOARD',
  HISTORY = 'HISTORY',
  REPERTOIRE = 'REPERTOIRE',
  ANALYTICS = 'ANALYTICS',
  COACH = 'COACH'
}
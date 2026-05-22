export type QuestionDifficulty = 'foundation' | 'practitioner' | 'advanced' | 'specialist';

export type QuestionCategory =
  | 'clinical-decisions'
  | 'patient-safety-risk'
  | 'leadership-escalation'
  | 'infection-prevention-control'
  | 'clinical-data-calculations';

export interface WardRushQuestion {
  id: string;
  category: QuestionCategory;
  difficulty: QuestionDifficulty;
  scenario: string;
  question: string;
  options: string[];
  correctOptionIndex: number;
  explanation: string;
  xp: number;
}

export type GamePhase = 'idle' | 'challenge' | 'result' | 'review' | 'reviewDetail';

export interface ChallengeAnswer {
  questionId: string;
  selectedOptionIndex: number | null;
  isCorrect: boolean;
}

export interface CategoryPerformance {
  correct: number;
  total: number;
}

export interface ChallengeResult {
  questions: WardRushQuestion[];
  answers: ChallengeAnswer[];
  correctAnswers: number;
  totalQuestions: number;
  accuracy: number;
  totalTimeMs: number;
  xpEarned: number;
  categoryPerformance: Partial<Record<QuestionCategory, CategoryPerformance>>;
  weakestCategory: QuestionCategory | null;
}

export interface LeaderboardEntry {
  id?: string;
  score: number;
  streak: number;
  timestamp: number;
  uid: string;
  displayName?: string | null;
}

export type AchievementId =
  | 'first-challenge'
  | 'perfect-round'
  | 'streak-3'
  | 'streak-7'
  | 'speed-round'
  | 'top-scorer'
  | 'clinical-master'
  | 'safety-champion'
  | 'leader'
  | 'ipc-expert'
  | 'data-ace';

export interface Achievement {
  id: AchievementId;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt?: number;
}

export interface UserStats {
  uid: string;
  displayName: string | null;
  photoURL: string | null;
  totalXP: number;
  currentStreak: number;
  bestStreak: number;
  lastChallengeDate: string | null;
  challengesCompleted: number;
  averageAccuracy: number;
  categoryPerformance: Partial<Record<QuestionCategory, CategoryPerformance>>;
  unlockedAchievements: AchievementId[];
}

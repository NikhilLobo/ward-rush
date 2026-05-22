import type { WardRushQuestion, QuestionCategory, QuestionDifficulty } from '../types/game';
import QUESTIONS from './questionBank';

const ALL_CATEGORIES: QuestionCategory[] = [
  'clinical-decisions',
  'patient-safety-risk',
  'leadership-escalation',
  'infection-prevention-control',
  'clinical-data-calculations',
];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function selectDailyChallenge(): WardRushQuestion[] {
  return ALL_CATEGORIES.map(cat => {
    const pool = QUESTIONS.filter(q => q.category === cat);
    return shuffle(pool)[0];
  }).filter((q): q is WardRushQuestion => Boolean(q));
}

export function selectPracticeChallenge(
  category: QuestionCategory,
  count = 5,
  difficulty: QuestionDifficulty | null = null,
): WardRushQuestion[] {
  let pool = QUESTIONS.filter(q => q.category === category);
  if (difficulty) pool = pool.filter(q => q.difficulty === difficulty);
  // Fall back to all difficulties if the filtered pool is too small
  if (pool.length < count && difficulty) {
    pool = QUESTIONS.filter(q => q.category === category);
  }
  return shuffle(pool).slice(0, count);
}

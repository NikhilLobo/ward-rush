import type { WardRushQuestion, ChallengeAnswer, QuestionCategory, CategoryPerformance, ChallengeResult } from '../types/game';

export const PRACTICE_XP_MULTIPLIER = 0.5; // practice earns half XP vs daily challenge

// Accuracy bonus multipliers
function accuracyMultiplier(correctCount: number, total: number): number {
  const pct = correctCount / total;
  if (pct === 1)    return 1.5;
  if (pct >= 0.8)   return 1.25;
  if (pct >= 0.6)   return 1.1;
  return 1;
}

// Speed bonus — only applied when accuracy >= 80%
function speedBonus(totalTimeMs: number, correctCount: number, total: number): number {
  if (correctCount / total < 0.8) return 0;
  const seconds = totalTimeMs / 1000;
  if (seconds < 30)  return 20;
  if (seconds < 45)  return 10;
  if (seconds < 60)  return 5;
  return 0;
}

export function calculateXP(
  questions: WardRushQuestion[],
  answers: ChallengeAnswer[],
  totalTimeMs: number,
  isPractice = false,
): number {
  const correctCount = answers.filter(a => a.isCorrect).length;
  if (correctCount === 0) return 0;

  const baseXP = answers.reduce((sum, a, i) => {
    return a.isCorrect ? sum + (questions[i]?.xp ?? 0) : sum;
  }, 0);

  const total = answers.length;
  const raw = Math.round(baseXP * accuracyMultiplier(correctCount, total))
    + speedBonus(totalTimeMs, correctCount, total);
  return isPractice ? Math.round(raw * PRACTICE_XP_MULTIPLIER) : raw;
}

export function computeResult(
  questions: WardRushQuestion[],
  answers: ChallengeAnswer[],
  totalTimeMs: number,
  isPractice = false,
): ChallengeResult {
  const correctAnswers = answers.filter(a => a.isCorrect).length;
  const accuracy = Math.round((correctAnswers / answers.length) * 100);
  const xpEarned = calculateXP(questions, answers, totalTimeMs, isPractice);

  const categoryPerformance: Partial<Record<QuestionCategory, CategoryPerformance>> = {};
  questions.forEach((q, i) => {
    const cat = q.category;
    if (!categoryPerformance[cat]) categoryPerformance[cat] = { correct: 0, total: 0 };
    categoryPerformance[cat]!.total++;
    if (answers[i]?.isCorrect) categoryPerformance[cat]!.correct++;
  });

  // Weakest = lowest accuracy category (0-correct preferred)
  let weakestCategory: QuestionCategory | null = null;
  let lowestPct = Infinity;
  for (const [cat, perf] of Object.entries(categoryPerformance) as [QuestionCategory, CategoryPerformance][]) {
    const pct = perf.correct / perf.total;
    if (pct < lowestPct) {
      lowestPct = pct;
      weakestCategory = cat;
    }
  }

  return {
    questions,
    answers,
    correctAnswers,
    totalQuestions: questions.length,
    accuracy,
    totalTimeMs,
    xpEarned,
    categoryPerformance,
    weakestCategory,
  };
}

import type { Achievement, AchievementId, ChallengeResult, UserStats, QuestionCategory } from '../types/game';

export const ALL_ACHIEVEMENTS: Omit<Achievement, 'unlocked' | 'unlockedAt'>[] = [
  {
    id: 'first-challenge',
    title: 'First Steps',
    description: 'Complete your first challenge.',
    icon: '🏅',
  },
  {
    id: 'perfect-round',
    title: 'Perfect Round',
    description: 'Answer all 5 questions correctly in one challenge.',
    icon: '⭐',
  },
  {
    id: 'speed-round',
    title: 'Speed Round',
    description: 'Complete a challenge with 100% accuracy in under 30 seconds.',
    icon: '⚡',
  },
  {
    id: 'top-scorer',
    title: 'Top Scorer',
    description: 'Earn 400 XP or more in a single challenge.',
    icon: '🏆',
  },
  {
    id: 'streak-3',
    title: 'On a Roll',
    description: 'Play for 3 consecutive days.',
    icon: '🔥',
  },
  {
    id: 'streak-7',
    title: 'Seven Day Streak',
    description: 'Play for 7 consecutive days.',
    icon: '💎',
  },
  {
    id: 'clinical-master',
    title: 'Clinical Master',
    description: 'Score 100% in a Clinical Decisions practice challenge.',
    icon: '🧠',
  },
  {
    id: 'safety-champion',
    title: 'Safety Champion',
    description: 'Score 100% in a Patient Safety practice challenge.',
    icon: '⚠️',
  },
  {
    id: 'leader',
    title: 'Leader',
    description: 'Score 100% in a Leadership & Escalation practice challenge.',
    icon: '👥',
  },
  {
    id: 'ipc-expert',
    title: 'IPC Expert',
    description: 'Score 100% in an Infection Control practice challenge.',
    icon: '🦠',
  },
  {
    id: 'data-ace',
    title: 'Data Ace',
    description: 'Score 100% in a Clinical Data practice challenge.',
    icon: '📊',
  },
];

const CATEGORY_ACHIEVEMENTS: Record<QuestionCategory, AchievementId> = {
  'clinical-decisions': 'clinical-master',
  'patient-safety-risk': 'safety-champion',
  'leadership-escalation': 'leader',
  'infection-prevention-control': 'ipc-expert',
  'clinical-data-calculations': 'data-ace',
};

function isPracticeChallenge(result: ChallengeResult): QuestionCategory | null {
  if (result.questions.length < 2) return null;
  const cats = new Set(result.questions.map(q => q.category));
  if (cats.size === 1) return [...cats][0];
  return null;
}

export function checkNewAchievements(
  result: ChallengeResult,
  stats: UserStats,
): AchievementId[] {
  const already = new Set(stats.unlockedAchievements ?? []);
  const earned: AchievementId[] = [];

  function maybeAdd(id: AchievementId) {
    if (!already.has(id)) earned.push(id);
  }

  maybeAdd('first-challenge');

  if (result.correctAnswers === result.totalQuestions) {
    maybeAdd('perfect-round');
  }

  if (
    result.accuracy === 100 &&
    result.totalTimeMs < 30_000
  ) {
    maybeAdd('speed-round');
  }

  if (result.xpEarned >= 400) {
    maybeAdd('top-scorer');
  }

  if (stats.currentStreak >= 3) maybeAdd('streak-3');
  if (stats.currentStreak >= 7) maybeAdd('streak-7');

  const practiceCategory = isPracticeChallenge(result);
  if (practiceCategory && result.correctAnswers === result.totalQuestions) {
    maybeAdd(CATEGORY_ACHIEVEMENTS[practiceCategory]);
  }

  return earned;
}

export function buildAchievementList(unlockedIds: AchievementId[]): Achievement[] {
  const unlocked = new Set(unlockedIds);
  return ALL_ACHIEVEMENTS.map(a => ({
    ...a,
    unlocked: unlocked.has(a.id),
  }));
}

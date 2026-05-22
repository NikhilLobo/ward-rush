import type { QuestionCategory } from '../types/game';

export const DAILY_PRACTICE_LIMIT = 3;

interface DailyUsage {
  date: string;
  counts: Partial<Record<QuestionCategory, number>>;
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function getUsage(): DailyUsage {
  const today = todayISO();
  try {
    const raw = localStorage.getItem('wr_daily_practice');
    if (raw) {
      const parsed = JSON.parse(raw) as DailyUsage;
      if (parsed.date === today) return parsed;
    }
  } catch { /* ignore */ }
  return { date: today, counts: {} };
}

function saveUsage(usage: DailyUsage): void {
  try {
    localStorage.setItem('wr_daily_practice', JSON.stringify(usage));
  } catch { /* ignore */ }
}

export function getPlaysRemaining(category: QuestionCategory): number {
  const used = getUsage().counts[category] ?? 0;
  return Math.max(0, DAILY_PRACTICE_LIMIT - used);
}

export function recordPracticePlay(category: QuestionCategory): void {
  const usage = getUsage();
  usage.counts[category] = (usage.counts[category] ?? 0) + 1;
  saveUsage(usage);
}

export function canPlayPractice(category: QuestionCategory): boolean {
  return getPlaysRemaining(category) > 0;
}

// ── Daily challenge (once per day) ───────────────────────────────────────────

export function isDailyChallengeComplete(): boolean {
  try {
    return localStorage.getItem('wr_daily_challenge') === todayISO();
  } catch { return false; }
}

export function recordDailyChallengeComplete(): void {
  try {
    localStorage.setItem('wr_daily_challenge', todayISO());
  } catch { /* ignore */ }
}

// ── Practice limits ───────────────────────────────────────────────────────────

export function allCategoriesLocked(): boolean {
  const usage = getUsage();
  return Object.values(usage.counts).filter(c => (c ?? 0) >= DAILY_PRACTICE_LIMIT).length === 5;
}

export function timeUntilMidnight(): string {
  const now = new Date();
  const midnight = new Date();
  midnight.setHours(24, 0, 0, 0);
  const diffMs = midnight.getTime() - now.getTime();
  const h = Math.floor(diffMs / 3_600_000);
  const m = Math.floor((diffMs % 3_600_000) / 60_000);
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m`;
}

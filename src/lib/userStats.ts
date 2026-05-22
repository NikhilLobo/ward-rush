import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { initFirebase } from './firebase';
import type { UserStats, ChallengeResult, CategoryPerformance, QuestionCategory } from '../types/game';

function getDb() {
  const app = initFirebase();
  if (!app) return null;
  return getFirestore(app);
}

function todayISO(): string {
  return new Date().toISOString().slice(0, 10);
}

function calcStreak(lastDate: string | null, current: number, best: number): { current: number; best: number } {
  const today = todayISO();
  if (!lastDate) return { current: 1, best: Math.max(best, 1) };
  const diff = Math.round(
    (new Date(today).getTime() - new Date(lastDate).getTime()) / 86_400_000,
  );
  if (diff === 0) return { current, best }; // already played today
  if (diff === 1) {
    const next = current + 1;
    return { current: next, best: Math.max(best, next) };
  }
  return { current: 1, best: Math.max(best, 1) };
}

function mergeCategoryPerf(
  existing: Partial<Record<QuestionCategory, CategoryPerformance>>,
  incoming: Partial<Record<QuestionCategory, CategoryPerformance>>,
): Partial<Record<QuestionCategory, CategoryPerformance>> {
  const merged = { ...existing };
  for (const [cat, perf] of Object.entries(incoming) as [QuestionCategory, CategoryPerformance][]) {
    const prev = merged[cat] ?? { correct: 0, total: 0 };
    merged[cat] = { correct: prev.correct + perf.correct, total: prev.total + perf.total };
  }
  return merged;
}

export async function getUserStats(uid: string): Promise<UserStats | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    return snap.exists() ? (snap.data() as UserStats) : null;
  } catch {
    return null;
  }
}

export async function createUserStats(
  uid: string,
  displayName: string | null,
  photoURL: string | null,
  seed?: { totalXP: number; challengesCompleted: number; averageAccuracy: number },
): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    const existing = await getDoc(doc(db, 'users', uid));
    if (existing.exists()) return;
    const stats: UserStats = {
      uid,
      displayName,
      photoURL,
      totalXP: seed?.totalXP ?? 0,
      currentStreak: 0,
      bestStreak: 0,
      lastChallengeDate: null,
      challengesCompleted: seed?.challengesCompleted ?? 0,
      averageAccuracy: seed?.averageAccuracy ?? 0,
      categoryPerformance: {},
      unlockedAchievements: [],
    };
    await setDoc(doc(db, 'users', uid), { ...stats, createdAt: serverTimestamp() });
  } catch (e) {
    console.warn('createUserStats failed:', e);
  }
}

export async function updateStatsAfterChallenge(
  uid: string,
  result: ChallengeResult,
): Promise<UserStats | null> {
  const db = getDb();
  if (!db) return null;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    const prev: UserStats = snap.exists()
      ? (snap.data() as UserStats)
      : {
          uid,
          displayName: null,
          photoURL: null,
          totalXP: 0,
          currentStreak: 0,
          bestStreak: 0,
          lastChallengeDate: null,
          challengesCompleted: 0,
          averageAccuracy: 0,
          categoryPerformance: {},
          unlockedAchievements: [],
        };

    const streak = calcStreak(prev.lastChallengeDate, prev.currentStreak, prev.bestStreak);
    const newCompleted = prev.challengesCompleted + 1;
    const newTotalXP = prev.totalXP + result.xpEarned;
    const newAvgAcc = Math.round(
      (prev.averageAccuracy * prev.challengesCompleted + result.accuracy) / newCompleted,
    );
    const newCatPerf = mergeCategoryPerf(prev.categoryPerformance, result.categoryPerformance);

    const updated: Partial<UserStats> = {
      totalXP: newTotalXP,
      currentStreak: streak.current,
      bestStreak: streak.best,
      lastChallengeDate: todayISO(),
      challengesCompleted: newCompleted,
      averageAccuracy: newAvgAcc,
      categoryPerformance: newCatPerf,
    };

    await (snap.exists()
      ? updateDoc(doc(db, 'users', uid), updated)
      : setDoc(doc(db, 'users', uid), { ...prev, ...updated, createdAt: serverTimestamp() }));

    return { ...prev, ...updated } as UserStats;
  } catch (e) {
    console.warn('updateStatsAfterChallenge failed:', e);
    return null;
  }
}

export async function unlockAchievements(uid: string, ids: string[]): Promise<void> {
  if (ids.length === 0) return;
  const db = getDb();
  if (!db) return;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return;
    const stats = snap.data() as UserStats;
    const current = new Set(stats.unlockedAchievements ?? []);
    const newOnes = ids.filter(id => !current.has(id as never));
    if (newOnes.length === 0) return;
    const merged = [...current, ...newOnes];
    await updateDoc(doc(db, 'users', uid), { unlockedAchievements: merged });
  } catch (e) {
    console.warn('unlockAchievements failed:', e);
  }
}

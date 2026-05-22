import { initializeApp, type FirebaseApp } from 'firebase/app';
import { getAuth, type Auth } from 'firebase/auth';
import {
  getFirestore,
  collection,
  getDocs,
  doc,
  getDoc,
  setDoc,
  query,
  orderBy,
  limit,
  type Firestore,
} from 'firebase/firestore';
import type { LeaderboardEntry } from '../types/game';

const cfg = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

let _app: FirebaseApp | null = null;
let _auth: Auth | null = null;
let _db: Firestore | null = null;

export function isConfigured() {
  return !!(cfg.apiKey && cfg.apiKey !== 'undefined' && cfg.apiKey !== 'your_api_key');
}

export function initFirebase(): FirebaseApp | null {
  if (_app) return _app;
  if (!isConfigured()) return null;
  try {
    _app = initializeApp(cfg);
    _auth = getAuth(_app);
    _db = getFirestore(_app);
    return _app;
  } catch (e) {
    console.warn('Firebase init failed:', e);
    return null;
  }
}

function getDb(): Firestore | null {
  if (_db) return _db;
  const app = initFirebase();
  if (!app) return null;
  return _db;
}

// One document per user (uid = doc ID). Only called for authenticated users.
// totalMode = true → always overwrite with latest cumulative score
export async function saveScore(
  uid: string,
  xp: number,
  displayName?: string | null,
  totalMode = false,
): Promise<void> {
  const db = getDb();
  if (!db) return;
  try {
    const ref = doc(db, 'leaderboard', uid);
    if (!totalMode) {
      const existing = await getDoc(ref);
      if (existing.exists() && (existing.data().score ?? 0) >= xp) return;
    }
    await setDoc(ref, {
      score: xp,
      uid,
      displayName: displayName ?? null,
      timestamp: Date.now(),
    });
  } catch (e) {
    console.warn('saveScore failed:', e);
  }
}

export type LeaderboardPeriod = 'today' | 'week' | 'all';

export async function getLeaderboard(period: LeaderboardPeriod = 'all'): Promise<LeaderboardEntry[]> {
  const db = getDb();
  if (!db) return [];
  try {
    const q = query(collection(db, 'leaderboard'), orderBy('score', 'desc'), limit(50));
    const snap = await getDocs(q);
    let entries: LeaderboardEntry[] = snap.docs.map(d => ({
      id: d.id,
      ...(d.data() as Omit<LeaderboardEntry, 'id'>),
    }));

    if (period !== 'all') {
      const now = Date.now();
      const startMs = period === 'today'
        ? new Date().setHours(0, 0, 0, 0)
        : now - 7 * 24 * 60 * 60 * 1000;
      entries = entries.filter(e => e.timestamp >= startMs);
    }

    return entries.slice(0, 20);
  } catch {
    return [];
  }
}

export const firebaseConfigured = isConfigured;

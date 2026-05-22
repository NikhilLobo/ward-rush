import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { AuthUser } from '../lib/auth';
import { signOut } from '../lib/auth';
import { getUserStats } from '../lib/userStats';
import type { UserStats } from '../types/game';
import { CATEGORY_META } from '../lib/categoryMeta';

interface Props {
  user: AuthUser;
}

export default function ProfileScreen({ user }: Props) {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    getUserStats(user.uid).then(setStats);
  }, [user.uid]);

  async function handleSignOut() {
    setSigningOut(true);
    await signOut();
  }

  const displayName = user.displayName ?? 'Clinician';

  return (
    <motion.div
      className="flex-1 flex flex-col px-4 py-5 gap-5 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      {/* Avatar + name */}
      <div className="flex items-center gap-4 pt-1">
        {user.photoURL ? (
          <img
            src={user.photoURL}
            alt={displayName}
            className="w-14 h-14 rounded-full border-2 border-gray-700"
          />
        ) : (
          <div className="w-14 h-14 rounded-full bg-gray-700 flex items-center justify-center text-white text-2xl font-black border-2 border-gray-600">
            {displayName[0].toUpperCase()}
          </div>
        )}
        <div>
          <h2 className="text-xl font-black text-white">{displayName}</h2>
          {user.email && <p className="text-xs text-gray-500 mt-0.5">{user.email}</p>}
        </div>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 gap-3">
        <StatCard label="Total XP"          value={stats ? stats.totalXP.toLocaleString() : '—'} color="text-blue-400" />
        <StatCard label="Challenges Done"   value={stats ? String(stats.challengesCompleted) : '—'} color="text-purple-400" />
        <StatCard label="Best Streak"       value={stats ? `${stats.bestStreak} 🔥` : '—'} color="text-orange-400" />
        <StatCard label="Avg Accuracy"      value={stats ? `${stats.averageAccuracy}%` : '—'} color="text-green-400" />
      </div>

      {/* Category performance */}
      {stats && Object.keys(stats.categoryPerformance).length > 0 && (
        <div>
          <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold mb-3">Category Breakdown</p>
          <div className="space-y-2">
            {(Object.entries(stats.categoryPerformance) as [keyof typeof CATEGORY_META, { correct: number; total: number }][])
              .map(([cat, perf]) => {
                const meta = CATEGORY_META[cat];
                const pct = perf.total > 0 ? Math.round((perf.correct / perf.total) * 100) : 0;
                return (
                  <div key={cat} className="flex items-center gap-3">
                    <span className="text-sm w-5 shrink-0">{meta.icon}</span>
                    <span className="text-xs text-gray-400 w-24 shrink-0">{meta.shortLabel}</span>
                    <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full ${meta.color.replace('text-', 'bg-')}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className={`text-xs font-black w-10 text-right shrink-0 ${meta.color}`}>
                      {perf.correct}/{perf.total}
                    </span>
                  </div>
                );
              })}
          </div>
        </div>
      )}

      {/* Sign out */}
      <div className="mt-auto">
        <button
          onPointerDown={handleSignOut}
          disabled={signingOut}
          className="w-full bg-gray-800 text-gray-400 font-bold text-sm py-3.5 rounded-2xl btn-press border border-gray-700 disabled:opacity-50"
        >
          {signingOut ? 'Signing out…' : 'Sign Out'}
        </button>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, color }: { label: string; value: string; color: string }) {
  return (
    <div className="bg-gray-800/80 rounded-2xl p-3 text-center border border-gray-700">
      <p className="text-xs text-gray-600 uppercase tracking-widest mb-0.5">{label}</p>
      <p className={`text-xl font-black tabular-nums ${color}`}>{value}</p>
    </div>
  );
}

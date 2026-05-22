import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import type { AuthUser } from '../lib/auth';
import { getUserStats } from '../lib/userStats';
import type { UserStats } from '../types/game';
import { CATEGORY_META } from '../lib/categoryMeta';
import { isDailyChallengeComplete, timeUntilMidnight } from '../lib/dailyLimits';

interface Props {
  user: AuthUser;
  onStartDaily: () => void;
  onStartPractice: () => void;
  onLeaderboard: () => void;
}

export default function Dashboard({ user, onStartDaily, onStartPractice, onLeaderboard }: Props) {
  const [stats, setStats] = useState<UserStats | null>(null);

  useEffect(() => {
    getUserStats(user.uid).then(setStats);
  }, [user.uid]);

  const displayName = user.displayName ?? 'Clinician';
  const firstName = displayName.split(' ')[0];
  const dailyDone = isDailyChallengeComplete();

  return (
    <motion.div
      className="flex-1 flex flex-col px-4 py-5 gap-5 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      {/* Greeting */}
      <div>
        <h1 className="text-2xl font-black text-white">
          Hey, {firstName} 👋
        </h1>
        <p className="text-gray-500 text-sm mt-0.5">
          {dailyDone ? 'Great work today! Come back tomorrow.' : "Ready for today's challenge?"}
        </p>
      </div>

      {/* Streak + XP row */}
      <div className="grid grid-cols-3 gap-3">
        <StatCard
          label="Streak"
          value={stats ? `${stats.currentStreak}🔥` : '—'}
          sub="days"
          color="text-orange-400"
        />
        <StatCard
          label="Total XP"
          value={stats ? stats.totalXP.toLocaleString() : '—'}
          sub="points"
          color="text-blue-400"
        />
        <StatCard
          label="Accuracy"
          value={stats ? `${stats.averageAccuracy}%` : '—'}
          sub="avg"
          color="text-green-400"
        />
      </div>

      {/* Today's challenge CTA */}
      <motion.button
        onPointerDown={dailyDone ? undefined : onStartDaily}
        disabled={dailyDone}
        className={`w-full font-black text-xl py-6 rounded-2xl btn-press ${
          dailyDone
            ? 'bg-gray-800 text-gray-500 border border-gray-700 cursor-not-allowed shadow-none'
            : 'bg-green-500 text-black shadow-xl shadow-green-500/20'
        }`}
        whileTap={dailyDone ? {} : { scale: 0.97 }}
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
      >
        {dailyDone ? `✓ Done · resets in ${timeUntilMidnight()}` : "Today's Challenge →"}
      </motion.button>

      {/* Category breakdown */}
      {stats && Object.keys(stats.categoryPerformance).length > 0 && (
        <div>
          <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold mb-2">Your Skills</p>
          <div className="space-y-2">
            {(Object.entries(stats.categoryPerformance) as [keyof typeof CATEGORY_META, { correct: number; total: number }][]).map(
              ([cat, perf], i) => {
                const meta = CATEGORY_META[cat];
                const pct = perf.total > 0 ? Math.round((perf.correct / perf.total) * 100) : 0;
                return (
                  <motion.div
                    key={cat}
                    className="flex items-center gap-3"
                    initial={{ opacity: 0, x: -6 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 + i * 0.06 }}
                  >
                    <span className="text-sm w-5 shrink-0">{meta.icon}</span>
                    <span className="text-xs text-gray-400 w-24 shrink-0">{meta.shortLabel}</span>
                    <div className="flex-1 h-1.5 bg-gray-800 rounded-full overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${meta.color.replace('text-', 'bg-')}`}
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 0.6, delay: 0.3 + i * 0.06 }}
                      />
                    </div>
                    <span className={`text-xs font-black w-8 text-right shrink-0 ${meta.color}`}>{pct}%</span>
                  </motion.div>
                );
              },
            )}
          </div>
        </div>
      )}

      {/* Quick actions */}
      <div className="flex gap-3 mt-auto">
        <button
          onPointerDown={onStartPractice}
          className="flex-1 bg-gray-800 text-white font-bold text-sm py-3.5 rounded-2xl btn-press border border-gray-700"
        >
          Practice Mode
        </button>
        <button
          onPointerDown={onLeaderboard}
          className="flex-1 bg-gray-800 text-white font-bold text-sm py-3.5 rounded-2xl btn-press border border-gray-700"
        >
          Leaderboard
        </button>
      </div>
    </motion.div>
  );
}

function StatCard({ label, value, sub, color }: { label: string; value: string; sub: string; color: string }) {
  return (
    <div className="bg-gray-800/80 rounded-2xl p-3 text-center border border-gray-700">
      <p className="text-xs text-gray-600 uppercase tracking-widest mb-0.5">{label}</p>
      <p className={`text-xl font-black tabular-nums ${color}`}>{value}</p>
      <p className="text-xs text-gray-700">{sub}</p>
    </div>
  );
}

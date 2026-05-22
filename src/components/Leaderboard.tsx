import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getLeaderboard, firebaseConfigured } from '../lib/firebase';
import type { LeaderboardEntry } from '../types/game';
import type { LeaderboardPeriod } from '../lib/firebase';

interface Props {
  onBack: () => void;
}

const TABS: { id: LeaderboardPeriod; label: string }[] = [
  { id: 'today', label: 'Today'     },
  { id: 'week',  label: 'This Week' },
  { id: 'all',   label: 'All Time'  },
];

export default function Leaderboard({ onBack }: Props) {
  const [period, setPeriod] = useState<LeaderboardPeriod>('all');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    getLeaderboard(period)
      .then(setEntries)
      .finally(() => setLoading(false));
  }, [period]);

  const configured = firebaseConfigured();

  return (
    <motion.div
      className="flex-1 flex flex-col px-4 py-6 gap-4 overflow-auto"
      initial={{ x: 60, opacity: 0 }}
      animate={{ x: 0, opacity: 1 }}
      exit={{ x: 60, opacity: 0 }}
      transition={{ duration: 0.25 }}
    >
      <div className="flex items-center gap-3">
        <button
          onPointerDown={onBack}
          className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white btn-press border border-gray-700"
        >
          ←
        </button>
          <div>
          <h2 className="text-xl font-black text-white">Leaderboard</h2>
          <p className="text-xs text-gray-600 mt-0.5">Score = XP × category breadth</p>
        </div>
      </div>

      {/* Period tabs */}
      {configured && (
        <div className="flex gap-2 bg-gray-800/60 rounded-xl p-1">
          {TABS.map(tab => (
            <button
              key={tab.id}
              onPointerDown={() => setPeriod(tab.id)}
              className={`flex-1 text-xs font-bold py-2 rounded-lg transition-colors ${
                period === tab.id
                  ? 'bg-gray-700 text-white'
                  : 'text-gray-500'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      )}

      {!configured ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <p className="text-4xl">🔌</p>
          <p className="text-gray-400 font-bold">Firebase not configured</p>
          <p className="text-gray-600 text-sm max-w-xs">
            Add your Firebase credentials to a <span className="text-gray-400 font-mono">.env</span> file to enable cloud leaderboard.
          </p>
        </div>
      ) : loading ? (
        <div className="flex-1 flex items-center justify-center">
          <div className="w-8 h-8 border-2 border-green-400 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : entries.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center">
          <p className="text-4xl">🏆</p>
          <p className="text-gray-400 font-bold">No scores yet</p>
          <p className="text-gray-600 text-sm">Be the first to play!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.map((entry, i) => (
            <motion.div
              key={entry.id ?? i}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.04 }}
              className={`flex items-center gap-4 rounded-2xl p-4 border ${
                i === 0
                  ? 'bg-yellow-500/10 border-yellow-700'
                  : i === 1
                  ? 'bg-gray-600/10 border-gray-600'
                  : i === 2
                  ? 'bg-orange-700/10 border-orange-800'
                  : 'bg-gray-800 border-gray-700'
              }`}
            >
              <span className="text-xl w-8 text-center font-black">
                {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
              </span>
              <div className="flex-1 min-w-0">
                {entry.displayName && (
                  <p className="text-xs text-gray-500 truncate">{entry.displayName}</p>
                )}
                <p className="text-white font-bold text-base">{entry.score.toLocaleString()} <span className="text-xs text-gray-500 font-normal">pts</span></p>
              </div>
              <p className="text-xs text-gray-600 shrink-0">{formatDate(entry.timestamp)}</p>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
}

function formatDate(ts: number): string {
  const d = new Date(ts);
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

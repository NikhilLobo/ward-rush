import { useState } from 'react';
import { motion } from 'framer-motion';
import type { QuestionCategory, QuestionDifficulty } from '../types/game';
import { CATEGORY_META } from '../lib/categoryMeta';
import { getPlaysRemaining, DAILY_PRACTICE_LIMIT, allCategoriesLocked, timeUntilMidnight } from '../lib/dailyLimits';
import { PRACTICE_XP_MULTIPLIER } from '../lib/xpCalculator';

interface Props {
  onStart: (category: QuestionCategory, difficulty: QuestionDifficulty | null) => void;
  onBack: () => void;
}

const CATEGORIES: QuestionCategory[] = [
  'clinical-decisions',
  'patient-safety-risk',
  'leadership-escalation',
  'infection-prevention-control',
  'clinical-data-calculations',
];

const DIFFICULTIES: { id: QuestionDifficulty | null; label: string; sub: string }[] = [
  { id: null,           label: 'Mixed',        sub: 'All levels'   },
  { id: 'foundation',   label: 'Foundation',   sub: '25 XP each'  },
  { id: 'practitioner', label: 'Practitioner', sub: '50 XP each'  },
  { id: 'advanced',     label: 'Advanced',     sub: '100 XP each' },
  { id: 'specialist',   label: 'Specialist',   sub: '200 XP each' },
];

export default function PracticeScreen({ onStart, onBack }: Props) {
  const [selectedCat, setSelectedCat] = useState<QuestionCategory | null>(null);
  const [selectedDiff, setSelectedDiff] = useState<QuestionDifficulty | null>(null);

  const remaining = selectedCat ? getPlaysRemaining(selectedCat) : null;
  const canStart = !!selectedCat && (remaining ?? 0) > 0;
  const allLocked = allCategoriesLocked();
  const resetIn = timeUntilMidnight();

  return (
    <motion.div
      className="flex-1 flex flex-col px-4 py-5 gap-5 overflow-auto"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.22 }}
    >
      {/* Header */}
      <div className="flex items-center gap-3 shrink-0">
        <button
          onPointerDown={onBack}
          className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center text-gray-400 hover:text-white btn-press border border-gray-700"
        >
          ←
        </button>
        <div>
          <h2 className="text-xl font-black text-white">Practice Mode</h2>
          <p className="text-xs text-gray-500">{DAILY_PRACTICE_LIMIT} sessions per category · {PRACTICE_XP_MULTIPLIER * 100}% XP vs daily challenge</p>
        </div>
      </div>

      {/* All categories used up for today */}
      {allLocked && (
        <motion.div
          className="flex-1 flex flex-col items-center justify-center gap-4 text-center px-4"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="text-6xl">🌙</div>
          <div>
            <h3 className="text-xl font-black text-white">All done for today!</h3>
            <p className="text-gray-400 text-sm mt-2 leading-relaxed">
              You've completed all your practice sessions for today.{' '}
              Come back in <span className="text-green-400 font-black">{resetIn}</span> when your sessions reset at midnight.
            </p>
          </div>
          <div className="bg-gray-800/60 rounded-2xl px-5 py-4 border border-gray-700 w-full max-w-xs space-y-2 mt-2">
            <p className="text-xs text-gray-500 uppercase tracking-widest font-semibold">While you wait</p>
            {[
              'Try the daily challenge',
              'Review your previous answers',
              'Check the leaderboard',
            ].map(tip => (
              <div key={tip} className="flex items-center gap-2.5">
                <span className="text-green-400 text-xs">→</span>
                <span className="text-gray-300 text-sm">{tip}</span>
              </div>
            ))}
          </div>
          <button
            onPointerDown={onBack}
            className="mt-2 text-gray-600 text-sm font-medium"
          >
            ← Back
          </button>
        </motion.div>
      )}

      {/* Category + difficulty — hidden when all locked */}
      {!allLocked && <div>
        <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold mb-3">Category</p>
        <div className="space-y-2">
          {CATEGORIES.map((cat, i) => {
            const meta = CATEGORY_META[cat];
            const playsLeft = getPlaysRemaining(cat);
            const locked = playsLeft === 0;
            const selected = selectedCat === cat;

            return (
              <motion.button
                key={cat}
                onPointerDown={() => {
                  if (locked) return;
                  setSelectedCat(selected ? null : cat);
                }}
                disabled={locked}
                className={`w-full text-left rounded-2xl border px-4 py-3 flex items-center gap-3 transition-colors ${
                  locked
                    ? 'bg-gray-800/20 border-gray-800/50 opacity-50 cursor-not-allowed'
                    : selected
                    ? `${meta.bg} ${meta.border} btn-press`
                    : 'bg-gray-800/50 border-gray-700/50 btn-press'
                }`}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <span className="text-xl shrink-0">{locked ? '🔒' : meta.icon}</span>
                <div className="flex-1">
                  <p className={`text-sm font-bold ${selected && !locked ? meta.color : 'text-gray-300'}`}>
                    {meta.label}
                  </p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {locked ? `Resets in ${resetIn}` : `${playsLeft}/${DAILY_PRACTICE_LIMIT} remaining today`}
                  </p>
                </div>
                {selected && !locked && (
                  <span className={`text-sm shrink-0 ${meta.color}`}>✓</span>
                )}
              </motion.button>
            );
          })}
        </div>
      </div>}

      {/* Difficulty picker */}
      {!allLocked && selectedCat && (
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold mb-3">Difficulty</p>
          <div className="grid grid-cols-2 gap-2">
            {DIFFICULTIES.map(diff => {
              const selected = selectedDiff === diff.id;
              return (
                <button
                  key={String(diff.id)}
                  onPointerDown={() => setSelectedDiff(diff.id)}
                  className={`rounded-xl border px-3 py-2.5 text-left btn-press transition-colors ${
                    selected
                      ? 'bg-green-500/10 border-green-500/50'
                      : 'bg-gray-800/50 border-gray-700/50'
                  }`}
                >
                  <p className={`text-sm font-bold ${selected ? 'text-green-400' : 'text-gray-300'}`}>{diff.label}</p>
                  <p className="text-xs text-gray-600">{diff.sub}</p>
                </button>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* Start button */}
      {!allLocked && (
        <div className="mt-auto">
          <motion.button
            onPointerDown={() => {
              if (!canStart || !selectedCat) return;
              onStart(selectedCat, selectedDiff);
            }}
            disabled={!canStart}
            className="w-full bg-green-500 text-black font-black text-xl py-5 rounded-2xl btn-press shadow-lg shadow-green-500/20 disabled:opacity-30 disabled:shadow-none"
            whileTap={canStart ? { scale: 0.96 } : {}}
          >
            {!selectedCat
              ? 'Select a Category'
              : remaining === 0
              ? 'Locked — resets in ' + resetIn
              : 'Start Practice →'}
          </motion.button>
        </div>
      )}
    </motion.div>
  );
}

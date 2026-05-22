import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import type { ChallengeResult, QuestionCategory } from '../types/game';
import { CATEGORY_META } from '../lib/categoryMeta';
import { getPlaysRemaining, timeUntilMidnight, isDailyChallengeComplete } from '../lib/dailyLimits';

function CountUp({ target, duration = 700 }: { target: number; duration?: number }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    setVal(0);
    if (target === 0) return;
    let step = 0;
    const steps = 24;
    const id = setInterval(() => {
      step++;
      setVal(step >= steps ? target : Math.floor((target / steps) * step));
      if (step >= steps) clearInterval(id);
    }, duration / steps);
    return () => clearInterval(id);
  }, [target, duration]);
  return <>{val.toLocaleString()}</>;
}

function formatTime(ms: number): string {
  const s = Math.floor(ms / 1000);
  if (s < 60) return `${s}s`;
  return `${Math.floor(s / 60)}m ${s % 60}s`;
}

interface Props {
  result: ChallengeResult;
  sessionXP: number;
  bestXP: number;
  isAnonymous: boolean;
  isPractice: boolean;
  practiceCategory: QuestionCategory | null;
  onPlayAgain: () => void;
  onReview: () => void;
  onLeaderboard: () => void;
  onGoHome: () => void;
  onSaveProgress: () => void;
  onPractice: (category: QuestionCategory) => void;
}

export default function ResultView({
  result, sessionXP, bestXP, isAnonymous, isPractice, practiceCategory,
  onPlayAgain, onReview, onLeaderboard, onGoHome, onSaveProgress, onPractice,
}: Props) {
  const { correctAnswers, totalQuestions, accuracy, totalTimeMs, xpEarned, categoryPerformance, weakestCategory } = result;
  const perfect = correctAnswers === totalQuestions;

  return (
    <motion.div
      className="flex-1 flex flex-col px-4 py-3 gap-3 overflow-auto"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.25 }}
    >
      {/* ── XP hero ── */}
      <div className="text-center">
        <motion.div
          className="text-5xl font-black tabular-nums text-white leading-none"
          initial={{ scale: 0.7, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 200, damping: 16, delay: 0.05 }}
          style={{ textShadow: perfect ? '0 0 28px #4ade8055' : undefined }}
        >
          <CountUp target={xpEarned} />
        </motion.div>
        <p className="text-gray-600 text-xs mt-0.5 uppercase tracking-widest font-semibold">XP earned</p>

        <motion.div
          className="flex items-center justify-center gap-3 mt-2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
        >
          <span className={`text-sm font-bold ${
            perfect ? 'text-green-400' : correctAnswers > 0 ? 'text-yellow-400' : 'text-red-400'
          }`}>
            {correctAnswers}/{totalQuestions} correct
          </span>
          <span className="text-gray-600 text-sm">{accuracy}%</span>
          <span className="text-gray-600 text-sm">⏱ {formatTime(totalTimeMs)}</span>
        </motion.div>

        <motion.p
          className={`text-xs font-semibold mt-1 ${perfect ? 'text-green-400' : 'text-gray-500'}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
        >
          {perfect
            ? 'Perfect score — excellent clinical judgement'
            : correctAnswers === 0
            ? "Review the explanations — you'll nail it next time"
            : 'Review your weak areas and go again'}
        </motion.p>
      </div>

      {/* ── Stats row ── */}
      <motion.div
        className="grid grid-cols-2 gap-2"
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.25 }}
      >
        <div className="bg-gray-800/80 rounded-xl p-2.5 text-center border border-gray-700">
          <p className="text-xs text-gray-600 uppercase tracking-widest mb-0.5">Session XP</p>
          <p className="text-lg font-black text-blue-400 tabular-nums">{sessionXP.toLocaleString()}</p>
        </div>
        <div className="bg-gray-800/80 rounded-xl p-2.5 text-center border border-gray-700">
          <p className="text-xs text-gray-600 uppercase tracking-widest mb-0.5">Best</p>
          <p className="text-lg font-black text-purple-400 tabular-nums">
            {bestXP > 0 ? bestXP.toLocaleString() : '—'}
          </p>
        </div>
      </motion.div>

      {/* ── Category performance ── */}
      <motion.div
        className="space-y-1.5"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.35 }}
      >
        <p className="text-xs text-gray-600 uppercase tracking-widest font-semibold px-0.5">
          Category performance
        </p>

        {(Object.entries(categoryPerformance) as [QuestionCategory, { correct: number; total: number }][]).map(([cat, perf], i) => {
          const meta = CATEGORY_META[cat];
          const allCorrect = perf.correct === perf.total;
          const none = perf.correct === 0;
          return (
            <motion.div
              key={cat}
              className={`flex items-center gap-2.5 rounded-xl px-3 py-1.5 border ${
                allCorrect
                  ? 'bg-green-950/30 border-green-800/40'
                  : none
                  ? 'bg-red-950/20 border-red-900/30'
                  : 'bg-gray-800/50 border-gray-700/50'
              }`}
              initial={{ opacity: 0, x: -6 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.4 + i * 0.06 }}
            >
              <span className="text-sm shrink-0">{meta.icon}</span>
              <span className="text-xs text-gray-300 flex-1 font-semibold">{meta.label}</span>
              <span className={`text-xs font-black ${allCorrect ? 'text-green-400' : none ? 'text-red-400' : 'text-yellow-400'}`}>
                {allCorrect ? '✓' : none ? '✗' : `${perf.correct}/${perf.total}`}
              </span>
            </motion.div>
          );
        })}
      </motion.div>

      {/* ── Recommended practice ── */}
      {weakestCategory && !perfect && (() => {
        const playsLeft = getPlaysRemaining(weakestCategory);
        const locked = playsLeft === 0;
        const meta = CATEGORY_META[weakestCategory];
        return (
          <motion.button
            onPointerDown={() => { if (!locked) onPractice(weakestCategory); }}
            disabled={locked}
            className={`w-full text-left rounded-xl px-3 py-2 border transition-colors ${
              locked
                ? 'bg-gray-800/20 border-gray-800/50 opacity-60 cursor-not-allowed'
                : 'bg-gray-800/40 border-gray-700/50 btn-press hover:border-gray-600'
            }`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            whileTap={locked ? {} : { scale: 0.98 }}
          >
            <p className="text-xs text-gray-500 uppercase tracking-widest mb-1">Recommended practice</p>
            <div className="flex items-center gap-2">
              <span className="text-sm">{locked ? '🔒' : meta.icon}</span>
              <span className={`text-xs font-black ${locked ? 'text-gray-500' : meta.color}`}>
                {meta.label}
              </span>
              <span className="text-xs text-gray-600 ml-auto">
                {locked ? `Locked · resets in ${timeUntilMidnight()}` : `${playsLeft} left today →`}
              </span>
            </div>
          </motion.button>
        );
      })()}

      {/* ── Save progress CTA for anonymous users ── */}
      {isAnonymous && xpEarned > 0 && (
        <motion.button
          onPointerDown={onSaveProgress}
          className="w-full bg-white text-gray-900 font-bold text-sm py-3 rounded-xl btn-press flex items-center justify-center gap-2.5 shadow-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.65 }}
        >
          <GoogleLogo />
          Save Progress · Sign in with Google
        </motion.button>
      )}

      {/* ── Actions ── */}
      <motion.div
        className="flex flex-col gap-2 pb-1 mt-auto"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.5 }}
      >
        {(() => {
          const practiceLeft = practiceCategory ? getPlaysRemaining(practiceCategory) : 0;
          const canRepeat = isPractice && practiceLeft > 0;
          const dailyDone = !isPractice && isDailyChallengeComplete();

          if (dailyDone) {
            return (
              <motion.button
                onPointerDown={onGoHome}
                className="w-full rounded-2xl btn-press overflow-hidden"
                whileTap={{ scale: 0.97 }}
              >
                <div className="bg-indigo-950 border border-indigo-700/50 rounded-2xl px-4 py-3.5 flex items-center gap-3">
                  <span className="text-2xl">🌙</span>
                  <div className="text-left flex-1">
                    <p className="text-indigo-200 font-black text-base leading-tight">All done for today</p>
                    <p className="text-indigo-400/70 text-xs font-medium mt-0.5">
                      Resets in {timeUntilMidnight()} · tap to go home
                    </p>
                  </div>
                  <span className="text-indigo-500 text-lg">→</span>
                </div>
              </motion.button>
            );
          }

          let label: string;
          let action: () => void;
          if (isPractice) {
            label = canRepeat ? `Practice Again · ${practiceLeft} left →` : 'Back to Home →';
            action = canRepeat ? onPlayAgain : onGoHome;
          } else {
            label = 'Next Challenge →';
            action = onPlayAgain;
          }

          return (
            <motion.button
              onPointerDown={action}
              className="w-full bg-green-500 text-black font-black text-xl py-4 rounded-2xl btn-press shadow-lg shadow-green-500/20"
              whileTap={{ scale: 0.96 }}
            >
              {label}
            </motion.button>
          );
        })()}

        <div className="flex gap-2">
          <button
            onPointerDown={onReview}
            className="flex-1 bg-gray-800 text-white font-bold text-sm py-3 rounded-2xl btn-press border border-gray-700"
          >
            Review Answers
          </button>
          <button
            onPointerDown={onGoHome}
            className="flex-1 bg-gray-800 text-white font-bold text-sm py-3 rounded-2xl btn-press border border-gray-700"
          >
            Home
          </button>
        </div>
        <button
          onPointerDown={onLeaderboard}
          className="text-gray-600 text-sm text-center font-medium py-1"
        >
          Leaderboard →
        </button>
      </motion.div>
    </motion.div>
  );
}

function GoogleLogo() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

import { useState } from 'react';
import { motion } from 'framer-motion';
import { signInWithGoogle } from '../lib/auth';
import { isDailyChallengeComplete, timeUntilMidnight } from '../lib/dailyLimits';

interface Props {
  bestXP: number;
  onStart: () => void;
  onLeaderboard: () => void;
  onPractice: () => void;
}

const PILLARS = [
  { icon: '🧠', label: 'Clinical Decisions'   },
  { icon: '⚠️', label: 'Patient Safety'       },
  { icon: '👥', label: 'Leadership'            },
  { icon: '🦠', label: 'Infection Control'     },
  { icon: '📊', label: 'Clinical Data'         },
];

export default function WelcomeScreen({ bestXP, onStart, onLeaderboard, onPractice }: Props) {
  const [signingIn, setSigningIn] = useState(false);
  const dailyDone = isDailyChallengeComplete();

  async function handleGoogleSignIn() {
    setSigningIn(true);
    await signInWithGoogle();
    // App.tsx's subscribeToAuth will detect the user change and switch to Dashboard
    setSigningIn(false);
  }

  return (
    <motion.div
      className="flex-1 flex flex-col items-center justify-center gap-7 px-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Brand */}
      <div className="text-center">
        <motion.h1
          className="text-6xl font-black tracking-tight text-white leading-none mb-2"
          animate={{ textShadow: ['0 0 24px #4ade8000', '0 0 24px #4ade8055', '0 0 24px #4ade8000'] }}
          transition={{ duration: 3, repeat: Infinity }}
        >
          Ward<span className="text-green-400"> Rush</span>
        </motion.h1>
        <p className="text-gray-400 text-sm font-semibold">
          Test your clinical judgement in 60 seconds
        </p>
      </div>

      {/* Category pills */}
      <div className="flex flex-wrap justify-center gap-2 max-w-xs">
        {PILLARS.map(({ icon, label }, i) => (
          <motion.span
            key={label}
            className="text-xs font-semibold px-3 py-1.5 rounded-full bg-gray-800 border border-gray-700 text-gray-300"
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 + i * 0.07 }}
          >
            {icon} {label}
          </motion.span>
        ))}
      </div>

      {/* Value props */}
      <motion.div
        className="w-full max-w-xs bg-gray-800/60 rounded-2xl px-5 py-4 border border-gray-700 space-y-2"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
      >
        {[
          ['5',  'scenario-based questions'],
          ['60s','target completion time'],
          ['✓',  'no signup required'],
        ].map(([val, desc]) => (
          <div key={val} className="flex items-center gap-3">
            <span className="text-green-400 font-black text-sm w-8 text-right shrink-0">{val}</span>
            <span className="text-gray-400 text-sm">{desc}</span>
          </div>
        ))}

        {bestXP > 0 && (
          <div className="pt-2 mt-2 border-t border-gray-700 flex items-center gap-3">
            <span className="text-blue-400 font-black text-sm w-8 text-right shrink-0">⭐</span>
            <span className="text-gray-400 text-sm">Best: <span className="text-blue-400 font-black">{bestXP.toLocaleString()} XP</span></span>
          </div>
        )}
      </motion.div>

      {/* CTAs */}
      <motion.div
        className="w-full max-w-xs flex flex-col gap-3"
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.45 }}
      >
        {dailyDone ? (
          <div className="w-full bg-indigo-950 border border-indigo-700/50 rounded-2xl px-5 py-4 flex items-center gap-3">
            <span className="text-3xl">🌙</span>
            <div className="text-left flex-1">
              <p className="text-indigo-200 font-black text-lg leading-tight">All done for today</p>
              <p className="text-indigo-400/70 text-xs font-medium mt-0.5">
                Resets in {timeUntilMidnight()} — come back tomorrow
              </p>
            </div>
          </div>
        ) : (
          <motion.button
            onPointerDown={onStart}
            className="w-full bg-green-500 text-black font-black text-2xl py-6 rounded-2xl shadow-xl shadow-green-500/25 btn-press"
            whileTap={{ scale: 0.96 }}
          >
            Start Assessment
          </motion.button>
        )}

        <button
          onPointerDown={onPractice}
          className="w-full bg-gray-800 text-white font-bold text-base py-3.5 rounded-2xl btn-press border border-gray-700"
        >
          Practice Mode →
        </button>

        <div className="flex items-center justify-between px-1">
          <button
            onPointerDown={onLeaderboard}
            className="text-gray-600 hover:text-gray-400 text-sm font-medium transition-colors"
          >
            Leaderboard →
          </button>

          <button
            onPointerDown={handleGoogleSignIn}
            disabled={signingIn}
            className="flex items-center gap-1.5 text-gray-600 hover:text-gray-400 text-sm font-medium transition-colors disabled:opacity-50"
          >
            {signingIn ? (
              <span className="w-3.5 h-3.5 border-2 border-gray-600 border-t-transparent rounded-full animate-spin" />
            ) : (
              <GoogleLogo size={14} />
            )}
            Sign in
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

import { useReducer, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { selectDailyChallenge, selectPracticeChallenge } from '../lib/questionSelector';
import { computeResult } from '../lib/xpCalculator';
import { saveScore } from '../lib/firebase';
import { updateStatsAfterChallenge, unlockAchievements } from '../lib/userStats';
import { checkNewAchievements } from '../lib/achievements';
import { soundManager } from '../lib/soundManager';
import { recordPracticePlay, recordDailyChallengeComplete } from '../lib/dailyLimits';
import type {
  GamePhase, WardRushQuestion, ChallengeAnswer, ChallengeResult,
  QuestionCategory, QuestionDifficulty,
} from '../types/game';
import type { AuthUser } from '../lib/auth';
import ChallengeView from './ChallengeView';
import ResultView from './ResultView';
import ReviewListView from './ReviewListView';
import ReviewDetailView from './ReviewDetailView';
import SaveProgressScreen from './SaveProgressScreen';

// ─── State ───────────────────────────────────────────────────────────────────

interface GameState {
  phase: GamePhase;
  questions: WardRushQuestion[];
  currentQuestionIndex: number;
  answers: ChallengeAnswer[];
  challengeStartMs: number;
  elapsedMs: number;
  result: ChallengeResult | null;
  reviewDetailIndex: number;
  bestXP: number;
  sessionXP: number;
  practiceCategory: QuestionCategory | null;
  practiceDifficulty: QuestionDifficulty | null;
}

type Action =
  | { type: 'START'; category?: QuestionCategory; difficulty?: QuestionDifficulty | null }
  | { type: 'ANSWER'; optionIndex: number }
  | { type: 'TICK'; elapsedMs: number }
  | { type: 'TIMEOUT' }
  | { type: 'GO_REVIEW' }
  | { type: 'GO_REVIEW_DETAIL'; index: number }
  | { type: 'BACK_TO_REVIEW' }
  | { type: 'GO_REVIEW_BACK' }
  | { type: 'PLAY_AGAIN' }
  | { type: 'GO_HOME' };

function buildResult(
  questions: WardRushQuestion[],
  answers: ChallengeAnswer[],
  elapsedMs: number,
  isPractice: boolean,
): ChallengeResult {
  return computeResult(questions, answers, elapsedMs, isPractice);
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {

    case 'START': {
      const questions = action.category
        ? selectPracticeChallenge(action.category, 5, action.difficulty ?? null)
        : selectDailyChallenge();
      return {
        ...state,
        phase: 'challenge',
        questions,
        currentQuestionIndex: 0,
        answers: [],
        challengeStartMs: Date.now(),
        elapsedMs: 0,
        result: null,
      };
    }

    case 'ANSWER': {
      if (state.phase !== 'challenge') return state;
      const q = state.questions[state.currentQuestionIndex];
      const isCorrect = action.optionIndex === q.correctOptionIndex;
      const newAnswer: ChallengeAnswer = {
        questionId: q.id,
        selectedOptionIndex: action.optionIndex,
        isCorrect,
      };
      const newAnswers = [...state.answers, newAnswer];
      const elapsed = Date.now() - state.challengeStartMs;

      if (state.currentQuestionIndex === state.questions.length - 1) {
        const result = buildResult(state.questions, newAnswers, elapsed, !!state.practiceCategory);
        return {
          ...state,
          answers: newAnswers,
          elapsedMs: elapsed,
          phase: 'result',
          result,
          bestXP: Math.max(state.bestXP, result.xpEarned),
          sessionXP: state.sessionXP + result.xpEarned,
        };
      }

      return {
        ...state,
        answers: newAnswers,
        currentQuestionIndex: state.currentQuestionIndex + 1,
      };
    }

    case 'TICK':
      return state.phase === 'challenge'
        ? { ...state, elapsedMs: action.elapsedMs }
        : state;

    case 'TIMEOUT': {
      if (state.phase !== 'challenge') return state;
      const remaining: ChallengeAnswer[] = [];
      for (let i = state.answers.length; i < state.questions.length; i++) {
        remaining.push({ questionId: state.questions[i].id, selectedOptionIndex: null, isCorrect: false });
      }
      const allAnswers = [...state.answers, ...remaining];
      const result = buildResult(state.questions, allAnswers, state.elapsedMs, !!state.practiceCategory);
      return {
        ...state,
        answers: allAnswers,
        phase: 'result',
        result,
        bestXP: Math.max(state.bestXP, result.xpEarned),
        sessionXP: state.sessionXP + result.xpEarned,
      };
    }

    case 'GO_REVIEW':
      return { ...state, phase: 'review' };

    case 'GO_REVIEW_DETAIL':
      return { ...state, phase: 'reviewDetail', reviewDetailIndex: action.index };

    case 'BACK_TO_REVIEW':
      return { ...state, phase: 'review' };

    case 'GO_REVIEW_BACK':
      return { ...state, phase: 'result' };

    case 'PLAY_AGAIN': {
      const questions = state.practiceCategory
        ? selectPracticeChallenge(state.practiceCategory, 5, state.practiceDifficulty)
        : selectDailyChallenge();
      return {
        ...state,
        phase: 'challenge',
        questions,
        currentQuestionIndex: 0,
        answers: [],
        challengeStartMs: Date.now(),
        elapsedMs: 0,
        result: null,
      };
    }

    case 'GO_HOME':
      return { ...state, phase: 'idle' };

    default:
      return state;
  }
}

function init(category?: QuestionCategory, difficulty?: QuestionDifficulty | null): GameState {
  let bestXP = 0;
  try { bestXP = parseInt(localStorage.getItem('wr_best') ?? '0', 10) || 0; } catch { /* ignore */ }
  const questions = category
    ? selectPracticeChallenge(category, 5, difficulty ?? null)
    : selectDailyChallenge();
  return {
    phase: 'challenge',
    questions,
    currentQuestionIndex: 0,
    answers: [],
    challengeStartMs: Date.now(),
    elapsedMs: 0,
    result: null,
    reviewDetailIndex: 0,
    bestXP,
    sessionXP: 0,
    practiceCategory: category ?? null,
    practiceDifficulty: difficulty ?? null,
  };
}

// ─── Component ───────────────────────────────────────────────────────────────

interface Props {
  user: AuthUser | null;
  category?: QuestionCategory;
  difficulty?: QuestionDifficulty | null;
  onGoHome: () => void;
  onShowLeaderboard: () => void;
  onPractice: (category: QuestionCategory) => void;
}

export default function GameContainer({ user, category, difficulty, onGoHome, onShowLeaderboard, onPractice }: Props) {
  const [state, dispatch] = useReducer(reducer, undefined, () => init(category, difficulty));
  const [showSavePrompt, setShowSavePrompt] = useState(false);
  const dispatchRef = useRef(dispatch);
  dispatchRef.current = dispatch;
  const stateRef = useRef(state);
  stateRef.current = state;
  const statsSavedRef = useRef(false);

  // Record practice play once on mount — ref guard prevents StrictMode double-fire
  const practiceRecorded = useRef(false);
  useEffect(() => {
    if (category && !practiceRecorded.current) {
      practiceRecorded.current = true;
      recordPracticePlay(category);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Challenge timer
  useEffect(() => {
    if (state.phase !== 'challenge') return;
    const startMs = state.challengeStartMs;
    const id = setInterval(() => {
      const elapsed = Date.now() - startMs;
      if (elapsed >= 120_000) {
        clearInterval(id);
        dispatchRef.current({ type: 'TIMEOUT' });
      } else {
        dispatchRef.current({ type: 'TICK', elapsedMs: elapsed });
      }
    }, 500);
    return () => clearInterval(id);
  }, [state.phase, state.challengeStartMs]);

  // Reset statsSaved flag when a new challenge begins
  useEffect(() => {
    if (state.phase === 'challenge') statsSavedRef.current = false;
  }, [state.phase]);

  // Save score + update stats when result arrives
  useEffect(() => {
    if (state.phase !== 'result' || !state.result) return;
    const result = state.result;

    if (result.correctAnswers === result.totalQuestions) {
      soundManager.playCorrect();
    }

    if (!state.practiceCategory) {
      recordDailyChallengeComplete();
    }

    if (result.xpEarned > 0) {
      try { localStorage.setItem('wr_best', String(state.bestXP)); } catch { /* ignore */ }
    }

    if (user && !user.isAnonymous) {
      statsSavedRef.current = true;
      updateStatsAfterChallenge(user.uid, result).then(updatedStats => {
        if (updatedStats) {
          const lbScore = calcLeaderboardScore(updatedStats.totalXP, updatedStats.categoryPerformance);
          saveScore(user.uid, lbScore, user.displayName, true);
          const newAchievements = checkNewAchievements(result, updatedStats);
          if (newAchievements.length > 0) {
            unlockAchievements(user.uid, newAchievements);
          }
        }
      });
    } else {
      // Not signed in — accumulate XP locally for carry-over if they sign in later
      try {
        const prevXP = parseInt(localStorage.getItem('wr_anon_xp') ?? '0', 10) || 0;
        const prevGames = parseInt(localStorage.getItem('wr_anon_games') ?? '0', 10) || 0;
        const prevAccTotal = parseFloat(localStorage.getItem('wr_anon_acc_total') ?? '0') || 0;
        localStorage.setItem('wr_anon_xp', String(prevXP + result.xpEarned));
        localStorage.setItem('wr_anon_games', String(prevGames + 1));
        localStorage.setItem('wr_anon_acc_total', String(prevAccTotal + result.accuracy));
      } catch { /* ignore */ }
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

  // If user signs in while on the result screen, save their stats immediately
  useEffect(() => {
    if (!user || user.isAnonymous) return;
    if (stateRef.current.phase !== 'result' || !stateRef.current.result) return;
    if (statsSavedRef.current) return;
    statsSavedRef.current = true;
    const result = stateRef.current.result;
    updateStatsAfterChallenge(user.uid, result).then(updatedStats => {
      if (updatedStats) {
        const lbScore = calcLeaderboardScore(updatedStats.totalXP, updatedStats.categoryPerformance);
        saveScore(user.uid, lbScore, user.displayName, true);
        const newAchievements = checkNewAchievements(result, updatedStats);
        if (newAchievements.length > 0) {
          unlockAchievements(user.uid, newAchievements);
        }
      }
    });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, user?.isAnonymous]);

  if (state.phase === 'challenge') {
    return (
      <motion.div
        className="flex-1 flex flex-col overflow-hidden"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        <ChallengeView
          questions={state.questions}
          currentIndex={state.currentQuestionIndex}
          elapsedMs={state.elapsedMs}
          onAnswer={(i) => dispatch({ type: 'ANSWER', optionIndex: i })}
        />
      </motion.div>
    );
  }

  if (state.phase === 'result' && state.result) {
    return (
      <>
        <ResultView
          result={state.result}
          sessionXP={state.sessionXP}
          bestXP={state.bestXP}
          isAnonymous={!user || user.isAnonymous}
          isPractice={!!state.practiceCategory}
          practiceCategory={state.practiceCategory}
          onPlayAgain={() => {
            if (state.practiceCategory) recordPracticePlay(state.practiceCategory);
            dispatch({ type: 'PLAY_AGAIN' });
          }}
          onReview={() => dispatch({ type: 'GO_REVIEW' })}
          onLeaderboard={onShowLeaderboard}
          onGoHome={onGoHome}
          onSaveProgress={() => setShowSavePrompt(true)}
          onPractice={onPractice}
        />
        {showSavePrompt && (
          <SaveProgressScreen
            xpEarned={state.result.xpEarned}
            onSuccess={() => setShowSavePrompt(false)}
            onSkip={() => setShowSavePrompt(false)}
          />
        )}
      </>
    );
  }

  if (state.phase === 'review' && state.result) {
    return (
      <ReviewListView
        result={state.result}
        onSelectQuestion={(i) => dispatch({ type: 'GO_REVIEW_DETAIL', index: i })}
        onBack={() => dispatch({ type: 'GO_REVIEW_BACK' })}
      />
    );
  }

  if (state.phase === 'reviewDetail' && state.result) {
    return (
      <ReviewDetailView
        result={state.result}
        questionIndex={state.reviewDetailIndex}
        onBack={() => dispatch({ type: 'BACK_TO_REVIEW' })}
      />
    );
  }

  return null;
}

// Leaderboard score = totalXP × (categories with ≥3 questions answered ÷ 5)
// Prevents single-category grinding from dominating the leaderboard.
function calcLeaderboardScore(
  totalXP: number,
  catPerf: Partial<Record<QuestionCategory, { correct: number; total: number }>>,
): number {
  const covered = Object.values(catPerf).filter(p => (p?.total ?? 0) >= 3).length;
  const multiplier = covered / 5;
  return Math.round(totalXP * multiplier);
}

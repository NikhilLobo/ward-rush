import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import type { WardRushQuestion } from '../types/game';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

function formatElapsed(ms: number): string {
  const s = Math.floor(ms / 1000);
  const m = Math.floor(s / 60);
  return `${String(m).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
}

interface QuestionCardProps {
  question: WardRushQuestion;
  questionIndex: number;
  totalQuestions: number;
  elapsedMs: number;
  onAnswer: (optionIndex: number) => void;
}

function QuestionCard({ question, questionIndex, totalQuestions, elapsedMs, onAnswer }: QuestionCardProps) {
  const [tapped, setTapped] = useState<number | null>(null);

  function handleTap(i: number) {
    if (tapped !== null) return;
    setTapped(i);
    setTimeout(() => onAnswer(i), 160);
  }

  return (
    <div className="flex-1 flex flex-col overflow-hidden">
      {/* Header bar */}
      <div className="flex items-center justify-between px-5 py-3 shrink-0">
        {/* Progress dots */}
        <div className="flex gap-1.5">
          {Array.from({ length: totalQuestions }, (_, i) => (
            <div
              key={i}
              className={`w-2 h-2 rounded-full transition-colors ${
                i < questionIndex ? 'bg-green-500' :
                i === questionIndex ? 'bg-white' :
                'bg-gray-700'
              }`}
            />
          ))}
        </div>

        {/* Timer + counter */}
        <div className="flex items-center gap-3">
          <span className="text-xs font-semibold text-gray-500 uppercase tracking-widest">
            {questionIndex + 1} of {totalQuestions}
          </span>
          <span className="text-sm font-black tabular-nums text-gray-400">
            {formatElapsed(elapsedMs)}
          </span>
        </div>
      </div>

      {/* Question content */}
      <div className="flex-1 flex flex-col overflow-auto px-5 pb-5 gap-5">
        {/* Scenario */}
        <motion.div
          className="bg-gray-800/60 rounded-2xl px-4 py-3.5 border border-gray-700/50"
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.2 }}
        >
          <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-1.5">Scenario</p>
          <p className="text-sm text-gray-300 leading-relaxed">{question.scenario}</p>
        </motion.div>

        {/* Question */}
        <motion.p
          className="text-lg font-black text-white leading-snug"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.08 }}
        >
          {question.question}
        </motion.p>

        {/* Options */}
        <div className="flex flex-col gap-3">
          {question.options.map((opt, i) => {
            const isTapped = tapped === i;
            return (
              <motion.button
                key={i}
                onPointerDown={() => handleTap(i)}
                className={`w-full text-left rounded-2xl border px-4 py-3.5 flex items-start gap-3 btn-press transition-colors ${
                  isTapped
                    ? 'bg-white/15 border-white/40'
                    : 'bg-gray-800/60 border-gray-700/60 active:bg-gray-700/60'
                }`}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.12 + i * 0.06, duration: 0.18 }}
              >
                <span className={`text-xs font-black w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                  isTapped ? 'bg-white text-black' : 'bg-gray-700 text-gray-400'
                }`}>
                  {OPTION_LABELS[i]}
                </span>
                <span className="text-sm text-gray-200 leading-snug flex-1">{opt}</span>
              </motion.button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

interface Props {
  questions: WardRushQuestion[];
  currentIndex: number;
  elapsedMs: number;
  onAnswer: (optionIndex: number) => void;
}

export default function ChallengeView({ questions, currentIndex, elapsedMs, onAnswer }: Props) {
  const question = questions[currentIndex];
  if (!question) return null;

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={question.id}
        className="flex-1 flex flex-col overflow-hidden"
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.18 }}
      >
        <QuestionCard
          question={question}
          questionIndex={currentIndex}
          totalQuestions={questions.length}
          elapsedMs={elapsedMs}
          onAnswer={onAnswer}
        />
      </motion.div>
    </AnimatePresence>
  );
}

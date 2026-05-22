import { motion } from 'framer-motion';
import type { ChallengeResult } from '../types/game';
import { CATEGORY_META } from '../lib/categoryMeta';

const OPTION_LABELS = ['A', 'B', 'C', 'D'];

interface Props {
  result: ChallengeResult;
  questionIndex: number;
  onBack: () => void;
}

export default function ReviewDetailView({ result, questionIndex, onBack }: Props) {
  const question = result.questions[questionIndex];
  const answer = result.answers[questionIndex];
  if (!question || !answer) return null;

  const meta = CATEGORY_META[question.category];
  const correct = answer.isCorrect;
  const selected = answer.selectedOptionIndex;
  const correctIdx = question.correctOptionIndex;

  return (
    <motion.div
      className="flex-1 flex flex-col px-4 py-5 gap-4 overflow-auto"
      initial={{ opacity: 0, x: 30 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.2 }}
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
          <div className="flex items-center gap-2">
            <span className={`text-sm font-black ${correct ? 'text-green-400' : 'text-red-400'}`}>
              {correct ? '✓ Correct' : '✗ Incorrect'}
            </span>
            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${meta.bg} ${meta.color} border ${meta.border}`}>
              {meta.icon} {meta.label}
            </span>
          </div>
          <p className="text-xs text-gray-600 mt-0.5">Question {questionIndex + 1} of {result.totalQuestions}</p>
        </div>
      </div>

      {/* Scenario */}
      <div className="bg-gray-800/60 rounded-2xl px-4 py-3.5 border border-gray-700/50">
        <p className="text-xs font-black uppercase tracking-widest text-gray-500 mb-1.5">Scenario</p>
        <p className="text-sm text-gray-300 leading-relaxed">{question.scenario}</p>
      </div>

      {/* Question */}
      <p className="text-base font-black text-white leading-snug">{question.question}</p>

      {/* Options with result highlighting */}
      <div className="space-y-2">
        {question.options.map((opt, i) => {
          const isCorrect = i === correctIdx;
          const isSelected = i === selected;
          const isWrongSelected = isSelected && !correct;

          let bg = 'bg-gray-800/50 border-gray-700/50';
          let labelBg = 'bg-gray-700 text-gray-400';
          let textColor = 'text-gray-400';

          if (isCorrect) {
            bg = 'bg-green-950/40 border-green-700/50';
            labelBg = 'bg-green-500 text-black';
            textColor = 'text-green-300';
          } else if (isWrongSelected) {
            bg = 'bg-red-950/30 border-red-700/40';
            labelBg = 'bg-red-500 text-white';
            textColor = 'text-red-300';
          }

          return (
            <div key={i} className={`rounded-xl border px-4 py-3 flex items-start gap-3 ${bg}`}>
              <span className={`text-xs font-black w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${labelBg}`}>
                {OPTION_LABELS[i]}
              </span>
              <span className={`text-sm leading-snug flex-1 ${textColor}`}>{opt}</span>
              {isCorrect && <span className="text-green-400 text-sm shrink-0">✓</span>}
              {isWrongSelected && <span className="text-red-400 text-sm shrink-0">✗</span>}
            </div>
          );
        })}
      </div>

      {/* Unanswered notice */}
      {selected === null && (
        <p className="text-xs text-gray-500 italic text-center">Question timed out — not answered</p>
      )}

      {/* Explanation */}
      <div className="bg-blue-500/10 border border-blue-500/30 rounded-2xl px-4 py-3.5">
        <p className="text-xs font-black uppercase tracking-widest text-blue-400 mb-1.5">Why?</p>
        <p className="text-sm text-gray-300 leading-relaxed">{question.explanation}</p>
      </div>

      {/* Difficulty + XP */}
      <div className="flex items-center gap-3 pb-2">
        <span className="text-xs text-gray-600 capitalize">{question.difficulty}</span>
        <span className="text-xs text-gray-600">•</span>
        <span className="text-xs text-gray-600">{question.xp} XP if correct</span>
      </div>
    </motion.div>
  );
}

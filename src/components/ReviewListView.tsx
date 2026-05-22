import { motion } from 'framer-motion';
import type { ChallengeResult } from '../types/game';
import { CATEGORY_META } from '../lib/categoryMeta';

interface Props {
  result: ChallengeResult;
  onSelectQuestion: (index: number) => void;
  onBack: () => void;
}

export default function ReviewListView({ result, onSelectQuestion, onBack }: Props) {
  return (
    <motion.div
      className="flex-1 flex flex-col px-4 py-5 gap-4 overflow-auto"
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
          <h2 className="text-xl font-black text-white">Review Answers</h2>
          <p className="text-xs text-gray-500">
            {result.correctAnswers}/{result.totalQuestions} correct — tap any question for the explanation
          </p>
        </div>
      </div>

      {/* Question list */}
      <div className="space-y-3">
        {result.questions.map((q, i) => {
          const answer = result.answers[i];
          const correct = answer?.isCorrect ?? false;
          const meta = CATEGORY_META[q.category];

          return (
            <motion.button
              key={q.id}
              onPointerDown={() => onSelectQuestion(i)}
              className={`w-full text-left rounded-2xl border overflow-hidden btn-press ${
                correct
                  ? 'bg-green-950/30 border-green-800/50'
                  : 'bg-red-950/20 border-red-900/40'
              }`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.07 }}
            >
              <div className="px-4 py-3 flex items-start gap-3">
                {/* Number + result icon */}
                <div className="flex flex-col items-center gap-1 shrink-0 pt-0.5">
                  <span className="text-xs font-black text-gray-600">Q{i + 1}</span>
                  <span className={`text-base leading-none ${correct ? 'text-green-400' : 'text-red-400'}`}>
                    {correct ? '✓' : '✗'}
                  </span>
                </div>

                {/* Question text */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300 leading-snug line-clamp-2">{q.question}</p>
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <span className="text-xs">{meta.icon}</span>
                    <span className={`text-xs font-semibold ${meta.color}`}>{meta.label}</span>
                  </div>
                </div>

                {/* Tap hint */}
                <span className="text-gray-700 text-sm shrink-0 mt-0.5">›</span>
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}

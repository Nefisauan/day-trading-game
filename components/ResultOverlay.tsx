'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface Props {
  show: boolean;
  correct: boolean | null;
  xpGained?: number;
  streak?: number;
  explanation?: string;
  onNext?: () => void;
  onBack?: () => void;
}

export default function ResultOverlay({ show, correct, xpGained, streak, explanation, onNext, onBack }: Props) {
  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 20 }}
          className="mt-4"
        >
          <div
            className={`rounded-xl border p-5 ${
              correct
                ? 'bg-green-950/40 border-green-500/30'
                : correct === false
                ? 'bg-red-950/40 border-red-500/30'
                : 'bg-amber-950/40 border-amber-500/30'
            }`}
          >
            <div className="flex items-center gap-3 mb-3">
              <span className="text-3xl">
                {correct ? '✅' : correct === false ? '❌' : '⏭️'}
              </span>
              <div>
                <div className={`font-bold text-lg ${correct ? 'text-green-400' : correct === false ? 'text-red-400' : 'text-amber-400'}`}>
                  {correct ? 'Correct!' : correct === false ? 'Wrong!' : 'Skipped'}
                </div>
                {xpGained !== undefined && xpGained > 0 && (
                  <motion.div
                    initial={{ scale: 0.5 }}
                    animate={{ scale: 1 }}
                    className="text-sm text-[#00ff88] font-mono font-bold"
                  >
                    +{xpGained} XP {streak && streak >= 3 ? `🔥 ${streak} streak!` : ''}
                  </motion.div>
                )}
              </div>
            </div>
            {explanation && (
              <p className="text-gray-300 text-sm leading-relaxed border-t border-white/10 pt-3">
                {explanation}
              </p>
            )}
            <div className="flex gap-3 mt-4">
              {onNext && (
                <button
                  onClick={onNext}
                  className="flex-1 bg-[#00ff88] text-black font-bold py-2.5 rounded-lg hover:bg-[#00e87a] transition-colors text-sm"
                >
                  Next Question →
                </button>
              )}
              {onBack && (
                <button
                  onClick={onBack}
                  className="px-4 bg-gray-800 text-gray-300 font-medium py-2.5 rounded-lg hover:bg-gray-700 transition-colors text-sm"
                >
                  ← Back
                </button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

'use client';

import { motion, AnimatePresence } from 'framer-motion';

interface TradePlan {
  entry?: string;
  stopLoss?: string;
  target?: string;
  rr?: string;
}

interface Props {
  show: boolean;
  correct: boolean | null;
  xpGained?: number;
  streak?: number;
  explanation?: string;
  concept?: string;
  proTip?: string;
  tradePlan?: TradePlan;
  whatToLookFor?: string[];
  onNext?: () => void;
  onBack?: () => void;
}

export default function ResultOverlay({
  show, correct, xpGained, streak, explanation,
  concept, proTip, tradePlan, whatToLookFor,
  onNext, onBack,
}: Props) {
  const isCorrect = correct === true;
  const isWrong = correct === false;

  return (
    <AnimatePresence>
      {show && (
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 24 }}
          transition={{ type: 'spring', stiffness: 300, damping: 28 }}
        >
          {/* Header banner */}
          <div className={`rounded-t-2xl px-5 py-4 flex items-center justify-between ${
            isCorrect
              ? 'bg-gradient-to-r from-green-950/80 to-green-950/20 border-t border-x border-green-500/30'
              : isWrong
              ? 'bg-gradient-to-r from-red-950/80 to-red-950/20 border-t border-x border-red-500/30'
              : 'bg-gradient-to-r from-gray-900/80 to-gray-900/20 border-t border-x border-gray-700/30'
          }`}>
            <div className="flex items-center gap-3">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', delay: 0.1, stiffness: 400 }}
                className="text-3xl"
              >
                {isCorrect ? '✅' : isWrong ? '❌' : '⏭️'}
              </motion.div>
              <div>
                <div className={`font-black text-xl ${isCorrect ? 'text-green-400 text-glow-green' : isWrong ? 'text-red-400' : 'text-gray-400'}`}>
                  {isCorrect ? 'Correct!' : isWrong ? 'Wrong!' : 'Skipped'}
                </div>
                {xpGained !== undefined && xpGained > 0 && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.2 }}
                    className="text-sm font-bold font-mono text-[#00ff88]"
                  >
                    +{xpGained} XP
                    {streak && streak >= 3 && (
                      <span className="ml-2 text-amber-400">🔥 {streak} streak</span>
                    )}
                    {streak && streak >= 5 && <span className="ml-1 text-amber-400">× {streak >= 10 ? '3.0' : streak >= 5 ? '2.0' : '1.5'}</span>}
                  </motion.div>
                )}
              </div>
            </div>
            {concept && (
              <span className="text-xs font-medium text-gray-500 border border-gray-700 px-2 py-1 rounded-lg text-right max-w-32 leading-tight">
                {concept}
              </span>
            )}
          </div>

          {/* Main explanation */}
          {explanation && (
            <div className={`px-5 py-4 border-x ${isCorrect ? 'border-green-500/20 bg-green-950/10' : isWrong ? 'border-red-500/20 bg-red-950/10' : 'border-gray-700/30'}`}>
              <div className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">
                {isCorrect ? '🎓 Why You\'re Right' : '📖 What You Missed'}
              </div>
              <p className="text-gray-200 text-sm leading-relaxed">{explanation}</p>
            </div>
          )}

          {/* What to look for */}
          {whatToLookFor && whatToLookFor.length > 0 && (
            <div className={`px-5 py-4 border-x border-gray-700/20 bg-[#0d0d0d]`}>
              <div className="text-xs font-bold text-blue-400 mb-2 uppercase tracking-wider">🔍 What to Look For</div>
              <ul className="space-y-1.5">
                {whatToLookFor.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-300">
                    <span className="text-blue-400 mt-0.5 flex-shrink-0">›</span>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Trade plan */}
          {tradePlan && (
            <div className="px-5 py-4 border-x border-gray-700/20 bg-[#080808]">
              <div className="text-xs font-bold text-amber-400 mb-3 uppercase tracking-wider">📋 Trade Plan</div>
              <div className="grid grid-cols-2 gap-3">
                {tradePlan.entry && (
                  <div className="bg-[#111] rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Entry</div>
                    <div className="text-sm font-semibold text-[#00ff88]">{tradePlan.entry}</div>
                  </div>
                )}
                {tradePlan.stopLoss && (
                  <div className="bg-[#111] rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Stop Loss</div>
                    <div className="text-sm font-semibold text-red-400">{tradePlan.stopLoss}</div>
                  </div>
                )}
                {tradePlan.target && (
                  <div className="bg-[#111] rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Target</div>
                    <div className="text-sm font-semibold text-blue-400">{tradePlan.target}</div>
                  </div>
                )}
                {tradePlan.rr && (
                  <div className="bg-[#111] rounded-lg p-3">
                    <div className="text-xs text-gray-600 mb-1">Risk / Reward</div>
                    <div className="text-sm font-black text-amber-400">{tradePlan.rr}</div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Pro tip */}
          {proTip && (
            <div className={`px-5 py-3 border-x border-gray-700/20 bg-[#0a0d0a]`}>
              <p className="text-xs leading-relaxed">
                <span className="font-bold text-amber-400">⚡ Pro insight: </span>
                <span className="text-gray-400">{proTip}</span>
              </p>
            </div>
          )}

          {/* Actions */}
          <div className={`px-5 py-4 rounded-b-2xl flex gap-3 border-b border-x ${isCorrect ? 'border-green-500/20' : isWrong ? 'border-red-500/20' : 'border-gray-700/30'} bg-[#0a0a0a]`}>
            {onBack && (
              <button onClick={onBack} className="px-4 py-2.5 bg-[#151515] text-gray-400 font-medium rounded-xl hover:bg-[#1a1a1a] transition-colors text-sm border border-gray-800">
                ← Back
              </button>
            )}
            {onNext && (
              <button
                onClick={onNext}
                className={`flex-1 py-2.5 rounded-xl font-bold text-sm transition-all ${
                  isCorrect
                    ? 'bg-[#00ff88] text-black hover:bg-[#00e87a]'
                    : 'bg-[#151515] text-white hover:bg-[#1e1e1e] border border-gray-700'
                }`}
              >
                {isCorrect ? 'Next →' : 'Got it, Next →'}
              </button>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

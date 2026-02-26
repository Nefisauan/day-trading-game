'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import GameHeader from '@/components/GameHeader';
import ResultOverlay from '@/components/ResultOverlay';
import { CHART_SCENARIOS, TradeAction } from '@/data/chart-scenarios';
import { generateTrendingOHLC, OHLCBar } from '@/lib/chart-generator';
import { getStats, updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

const CandlestickChart = dynamic(() => import('@/components/CandlestickChart'), { ssr: false });

export default function ChartChallengePage() {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState<TradeAction | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [revealData, setRevealData] = useState<OHLCBar[]>([]);
  const [done, setDone] = useState(false);

  const scenario = CHART_SCENARIOS[idx];

  // Build chart data
  const allData = generateTrendingOHLC(scenario.seed, scenario.phases, scenario.startPrice);
  const beforeDecision = allData.slice(0, scenario.decisionBar);

  useEffect(() => {
    const s = getStats();
    setStreak(s.streak);
  }, [idx]);

  function handleAnswer(action: TradeAction) {
    if (revealed) return;
    setAnswer(action);
    setRevealed(true);

    const correct = action === scenario.correct;
    const updatedStats = updateStreak(correct);
    setStreak(updatedStats.streak);

    if (correct) {
      const xp = calculateXP(scenario.difficulty, true, updatedStats.streak - 1);
      addXP(xp);
      setXpGained(xp);
      setScore(prev => prev + xp);
    }

    // Build reveal data — show what happened after decision
    const afterDecision = allData.slice(scenario.decisionBar);
    setRevealData(afterDecision);
  }

  function handleNext() {
    if (idx >= CHART_SCENARIOS.length - 1) {
      updateGameScore('chart-challenge', score);
      setDone(true);
    } else {
      setIdx(prev => prev + 1);
      setAnswer(null);
      setRevealed(false);
      setXpGained(0);
      setRevealData([]);
    }
  }

  if (done) {
    return <DoneScreen score={score} total={CHART_SCENARIOS.length} onRestart={() => { setIdx(0); setScore(0); setDone(false); setAnswer(null); setRevealed(false); }} />;
  }

  const isCorrect = answer !== null ? answer === scenario.correct : null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 max-w-4xl mx-auto">
      <GameHeader
        title="Chart Challenge"
        description="Read the chart. Decide. See what happened."
        icon="📈"
        score={score}
      />

      {/* Progress */}
      <div className="flex items-center gap-2 mb-4">
        {CHART_SCENARIOS.map((_, i) => (
          <div
            key={i}
            className={`h-1 flex-1 rounded-full transition-colors ${
              i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-[#00ff88]/50' : 'bg-gray-800'
            }`}
          />
        ))}
      </div>

      {/* Scenario info */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-gray-500">{scenario.instrument}</span>
          <span className="text-xs text-gray-700">|</span>
          <span className="text-xs text-gray-500">{scenario.timeframe}</span>
          <span className="text-xs text-gray-700">|</span>
          <span className={`text-xs font-medium ${scenario.difficulty === 'easy' ? 'text-green-400' : scenario.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
            {scenario.difficulty}
          </span>
        </div>
        <span className="text-xs text-gray-600 font-mono">{idx + 1} / {CHART_SCENARIOS.length}</span>
      </div>

      {/* Chart */}
      <div className="mb-4">
        <CandlestickChart
          data={beforeDecision}
          decisionBarIndex={beforeDecision.length - 1}
          revealData={revealed ? revealData : undefined}
          height={360}
        />
      </div>

      {!revealed && (
        <div className="mb-4">
          <p className="text-gray-400 text-sm mb-3 text-center">
            The amber dashed line marks <span className="text-amber-400 font-semibold">NOW</span>. What do you do?
          </p>
          <div className="grid grid-cols-3 gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleAnswer('long')}
              className="py-4 rounded-xl bg-green-950/40 border border-green-500/30 text-green-400 font-bold text-base hover:bg-green-950/70 hover:border-green-500/60 transition-colors"
            >
              📈 LONG
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleAnswer('pass')}
              className="py-4 rounded-xl bg-gray-900/40 border border-gray-700 text-gray-400 font-bold text-base hover:bg-gray-800/70 transition-colors"
            >
              ✋ PASS
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleAnswer('short')}
              className="py-4 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 font-bold text-base hover:bg-red-950/70 hover:border-red-500/60 transition-colors"
            >
              📉 SHORT
            </motion.button>
          </div>
        </div>
      )}

      {revealed && (
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-2 text-sm text-gray-500">
            <span>You chose:</span>
            <span className={`font-bold ${answer === 'long' ? 'text-green-400' : answer === 'short' ? 'text-red-400' : 'text-gray-400'}`}>
              {answer?.toUpperCase()}
            </span>
            <span>|</span>
            <span>Correct:</span>
            <span className={`font-bold ${scenario.correct === 'long' ? 'text-green-400' : scenario.correct === 'short' ? 'text-red-400' : 'text-gray-400'}`}>
              {scenario.correct.toUpperCase()}
            </span>
          </div>
          <ResultOverlay
            show={true}
            correct={isCorrect}
            xpGained={xpGained}
            streak={streak}
            explanation={scenario.explanation}
            onNext={handleNext}
          />
          <div className="mt-3 bg-[#0d1117] border border-blue-500/20 rounded-xl p-4">
            <div className="text-xs text-blue-400 font-semibold mb-1">Concept: {scenario.concept}</div>
            <div className="text-xs text-gray-500">{scenario.title}</div>
          </div>
        </div>
      )}
    </div>
  );
}

function DoneScreen({ score, total, onRestart }: { score: number; total: number; onRestart: () => void }) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="text-center max-w-md"
      >
        <div className="text-6xl mb-4">🏆</div>
        <h2 className="text-3xl font-black text-white mb-2">Chart Challenge Complete!</h2>
        <p className="text-gray-400 mb-6">You completed all {total} scenarios</p>
        <div className="text-5xl font-black text-[#00ff88] font-mono mb-8">{score} XP</div>
        <div className="flex gap-3 justify-center">
          <button
            onClick={onRestart}
            className="px-6 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors"
          >
            Play Again
          </button>
          <a href="/" className="px-6 py-3 bg-gray-800 text-white font-bold rounded-xl hover:bg-gray-700 transition-colors">
            ← Home
          </a>
        </div>
      </motion.div>
    </div>
  );
}

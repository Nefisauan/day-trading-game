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

const ACTION_LABELS: Record<TradeAction, { label: string; icon: string; cls: string }> = {
  long:  { label: 'LONG',  icon: '📈', cls: 'bg-green-950/40 border-green-500/30 text-green-400 hover:bg-green-950/70 hover:border-green-500/60' },
  pass:  { label: 'PASS',  icon: '✋', cls: 'bg-gray-900/40 border-gray-700 text-gray-400 hover:bg-gray-800/70 hover:border-gray-500' },
  short: { label: 'SHORT', icon: '📉', cls: 'bg-red-950/40 border-red-500/30 text-red-400 hover:bg-red-950/70 hover:border-red-500/60' },
};

export default function ChartChallengePage() {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState<TradeAction | null>(null);
  const [revealed, setRevealed] = useState(false);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [revealData, setRevealData] = useState<OHLCBar[]>([]);
  const [done, setDone] = useState(false);
  const [shakeWrong, setShakeWrong] = useState(false);

  const scenario = CHART_SCENARIOS[idx];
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

    if (!correct) {
      setShakeWrong(true);
      setTimeout(() => setShakeWrong(false), 500);
    }

    if (correct) {
      const xp = calculateXP(scenario.difficulty, true, updatedStats.streak - 1);
      addXP(xp);
      setXpGained(xp);
      setScore(prev => prev + xp);
    }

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
    <div className={`min-h-screen bg-[#0a0a0a] p-4 max-w-4xl mx-auto ${shakeWrong ? 'shake' : ''}`}>
      <GameHeader
        title="Chart Challenge"
        description="Read the setup. Call the trade. Learn from reality."
        icon="📈"
        score={score}
      />

      {/* Progress */}
      <div className="flex items-center gap-1.5 mb-4">
        {CHART_SCENARIOS.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-[#00ff88]/40' : 'bg-gray-800'}`} />
        ))}
      </div>

      {/* Scenario meta */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-mono text-xs font-bold text-white bg-[#111] border border-gray-700 px-2 py-0.5 rounded">{scenario.instrument}</span>
          <span className="text-xs text-gray-600">{scenario.timeframe}</span>
          <span className={`text-xs font-semibold ${scenario.difficulty === 'easy' ? 'text-green-400' : scenario.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
            {scenario.difficulty === 'easy' ? '● Easy' : scenario.difficulty === 'medium' ? '●● Medium' : '●●● Hard'}
          </span>
          {!revealed && <span className="text-xs text-gray-700 italic">{scenario.title}</span>}
        </div>
        <span className="text-xs text-gray-700 font-mono">{idx + 1}/{CHART_SCENARIOS.length}</span>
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

      {/* Decision or result */}
      <AnimatePresence mode="wait">
        {!revealed ? (
          <motion.div key="decision" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="text-center mb-3">
              <p className="text-gray-500 text-sm">
                The <span className="text-amber-400 font-semibold">amber line</span> marks the decision point. What do you do?
              </p>
              {streak >= 3 && (
                <p className="text-amber-400 text-xs mt-1 font-mono">🔥 {streak} streak — {streak >= 10 ? '3x' : streak >= 5 ? '2x' : '1.5x'} XP multiplier active</p>
              )}
            </div>
            <div className="grid grid-cols-3 gap-3">
              {(['long', 'pass', 'short'] as TradeAction[]).map(action => {
                const a = ACTION_LABELS[action];
                return (
                  <motion.button
                    key={action}
                    whileHover={{ scale: 1.02, y: -1 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleAnswer(action)}
                    className={`py-4 rounded-xl border font-black text-lg transition-all ${a.cls}`}
                  >
                    {a.icon} {a.label}
                  </motion.button>
                );
              })}
            </div>
          </motion.div>
        ) : (
          <motion.div key="result" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            {/* What you chose vs correct */}
            <div className="flex items-center gap-3 mb-3 p-3 bg-[#111] rounded-xl border border-gray-800 text-sm">
              <div className="flex items-center gap-2">
                <span className="text-gray-600">You chose:</span>
                <span className={`font-bold ${answer === 'long' ? 'text-green-400' : answer === 'short' ? 'text-red-400' : 'text-gray-400'}`}>
                  {answer?.toUpperCase()}
                </span>
              </div>
              <div className="w-px h-4 bg-gray-700" />
              <div className="flex items-center gap-2">
                <span className="text-gray-600">Correct:</span>
                <span className={`font-bold ${scenario.correct === 'long' ? 'text-green-400' : scenario.correct === 'short' ? 'text-red-400' : 'text-gray-400'}`}>
                  {scenario.correct.toUpperCase()}
                </span>
              </div>
              {scenario.correct !== 'pass' && isCorrect && (
                <div className="ml-auto text-xs text-gray-600">
                  R:R: <span className="text-amber-400 font-bold">{scenario.tradePlan?.rr ?? 'N/A'}</span>
                </div>
              )}
            </div>

            <ResultOverlay
              show={true}
              correct={isCorrect}
              xpGained={xpGained}
              streak={streak}
              explanation={scenario.explanation}
              concept={scenario.concept}
              tradePlan={scenario.tradePlan}
              whatToLookFor={scenario.whatToLookFor}
              proTip={scenario.proTip}
              onNext={handleNext}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function DoneScreen({ score, total, onRestart }: { score: number; total: number; onRestart: () => void }) {
  return (
    <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
      <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-sm w-full">
        <div className="text-6xl mb-4">🏆</div>
        <h2 className="text-3xl font-black text-white mb-1">All {total} Scenarios Done</h2>
        <p className="text-gray-500 text-sm mb-6">Your total this session</p>
        <div className="text-6xl font-black text-[#00ff88] font-mono text-glow-green mb-2">{score}</div>
        <div className="text-gray-600 text-sm mb-8">XP earned</div>
        <div className="flex gap-3 justify-center">
          <button onClick={onRestart} className="px-6 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors">
            Play Again
          </button>
          <a href="/" className="px-6 py-3 bg-[#111] border border-gray-800 text-white font-bold rounded-xl hover:bg-[#161616] transition-colors">
            ← Home
          </a>
        </div>
      </motion.div>
    </div>
  );
}

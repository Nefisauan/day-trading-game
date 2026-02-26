'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import GameHeader from '@/components/GameHeader';
import ResultOverlay from '@/components/ResultOverlay';
import ExplainerPanel from '@/components/ExplainerPanel';
import { CANDLE_PATTERNS } from '@/data/patterns';
import { generateOHLC, injectPattern } from '@/lib/chart-generator';
import { getStats, updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

const CandlestickChart = dynamic(() => import('@/components/CandlestickChart'), { ssr: false });

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

function getOptions(correctPattern: typeof CANDLE_PATTERNS[0]): typeof CANDLE_PATTERNS {
  const others = CANDLE_PATTERNS.filter(p => p.id !== correctPattern.id);
  const shuffled = shuffle(others).slice(0, 3);
  return shuffle([correctPattern, ...shuffled]);
}

export default function PatternSniperPage() {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [timeLeft, setTimeLeft] = useState(8);
  const [timerActive, setTimerActive] = useState(true);
  const [done, setDone] = useState(false);
  const [options, setOptions] = useState<typeof CANDLE_PATTERNS>([]);
  const [correctPattern, setCorrectPattern] = useState(CANDLE_PATTERNS[0]);
  const [seed, setSeed] = useState(1);

  const TOTAL_ROUNDS = 8;

  const setupRound = useCallback((r: number) => {
    const pattern = CANDLE_PATTERNS[r % CANDLE_PATTERNS.length];
    setCorrectPattern(pattern);
    setOptions(getOptions(pattern));
    setSeed(r * 137 + 42);
    setSelected(null);
    setXpGained(0);
    setTimeLeft(8);
    setTimerActive(true);
  }, []);

  useEffect(() => {
    setupRound(round);
  }, [round, setupRound]);

  useEffect(() => {
    if (!timerActive || selected !== null) return;
    if (timeLeft <= 0) {
      handleAnswer('__timeout__');
      return;
    }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, timerActive, selected]);

  function handleAnswer(id: string) {
    if (selected !== null) return;
    setTimerActive(false);
    setSelected(id);

    const correct = id === correctPattern.id;
    const s = getStats();
    const newStats = updateStreak(correct);
    setStreak(newStats.streak);

    if (correct) {
      const bonus = timeLeft > 5 ? 5 : timeLeft > 3 ? 2 : 0;
      const xp = calculateXP('easy', true, newStats.streak - 1) + bonus;
      addXP(xp);
      setXpGained(xp);
      setScore(prev => prev + xp);
    }
  }

  function handleNext() {
    if (round + 1 >= TOTAL_ROUNDS) {
      updateGameScore('pattern-sniper', score);
      setDone(true);
    } else {
      setRound(prev => prev + 1);
    }
  }

  const baseData = generateOHLC(seed, 8, correctPattern.direction === 'bullish' ? 4950 : 5000, 12, correctPattern.direction === 'bullish' ? -0.3 : 0.3);
  const chartData = injectPattern(baseData, correctPattern.patternType);

  if (done) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <div className="text-6xl mb-4">🎯</div>
          <h2 className="text-3xl font-black text-white mb-2">Pattern Sniper Complete!</h2>
          <div className="text-5xl font-black text-[#00ff88] font-mono mb-8">{score} XP</div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => { setRound(0); setScore(0); setDone(false); }} className="px-6 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors">Play Again</button>
            <a href="/" className="px-6 py-3 bg-gray-800 text-white font-bold rounded-xl hover:bg-gray-700 transition-colors">← Home</a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 max-w-3xl mx-auto">
      <GameHeader title="Pattern Sniper" description="Name the candlestick pattern — fast!" icon="🎯" score={score} />

      {/* Progress */}
      <div className="flex items-center gap-2 mb-4">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < round ? 'bg-[#00ff88]' : i === round ? 'bg-[#00ff88]/50' : 'bg-gray-800'}`} />
        ))}
      </div>

      {/* Timer */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-sm text-gray-500">Round {round + 1} / {TOTAL_ROUNDS}</span>
        <div className={`font-mono font-bold text-lg transition-colors ${timeLeft <= 3 ? 'text-red-400' : timeLeft <= 5 ? 'text-amber-400' : 'text-[#00ff88]'}`}>
          {timerActive && selected === null ? `${timeLeft}s` : '—'}
        </div>
      </div>

      {/* Chart - show only last few candles for pattern identification */}
      <div className="mb-5">
        <CandlestickChart
          data={chartData.slice(-6)}
          height={280}
        />
      </div>

      <p className="text-center text-gray-400 text-sm mb-4">
        What candlestick pattern is shown?
      </p>

      {/* Options */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        {options.map(opt => {
          const isSelected = selected === opt.id;
          const isCorrect = selected !== null && opt.id === correctPattern.id;
          const isWrong = isSelected && opt.id !== correctPattern.id;

          return (
            <motion.button
              key={opt.id}
              whileHover={selected === null ? { scale: 1.02 } : {}}
              whileTap={selected === null ? { scale: 0.97 } : {}}
              onClick={() => selected === null && handleAnswer(opt.id)}
              className={`py-3 px-4 rounded-xl border font-semibold text-sm transition-all text-left ${
                isCorrect
                  ? 'bg-green-950/60 border-green-500/60 text-green-400'
                  : isWrong
                  ? 'bg-red-950/60 border-red-500/60 text-red-400'
                  : selected !== null
                  ? 'bg-gray-900/40 border-gray-800 text-gray-600'
                  : 'bg-gray-900 border-gray-700 text-white hover:border-gray-500'
              }`}
            >
              <div className="flex items-center gap-2">
                <span>{opt.direction === 'bullish' ? '📈' : opt.direction === 'bearish' ? '📉' : '↔️'}</span>
                <span>{opt.name}</span>
                {isCorrect && <span className="ml-auto">✅</span>}
                {isWrong && <span className="ml-auto">❌</span>}
              </div>
            </motion.button>
          );
        })}
      </div>

      {selected !== null && (
        <>
          <ResultOverlay
            show={true}
            correct={selected === correctPattern.id}
            xpGained={xpGained}
            streak={streak}
            explanation={`${correctPattern.name}: ${correctPattern.description}`}
            onNext={handleNext}
          />
          {selected === correctPattern.id && (
            <ExplainerPanel
              className="mt-3"
              title="How to Trade This"
              content={correctPattern.howToTrade}
              tip={`Strength: ${correctPattern.strength.toUpperCase()} — ${correctPattern.strength === 'strong' ? 'High conviction with confluence' : correctPattern.strength === 'moderate' ? 'Use with context' : 'Confirmation required'}`}
            />
          )}
        </>
      )}
    </div>
  );
}

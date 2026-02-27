'use client';

import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import dynamic from 'next/dynamic';
import GameHeader from '@/components/GameHeader';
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
  return shuffle([correctPattern, ...shuffle(others).slice(0, 3)]);
}

const STRENGTH_COLORS = { strong: 'text-green-400', moderate: 'text-amber-400', weak: 'text-gray-500' };
const DIR_ICON = { bullish: '📈', bearish: '📉', neutral: '↔️' };

export default function PatternSniperPage() {
  const [round, setRound] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [timeLeft, setTimeLeft] = useState(10);
  const [timerActive, setTimerActive] = useState(true);
  const [done, setDone] = useState(false);
  const [options, setOptions] = useState<typeof CANDLE_PATTERNS>([]);
  const [correctPattern, setCorrectPattern] = useState(CANDLE_PATTERNS[0]);
  const [seed, setSeed] = useState(1);
  const [showDetail, setShowDetail] = useState(false);

  const TOTAL_ROUNDS = 8;

  const setupRound = useCallback((r: number) => {
    const pattern = CANDLE_PATTERNS[r % CANDLE_PATTERNS.length];
    setCorrectPattern(pattern);
    setOptions(getOptions(pattern));
    setSeed(r * 137 + 42);
    setSelected(null);
    setXpGained(0);
    setTimeLeft(10);
    setTimerActive(true);
    setShowDetail(false);
  }, []);

  useEffect(() => { setupRound(round); }, [round, setupRound]);

  useEffect(() => {
    if (!timerActive || selected !== null) return;
    if (timeLeft <= 0) { handleAnswer('__timeout__'); return; }
    const t = setTimeout(() => setTimeLeft(p => p - 1), 1000);
    return () => clearTimeout(t);
  }, [timeLeft, timerActive, selected]);

  function handleAnswer(id: string) {
    if (selected !== null) return;
    setTimerActive(false);
    setSelected(id);
    const correct = id === correctPattern.id;
    const newStats = updateStreak(correct);
    setStreak(newStats.streak);
    if (correct) {
      const speedBonus = timeLeft >= 7 ? 8 : timeLeft >= 4 ? 4 : 0;
      const xp = calculateXP('easy', true, newStats.streak - 1) + speedBonus;
      addXP(xp);
      setXpGained(xp);
      setScore(prev => prev + xp);
    }
    setShowDetail(true);
  }

  function handleNext() {
    if (round + 1 >= TOTAL_ROUNDS) { updateGameScore('pattern-sniper', score); setDone(true); }
    else setRound(prev => prev + 1);
  }

  const baseData = generateOHLC(seed, 8, correctPattern.direction === 'bullish' ? 4950 : 5000, 12,
    correctPattern.direction === 'bullish' ? -0.3 : 0.3);
  const chartData = injectPattern(baseData, correctPattern.patternType);
  const isCorrect = selected === correctPattern.id;
  const timedOut = selected === '__timeout__';

  if (done) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-sm w-full">
          <div className="text-6xl mb-4">🎯</div>
          <h2 className="text-2xl font-black text-white mb-1">Pattern Sniper Done</h2>
          <div className="text-6xl font-black text-[#00ff88] font-mono text-glow-green my-6">{score}</div>
          <div className="text-gray-600 text-sm mb-8">XP earned</div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => { setRound(0); setScore(0); setDone(false); }} className="px-6 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors">Play Again</button>
            <a href="/" className="px-6 py-3 bg-[#111] border border-gray-800 text-white font-bold rounded-xl hover:bg-[#161616] transition-colors">← Home</a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 max-w-xl mx-auto">
      <GameHeader title="Pattern Sniper" description="Name the candlestick pattern before time runs out" icon="🎯" score={score} />

      {/* Progress */}
      <div className="flex gap-1.5 mb-4">
        {Array.from({ length: TOTAL_ROUNDS }).map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full transition-all ${i < round ? 'bg-[#00ff88]' : i === round ? 'bg-[#00ff88]/40' : 'bg-gray-800'}`} />
        ))}
      </div>

      {/* Timer */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs text-gray-600">Round {round + 1} / {TOTAL_ROUNDS}</span>
        <div className="flex items-center gap-2">
          {timerActive && selected === null && (
            <div className={`font-mono font-black text-xl ${timeLeft <= 3 ? 'text-red-400 urgency-pulse' : timeLeft <= 6 ? 'text-amber-400' : 'text-[#00ff88]'}`}>
              {timeLeft}s
            </div>
          )}
          {streak >= 3 && <span className="text-amber-400 text-xs font-mono">🔥 {streak}x</span>}
        </div>
      </div>

      {/* Timer bar */}
      <div className="h-1 bg-gray-900 rounded-full mb-5 overflow-hidden">
        <motion.div
          className={`h-full rounded-full ${timeLeft <= 3 ? 'bg-red-500' : timeLeft <= 6 ? 'bg-amber-500' : 'bg-[#00ff88]'}`}
          style={{ width: `${(timeLeft / 10) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>

      {/* Chart */}
      <div className="mb-5">
        <CandlestickChart data={chartData.slice(-7)} height={260} />
      </div>

      {/* Question */}
      <p className="text-center text-gray-400 text-sm mb-4 font-medium">
        Identify the candlestick pattern:
      </p>

      {/* Options */}
      <div className="grid grid-cols-2 gap-2.5 mb-4">
        {options.map(opt => {
          const isSelectedOpt = selected === opt.id;
          const isCorrectOpt = selected !== null && opt.id === correctPattern.id;
          const isWrongOpt = isSelectedOpt && opt.id !== correctPattern.id;
          return (
            <motion.button
              key={opt.id}
              whileHover={selected === null ? { scale: 1.02 } : {}}
              whileTap={selected === null ? { scale: 0.97 } : {}}
              onClick={() => selected === null && handleAnswer(opt.id)}
              className={`py-3 px-3 rounded-xl border text-sm font-semibold transition-all text-left ${
                isCorrectOpt ? 'bg-green-950/60 border-green-500/50 text-green-300 glow-green' :
                isWrongOpt  ? 'bg-red-950/60 border-red-500/50 text-red-300' :
                selected !== null ? 'bg-[#0d0d0d] border-gray-800 text-gray-600' :
                'bg-[#111] border-gray-800 text-white hover:border-gray-600'
              }`}
            >
              <div className="flex items-center gap-1.5">
                <span className="text-base">{DIR_ICON[opt.direction]}</span>
                <span className="text-xs">{opt.name}</span>
                {isCorrectOpt && <span className="ml-auto">✓</span>}
                {isWrongOpt && <span className="ml-auto">✗</span>}
              </div>
            </motion.button>
          );
        })}
      </div>

      {/* Timeout notice */}
      {timedOut && (
        <div className="bg-amber-950/40 border border-amber-500/20 rounded-xl px-4 py-2 mb-3 text-xs text-amber-400 text-center">
          ⏱ Time&apos;s up! Pattern was: <span className="font-bold">{correctPattern.name}</span>
        </div>
      )}

      {/* XP gained */}
      {xpGained > 0 && (
        <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-[#00ff88] font-mono font-bold text-sm mb-3">
          +{xpGained} XP {timeLeft >= 7 ? '⚡ Speed bonus!' : ''}
        </motion.div>
      )}

      {/* Detailed feedback panel */}
      <AnimatePresence>
        {showDetail && (
          <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl overflow-hidden border border-gray-800">
            {/* Header */}
            <div className={`px-4 py-3 flex items-center gap-3 ${isCorrect ? 'bg-green-950/50' : 'bg-red-950/40'}`}>
              <span className="text-2xl">{isCorrect ? '✅' : '❌'}</span>
              <div>
                <div className={`font-black ${isCorrect ? 'text-green-400' : 'text-red-400'}`}>{isCorrect ? 'Correct!' : 'Wrong'}</div>
                <div className="text-xs text-gray-400">Pattern: <span className="font-bold text-white">{correctPattern.name}</span></div>
              </div>
              <div className="ml-auto flex items-center gap-2">
                <span className={`text-xs border px-2 py-0.5 rounded-full font-bold ${
                  correctPattern.direction === 'bullish' ? 'text-green-400 border-green-400/30' :
                  correctPattern.direction === 'bearish' ? 'text-red-400 border-red-400/30' :
                  'text-gray-400 border-gray-600'
                }`}>
                  {correctPattern.direction}
                </span>
                <span className={`text-xs font-bold ${STRENGTH_COLORS[correctPattern.strength]}`}>
                  {correctPattern.strength.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Description */}
            <div className="px-4 py-3 bg-[#0d0d0d] border-t border-gray-800">
              <div className="text-xs font-bold text-gray-500 mb-2 uppercase tracking-wider">What is it?</div>
              <p className="text-gray-300 text-sm leading-relaxed">{correctPattern.description}</p>
            </div>

            {/* How to trade */}
            <div className="px-4 py-3 bg-[#080808] border-t border-gray-800">
              <div className="text-xs font-bold text-amber-400 mb-2 uppercase tracking-wider">📋 How to trade it</div>
              <p className="text-gray-300 text-sm leading-relaxed">{correctPattern.howToTrade}</p>
            </div>

            <div className="px-4 py-3 bg-[#0a0a0a] border-t border-gray-800">
              <button onClick={handleNext} className={`w-full py-2.5 rounded-xl font-bold text-sm transition-colors ${isCorrect ? 'bg-[#00ff88] text-black hover:bg-[#00e87a]' : 'bg-[#151515] border border-gray-700 text-white hover:bg-[#1e1e1e]'}`}>
                {round + 1 < TOTAL_ROUNDS ? 'Next Pattern →' : 'See Results'}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

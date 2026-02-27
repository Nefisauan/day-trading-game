'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import ResultOverlay from '@/components/ResultOverlay';
import ExplainerPanel from '@/components/ExplainerPanel';
import { KILLZONE_SCENARIOS } from '@/data/killzones';
import { updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

export default function KillzoneGamePage() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [done, setDone] = useState(false);

  const q = KILLZONE_SCENARIOS[idx];

  function handleAnswer(optIdx: number) {
    if (selected !== null) return;
    setSelected(optIdx);
    const correct = optIdx === q.correct;
    const stats = updateStreak(correct);
    setStreak(stats.streak);
    if (correct) {
      const xp = calculateXP(q.difficulty, true, stats.streak - 1);
      addXP(xp);
      setXpGained(xp);
      setScore(prev => prev + xp);
    }
  }

  function handleNext() {
    if (idx + 1 >= KILLZONE_SCENARIOS.length) {
      updateGameScore('killzone', score);
      setDone(true);
    } else {
      setIdx(prev => prev + 1);
      setSelected(null);
      setXpGained(0);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <div className="text-6xl mb-4">🕐</div>
          <h2 className="text-3xl font-black text-white mb-2">Killzone Clock Complete!</h2>
          <div className="text-5xl font-black text-[#00ff88] font-mono mb-8">{score} XP</div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => { setIdx(0); setScore(0); setDone(false); setSelected(null); }} className="px-6 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors">Play Again</button>
            <a href="/" className="px-6 py-3 bg-gray-800 text-white font-bold rounded-xl hover:bg-gray-700 transition-colors">← Home</a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 max-w-2xl mx-auto">
      <GameHeader title="Killzone Clock" description="Match price action to the session that created it" icon="🕐" score={score} />

      <div className="flex gap-2 mb-5">
        {KILLZONE_SCENARIOS.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-[#00ff88]/50' : 'bg-gray-800'}`} />
        ))}
      </div>

      {/* Clock visual */}
      <div className="bg-[#0d0d0d] border border-gray-800 rounded-xl p-4 mb-5">
        <div className="text-xs text-gray-600 mb-3 font-semibold">EST SESSIONS</div>
        <div className="grid grid-cols-2 gap-2 text-xs font-mono">
          {[
            { name: 'Asia', time: '8PM - 2AM', color: '#3b82f6' },
            { name: 'London Open', time: '2AM - 5AM', color: '#8b5cf6' },
            { name: 'NY AM', time: '9:30AM - 11AM', color: '#00ff88' },
            { name: 'NY Lunch', time: '11:30AM - 1PM', color: '#6b7280' },
            { name: 'London Close', time: '1PM - 3PM', color: '#f59e0b' },
            { name: 'NY PM', time: '3PM - 4PM', color: '#ef4444' },
          ].map(s => (
            <div key={s.name} className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full" style={{ background: s.color }} />
              <span style={{ color: s.color }}>{s.name}:</span>
              <span className="text-gray-500">{s.time}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className={`text-xs ${q.difficulty === 'easy' ? 'text-green-400' : q.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
          {q.difficulty} • {idx + 1}/{KILLZONE_SCENARIOS.length}
        </span>
      </div>

      <p className="text-white font-semibold text-base mb-4">{q.question}</p>

      <div className="space-y-2.5 mb-4">
        {q.options.map((opt, i) => {
          const isSelected = selected === i;
          const isCorrect = selected !== null && i === q.correct;
          const isWrong = isSelected && i !== q.correct;
          return (
            <motion.button
              key={i}
              whileHover={selected === null ? { scale: 1.01 } : {}}
              whileTap={selected === null ? { scale: 0.99 } : {}}
              onClick={() => selected === null && handleAnswer(i)}
              className={`w-full text-left py-3 px-4 rounded-xl border text-sm transition-all ${
                isCorrect ? 'bg-green-950/60 border-green-500/50 text-green-400' :
                isWrong ? 'bg-red-950/60 border-red-500/50 text-red-400' :
                selected !== null ? 'bg-gray-900/20 border-gray-800 text-gray-600' :
                'bg-gray-900 border-gray-700 text-white hover:border-gray-500'
              }`}
            >
              {opt}
              {isCorrect && ' ✅'}
              {isWrong && ' ❌'}
            </motion.button>
          );
        })}
      </div>

      {selected !== null && (
        <>
          <ResultOverlay
            show={true}
            correct={selected === q.correct}
            xpGained={xpGained}
            streak={streak}
            explanation={q.explanation}
            concept="ICT Session Killzones"
            whatToLookFor={q.characteristics}
            proTip="Mark the London open (2 AM EST) and NY open (9:30 AM EST) on your chart every day. The highest probability setups of the day form in these two windows."
            onNext={handleNext}
          />
          {false && (
            <div className="mt-3 bg-[#111] border border-gray-800 rounded-xl p-4">
              <div className="text-xs text-gray-500 mb-2 font-semibold">KEY CHARACTERISTICS</div>
              {q.characteristics.map((c, i) => (
                <div key={i} className="text-sm text-gray-400 py-0.5">• {c}</div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}

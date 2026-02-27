'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import { QUIZ_QUESTIONS } from '@/data/quiz-questions';
import { addXP, addFlashQuizScore, getStats } from '@/lib/storage';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

const DURATION = 60;
const CATEGORY_LABELS: Record<string, string> = {
  ict: 'ICT', 'price-action': 'Price Action', technical: 'Technical', risk: 'Risk Mgmt', psychology: 'Psychology',
};
const CATEGORY_COLORS: Record<string, string> = {
  ict: 'text-purple-400 border-purple-400/30 bg-purple-400/5',
  'price-action': 'text-blue-400 border-blue-400/30 bg-blue-400/5',
  technical: 'text-cyan-400 border-cyan-400/30 bg-cyan-400/5',
  risk: 'text-amber-400 border-amber-400/30 bg-amber-400/5',
  psychology: 'text-pink-400 border-pink-400/30 bg-pink-400/5',
};

type FeedbackState = { type: 'correct' | 'wrong'; explanation: string; combo: number } | null;

export default function FlashQuizPage() {
  const [started, setStarted] = useState(false);
  const [questions] = useState(() => shuffle(QUIZ_QUESTIONS));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [combo, setCombo] = useState(0);
  const [bestCombo, setBestCombo] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState<FeedbackState>(null);
  const [leaderboard, setLeaderboard] = useState<Array<{ score: number; date: string }>>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const finalScoreRef = useRef(0);

  const finishGame = useCallback((finalScore: number) => {
    if (timerRef.current) clearInterval(timerRef.current);
    setDone(true);
    addFlashQuizScore(finalScore);
    addXP(finalScore);
    const s = getStats();
    setLeaderboard(s.flashQuizLeaderboard);
  }, []);

  useEffect(() => {
    if (started && !done) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            finishGame(finalScoreRef.current);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [started, done, finishGame]);

  function handleSelect(optIdx: number) {
    if (selected !== null || done) return;
    setSelected(optIdx);
    const q = questions[idx];
    const correct = optIdx === q.correct;

    const newCombo = correct ? combo + 1 : 0;
    setCombo(newCombo);
    if (newCombo > bestCombo) setBestCombo(newCombo);

    const comboBonus = newCombo >= 5 ? 15 : newCombo >= 3 ? 5 : 0;
    const gained = correct ? 10 + comboBonus : 0;
    const newScore = score + gained;
    setScore(newScore);
    finalScoreRef.current = newScore;

    setFeedback({
      type: correct ? 'correct' : 'wrong',
      explanation: correct ? '' : q.explanation,
      combo: newCombo,
    });

    // Short pause to show feedback, then advance
    setTimeout(() => {
      setFeedback(null);
      setSelected(null);
      if (idx + 1 >= questions.length) {
        finishGame(newScore);
      } else {
        setIdx(prev => prev + 1);
      }
    }, correct ? 600 : 1800);
  }

  const q = questions[idx];
  const timerPct = (timeLeft / DURATION) * 100;
  const timerColor = timeLeft <= 10 ? '#ff3366' : timeLeft <= 20 ? '#f59e0b' : '#00ff88';

  if (!started) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-sm w-full">
          <div className="text-6xl mb-4">⚡</div>
          <h2 className="text-3xl font-black text-white mb-2">Flash Quiz</h2>
          <p className="text-gray-500 mb-1 text-sm">60 seconds. No hesitation. All topics.</p>
          <p className="text-gray-700 text-xs mb-6">10 XP/correct · Combos give bonus XP</p>

          <div className="bg-[#111] border border-gray-800 rounded-2xl p-4 mb-4 text-left space-y-2">
            <div className="text-xs text-gray-600 font-bold mb-3 uppercase tracking-wider">Scoring</div>
            {[
              ['Correct answer', '+10 XP'],
              ['3-combo bonus', '+5 XP each'],
              ['5-combo bonus', '+15 XP each'],
              ['Wrong answer', '+0, combo resets'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between text-sm">
                <span className="text-gray-400">{k}</span>
                <span className="font-mono font-bold text-[#00ff88]">{v}</span>
              </div>
            ))}
          </div>

          <div className="bg-[#111] border border-gray-800 rounded-2xl p-4 mb-6 text-left">
            <div className="text-xs text-gray-600 font-bold mb-3 uppercase tracking-wider">Topics</div>
            <div className="flex flex-wrap gap-2">
              {Object.entries(CATEGORY_LABELS).map(([k, v]) => (
                <span key={k} className={`text-xs border px-2 py-0.5 rounded-full ${CATEGORY_COLORS[k]}`}>{v}</span>
              ))}
            </div>
          </div>

          <button onClick={() => setStarted(true)} className="w-full py-4 bg-[#00ff88] text-black font-black text-lg rounded-xl hover:bg-[#00e87a] transition-colors glow-green">
            START ⚡
          </button>
          <a href="/" className="block mt-3 text-xs text-gray-700 hover:text-gray-500 transition-colors">← Back to games</a>
        </motion.div>
      </div>
    );
  }

  if (done) {
    const rank = score >= 200 ? '🧠 Quant' : score >= 140 ? '🏦 Smart Money' : score >= 80 ? '⚡ Scalper' : score >= 40 ? '📊 Trader' : '📄 Learning';
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-sm w-full">
          <div className="text-5xl mb-3">⚡</div>
          <h2 className="text-2xl font-black text-white mb-1">Time&apos;s Up!</h2>
          <div className="text-xs text-gray-600 mb-4">{rank}</div>
          <div className="text-6xl font-black text-[#00ff88] font-mono text-glow-green mb-1">{score}</div>
          <div className="text-gray-600 text-sm mb-2">XP earned</div>
          {bestCombo >= 3 && <div className="text-amber-400 text-sm mb-4 font-mono">Best combo: 🔥 {bestCombo}x</div>}

          {leaderboard.length > 0 && (
            <div className="bg-[#111] border border-gray-800 rounded-xl p-4 mb-5 text-left">
              <div className="text-xs text-amber-400 font-bold mb-2 uppercase tracking-wider">🏆 Personal Best</div>
              {leaderboard.map((entry, i) => (
                <div key={i} className={`flex justify-between py-1 text-sm ${i === 0 ? 'text-[#00ff88] font-bold' : 'text-gray-500'}`}>
                  <span className="font-mono">{i + 1}. {entry.date}</span>
                  <span className="font-mono">{entry.score}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <button onClick={() => { setStarted(false); setScore(0); setIdx(0); setCombo(0); setBestCombo(0); setTimeLeft(DURATION); setDone(false); }} className="flex-1 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors">Play Again</button>
            <a href="/" className="flex-1 py-3 bg-[#111] border border-gray-800 text-white font-bold rounded-xl text-center hover:bg-[#161616] transition-colors">← Home</a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 max-w-xl mx-auto">
      {/* Timer + score row */}
      <div className="flex items-center gap-3 mb-1">
        <div className={`font-mono font-black text-2xl tabular-nums ${timeLeft <= 10 ? 'urgency-pulse text-red-400' : timeLeft <= 20 ? 'text-amber-400' : 'text-[#00ff88]'}`}>
          {timeLeft}s
        </div>
        <div className="flex-1 h-2 bg-gray-900 rounded-full overflow-hidden">
          <motion.div className="h-full rounded-full transition-colors" style={{ width: `${timerPct}%`, background: timerColor }} transition={{ duration: 0.3 }} />
        </div>
        <div className="font-mono font-bold text-white tabular-nums">{score} XP</div>
      </div>

      {/* Combo bar */}
      <div className="flex items-center justify-between mb-5 text-xs">
        <span className="text-gray-700">Q{idx + 1}/{questions.length}</span>
        <AnimatePresence>
          {combo > 0 && (
            <motion.span
              key={combo}
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.7, opacity: 0 }}
              className={`font-bold font-mono ${combo >= 5 ? 'text-amber-400 text-glow-amber' : 'text-amber-500'}`}
            >
              🔥 {combo}x combo{combo >= 5 ? ' +15 XP' : combo >= 3 ? ' +5 XP' : ''}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      {/* Category */}
      <div className="mb-3">
        <span className={`text-xs border px-2 py-0.5 rounded-full font-medium ${CATEGORY_COLORS[q.category]}`}>
          {CATEGORY_LABELS[q.category]}
        </span>
        <span className={`ml-2 text-xs ${q.difficulty === 'easy' ? 'text-green-400' : q.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
          {q.difficulty}
        </span>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div key={idx} initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.15 }}>
          <p className="text-white font-semibold text-base leading-relaxed mb-4">{q.question}</p>
          <div className="space-y-2">
            {q.options.map((opt, i) => {
              const isSelected = selected === i;
              const isCorrectOpt = selected !== null && i === q.correct;
              const isWrongOpt = isSelected && i !== q.correct;
              return (
                <motion.button
                  key={i}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => selected === null && handleSelect(i)}
                  className={`w-full text-left py-3.5 px-4 rounded-xl border text-sm font-medium transition-all ${
                    isCorrectOpt ? 'bg-green-950/70 border-green-500/50 text-green-300 glow-green' :
                    isWrongOpt  ? 'bg-red-950/70 border-red-500/50 text-red-300' :
                    selected !== null ? 'bg-[#0d0d0d] border-gray-800 text-gray-600' :
                    'bg-[#111] border-gray-800 text-white hover:border-gray-600 hover:bg-[#151515]'
                  }`}
                >
                  <span className="font-mono text-gray-600 mr-2 text-xs">{String.fromCharCode(65 + i)}</span>
                  {opt}
                  {isCorrectOpt && <span className="float-right">✓</span>}
                  {isWrongOpt && <span className="float-right">✗</span>}
                </motion.button>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Feedback overlay for wrong answers — shows explanation briefly */}
      <AnimatePresence>
        {feedback && feedback.type === 'wrong' && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            className="mt-4 bg-red-950/40 border border-red-500/20 rounded-xl p-4"
          >
            <div className="text-xs font-bold text-red-400 mb-2">📖 Quick Study</div>
            <p className="text-gray-300 text-xs leading-relaxed">{questions[idx]?.explanation}</p>
          </motion.div>
        )}
        {feedback && feedback.type === 'correct' && feedback.combo >= 3 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="fixed top-6 right-6 bg-amber-500 text-black font-black px-4 py-2 rounded-xl text-sm z-50"
          >
            🔥 {feedback.combo}x COMBO!
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

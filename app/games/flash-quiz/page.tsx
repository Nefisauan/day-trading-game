'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import { QUIZ_QUESTIONS } from '@/data/quiz-questions';
import { addXP, addFlashQuizScore, getStats } from '@/lib/storage';

function shuffle<T>(arr: T[]): T[] {
  return [...arr].sort(() => Math.random() - 0.5);
}

const DURATION = 60;

export default function FlashQuizPage() {
  const [started, setStarted] = useState(false);
  const [questions] = useState(() => shuffle(QUIZ_QUESTIONS));
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(DURATION);
  const [selected, setSelected] = useState<number | null>(null);
  const [done, setDone] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [leaderboard, setLeaderboard] = useState<Array<{ score: number; date: string }>>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    if (started && !done) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            clearInterval(timerRef.current!);
            finishGame(score);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [started, done]);

  function finishGame(finalScore: number) {
    setDone(true);
    addFlashQuizScore(finalScore);
    addXP(finalScore);
    const stats = getStats();
    setLeaderboard(stats.flashQuizLeaderboard);
  }

  function handleSelect(optIdx: number) {
    if (selected !== null || done) return;
    setSelected(optIdx);
    const correct = optIdx === questions[idx].correct;
    setFeedback(correct ? 'correct' : 'wrong');

    if (correct) {
      setScore(prev => prev + 10);
    }

    setTimeout(() => {
      setSelected(null);
      setFeedback(null);
      if (idx + 1 >= questions.length) {
        finishGame(score + (correct ? 10 : 0));
      } else {
        setIdx(prev => prev + 1);
      }
    }, 400);
  }

  const q = questions[idx];
  const timerPct = (timeLeft / DURATION) * 100;

  if (!started) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="text-center max-w-md">
          <div className="text-6xl mb-4">⚡</div>
          <h2 className="text-3xl font-black text-white mb-2">Flash Quiz</h2>
          <p className="text-gray-400 mb-2">60 seconds. Rapid fire. No second guessing.</p>
          <p className="text-gray-500 text-sm mb-8">10 XP per correct answer. Wrong answers cost you time.</p>
          <div className="bg-[#111] border border-gray-800 rounded-xl p-4 mb-6 text-left">
            <div className="text-xs text-gray-500 mb-2 font-semibold">TOPICS COVERED</div>
            {['ICT Concepts', 'Price Action', 'Technical Analysis', 'Risk Management', 'Psychology'].map(t => (
              <div key={t} className="text-sm text-gray-400 py-1">• {t}</div>
            ))}
          </div>
          <button
            onClick={() => setStarted(true)}
            className="px-8 py-4 bg-[#00ff88] text-black font-black text-lg rounded-xl hover:bg-[#00e87a] transition-colors w-full"
          >
            START ⚡
          </button>
          <a href="/" className="block mt-3 text-sm text-gray-500 hover:text-gray-300 transition-colors">← Back to games</a>
        </motion.div>
      </div>
    );
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md w-full">
          <div className="text-6xl mb-4">⚡</div>
          <h2 className="text-3xl font-black text-white mb-1">Time&apos;s Up!</h2>
          <div className="text-6xl font-black text-[#00ff88] font-mono my-6">{score}</div>
          <p className="text-gray-400 text-sm mb-6">+{score} XP added to your total</p>

          {leaderboard.length > 0 && (
            <div className="bg-[#111] border border-gray-800 rounded-xl p-4 mb-6 text-left">
              <div className="text-xs text-amber-400 font-bold mb-3">🏆 PERSONAL BEST</div>
              {leaderboard.map((entry, i) => (
                <div key={i} className={`flex justify-between items-center py-1.5 text-sm ${i === 0 ? 'text-[#00ff88]' : 'text-gray-400'}`}>
                  <span className="font-mono">{i + 1}. {entry.date}</span>
                  <span className="font-bold font-mono">{entry.score}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex gap-3">
            <button
              onClick={() => { setStarted(false); setScore(0); setIdx(0); setTimeLeft(DURATION); setDone(false); }}
              className="flex-1 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors"
            >
              Play Again
            </button>
            <a href="/" className="flex-1 py-3 bg-gray-800 text-white font-bold rounded-xl hover:bg-gray-700 transition-colors text-center">
              ← Home
            </a>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 max-w-2xl mx-auto">
      <GameHeader title="Flash Quiz" description="60 second blitz — all topics" icon="⚡" score={score} />

      {/* Timer bar */}
      <div className="mb-6">
        <div className="flex justify-between text-sm mb-1.5">
          <span className={`font-mono font-bold text-lg ${timeLeft <= 10 ? 'text-red-400' : timeLeft <= 20 ? 'text-amber-400' : 'text-[#00ff88]'}`}>
            {timeLeft}s
          </span>
          <span className="text-gray-500 text-xs">{idx + 1} answered</span>
        </div>
        <div className="h-2 bg-gray-800 rounded-full overflow-hidden">
          <motion.div
            className={`h-full rounded-full transition-colors ${timeLeft <= 10 ? 'bg-red-500' : timeLeft <= 20 ? 'bg-amber-500' : 'bg-[#00ff88]'}`}
            style={{ width: `${timerPct}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Category badge */}
      <div className="flex items-center gap-2 mb-3">
        <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${
          q.category === 'ict' ? 'text-purple-400 border-purple-400/30 bg-purple-400/5' :
          q.category === 'price-action' ? 'text-blue-400 border-blue-400/30 bg-blue-400/5' :
          q.category === 'technical' ? 'text-cyan-400 border-cyan-400/30 bg-cyan-400/5' :
          q.category === 'risk' ? 'text-amber-400 border-amber-400/30 bg-amber-400/5' :
          'text-pink-400 border-pink-400/30 bg-pink-400/5'
        }`}>
          {q.category === 'ict' ? 'ICT' : q.category === 'price-action' ? 'Price Action' : q.category === 'technical' ? 'Technical' : q.category === 'risk' ? 'Risk' : 'Psychology'}
        </span>
        <span className={`text-xs ${q.difficulty === 'easy' ? 'text-green-400' : q.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
          {q.difficulty}
        </span>
      </div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={idx}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.15 }}
        >
          <p className="text-white font-semibold text-base leading-relaxed mb-5">{q.question}</p>

          <div className="space-y-2.5">
            {q.options.map((opt, i) => (
              <motion.button
                key={i}
                whileTap={{ scale: 0.98 }}
                onClick={() => handleSelect(i)}
                className={`w-full text-left py-3.5 px-4 rounded-xl border text-sm font-medium transition-all ${
                  selected !== null
                    ? i === q.correct
                      ? 'bg-green-950/60 border-green-500/50 text-green-400'
                      : selected === i && i !== q.correct
                      ? 'bg-red-950/60 border-red-500/50 text-red-400'
                      : 'bg-gray-900/20 border-gray-800 text-gray-600'
                    : 'bg-gray-900 border-gray-700 text-white hover:border-gray-500 hover:bg-gray-800'
                }`}
              >
                <span className="font-mono text-gray-600 mr-2">{String.fromCharCode(65 + i)}.</span>
                {opt}
              </motion.button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Feedback flash */}
      <AnimatePresence>
        {feedback && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className={`fixed top-6 right-6 text-2xl font-black px-4 py-2 rounded-xl ${
              feedback === 'correct' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'
            }`}
          >
            {feedback === 'correct' ? '+10 ✓' : '✗'}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

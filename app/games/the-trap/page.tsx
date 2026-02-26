'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import ExplainerPanel from '@/components/ExplainerPanel';
import { updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

interface TrapScenario {
  id: string;
  title: string;
  setup: string;
  priceContext: string;
  whyObvious: string;
  isATrap: boolean;
  trapDirection?: 'bull_trap' | 'bear_trap';
  trapExplanation: string;
  ictConcept: string;
  difficulty: 'medium' | 'hard';
}

const TRAPS: TrapScenario[] = [
  {
    id: 't1',
    title: 'The Perfect Breakout',
    setup: 'NQ has been consolidating between 17,900-18,000 for 2 hours. Price just broke ABOVE 18,000 with a large green candle. The breakout looks clean, volume is decent, and 18,000 is a big round number resistance that just got taken out.',
    priceContext: 'Price: 18,015 | Prior range: 17,900-18,000 | Breakout candle: +22pts',
    whyObvious: '"Classic resistance breakout. 18,000 was the ceiling. Now it\'s the floor. Long and ride to 18,100."',
    isATrap: true,
    trapDirection: 'bull_trap',
    trapExplanation: 'BULL TRAP. The 18,000 level held 3 times — which means massive Buy-Side Liquidity sat just above it. Smart money just swept all that BSL (buy-stop orders above 18,000) to fill their SHORT positions. That "breakout" candle was the liquidity grab. Price will now reverse back below 18,000 and trap all the breakout longs. The correct play is SHORT on the rejection back below 18,000, not long on the break.',
    ictConcept: 'BSL Sweep / Judas Candle',
    difficulty: 'medium',
  },
  {
    id: 't2',
    title: 'The Breakdown Cascade',
    setup: 'ES has been dropping all morning. It just broke below the major 4,700 support that\'s held for 3 sessions. Everyone is talking about the breakdown. RSI is oversold. News is bearish. Short sellers are piling in.',
    priceContext: 'ES: 4,695 | Support broken: 4,700 | Drop from AM high: -65 points',
    whyObvious: '"Support broken, trend is down, macro bearish. Short and target 4,660."',
    isATrap: true,
    trapDirection: 'bear_trap',
    trapExplanation: 'BEAR TRAP. Three sessions of bouncing at 4,700 = three sessions of Sell-Side Liquidity building below it (stops from longs + sell-stop orders). Smart money just swept ALL that SSL below 4,700, triggering a cascade of sell orders. They absorbed every short trade placed at the "breakdown." Now they\'re long. Price will violently reverse upward — a short squeeze — trapping every bear who shorted the breakdown. The correct play: wait for the reversal candle, then LONG.',
    ictConcept: 'SSL Sweep / Bear Trap',
    difficulty: 'medium',
  },
  {
    id: 't3',
    title: 'The NY Open Surge',
    setup: 'It\'s 9:31 AM ET on NQ. First minute of the NY session. A massive green candle takes price up 40 points through the premarket high. Every retail trader\'s alert is going off. The opening bell surge is "real."',
    priceContext: 'NQ: +40pts in first minute | Broke premarket high | Fast, aggressive',
    whyObvious: '"NY open breakout! Market makers are buying! Jump in long!"',
    isATrap: true,
    trapDirection: 'bull_trap',
    trapExplanation: 'CLASSIC JUDAS SWING. The first move of the NY session frequently traps retail in the wrong direction. That surge above the premarket high swept the BSL (buy-stops above premarket high), and now smart money is reversing to short. The "Judas Swing" is named because it BETRAYS you. Rule: never chase the first 5-10 minutes of the NY open. Wait for the direction to reveal itself around 9:45-10:00 AM.',
    ictConcept: 'Judas Swing / NY Session Open',
    difficulty: 'hard',
  },
  {
    id: 't4',
    title: 'The Clean Rejection',
    setup: 'NQ hits a prior swing high at 18,200 with a perfect bearish shooting star candle. It\'s at resistance, the candle looks textbook, and price starts dropping slightly. This is a "clean" short setup at resistance.',
    priceContext: 'NQ: 18,200 | Shooting star wick: 18,248 | Setup looks perfect | 3 traders in your chat called it',
    whyObvious: '"Textbook shooting star at resistance. Short below the low of the candle."',
    isATrap: false,
    trapExplanation: 'This one is NOT a trap — it\'s a legitimate setup! The shooting star at 18,200 swept BSL (the wick to 18,248 grabbed all buy-stops above the swing high), then rejected. The sweep + rejection is confirmation. SHORT below the candle low with stop above the wick high (18,248). Target: previous swing low. This is exactly how to use shooting stars with ICT liquidity concepts. The "three traders called it" part is irrelevant — the structure confirms it.',
    ictConcept: 'BSL Sweep + Bearish Rejection — REAL TRADE',
    difficulty: 'hard',
  },
  {
    id: 't5',
    title: 'The London Reversal',
    setup: 'London open (2:15 AM EST). NQ has been selling off during the Asia session, down 80 points. London opens with a continuation candle — another 30 point drop. Bears feel confident. This looks like "London confirming the Asia selloff."',
    priceContext: 'Asia session: -80pts | London open: first candle -30pts | Total drop: 110pts | Everyone bearish',
    whyObvious: '"Bears are in control. London is confirming. Short and target 200 more points down."',
    isATrap: true,
    trapDirection: 'bear_trap',
    trapExplanation: 'LONDON JUDAS SWING to the downside. That "confirmation" candle swept the SSL from the Asia session. London frequently creates a false move — going the opposite direction of the true London trend. After sweeping Asian lows, smart money reverses LONG for the true London direction move upward. This is especially common after a large Asia range. The 110-point drop created massive SSL — now it\'s fuel for a long squeeze reversal.',
    ictConcept: 'London Open Judas Swing (Bearish)',
    difficulty: 'hard',
  },
];

export default function TheTrapPage() {
  const [idx, setIdx] = useState(0);
  const [answer, setAnswer] = useState<'trap' | 'real' | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [done, setDone] = useState(false);

  const scenario = TRAPS[idx];

  function handleAnswer(choice: 'trap' | 'real') {
    if (answer !== null) return;
    setAnswer(choice);
    const correct = choice === (scenario.isATrap ? 'trap' : 'real');
    const stats = updateStreak(correct);
    setStreak(stats.streak);
    if (correct) {
      const xp = calculateXP(scenario.difficulty, true, stats.streak - 1);
      addXP(xp);
      setXpGained(xp);
      setScore(prev => prev + xp);
    }
  }

  function handleNext() {
    if (idx + 1 >= TRAPS.length) {
      updateGameScore('the-trap', score);
      setDone(true);
    } else {
      setIdx(prev => prev + 1);
      setAnswer(null);
      setXpGained(0);
    }
  }

  if (done) {
    return (
      <div className="min-h-screen bg-[#0a0a0a] flex items-center justify-center p-4">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="text-center max-w-md">
          <div className="text-6xl mb-4">🪤</div>
          <h2 className="text-3xl font-black text-white mb-2">The Trap — Complete!</h2>
          <p className="text-gray-400 text-sm mb-6">You survived the traps. Most retail traders don&apos;t.</p>
          <div className="text-5xl font-black text-[#00ff88] font-mono mb-8">{score} XP</div>
          <div className="flex gap-3 justify-center">
            <button onClick={() => { setIdx(0); setScore(0); setDone(false); setAnswer(null); }} className="px-6 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors">Try Again</button>
            <a href="/" className="px-6 py-3 bg-gray-800 text-white font-bold rounded-xl hover:bg-gray-700 transition-colors">← Home</a>
          </div>
        </motion.div>
      </div>
    );
  }

  const correct = answer !== null ? answer === (scenario.isATrap ? 'trap' : 'real') : null;

  return (
    <div className="min-h-screen bg-[#0a0a0a] p-4 max-w-2xl mx-auto">
      <GameHeader title="The Trap" description="Trap or real setup? Think like an institution." icon="🪤" score={score} />

      <div className="flex gap-2 mb-5">
        {TRAPS.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-amber-500/50' : 'bg-gray-800'}`} />
        ))}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className={`text-xs ${scenario.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>{scenario.difficulty}</span>
        <span className="text-gray-700">|</span>
        <span className="text-gray-500 text-xs">{idx + 1} / {TRAPS.length}</span>
      </div>

      {/* Warning banner */}
      <div className="bg-amber-950/30 border border-amber-500/20 rounded-xl p-3 mb-4 flex items-center gap-2">
        <span>⚠️</span>
        <p className="text-amber-400/80 text-xs">The "obvious" trade is often the wrong one. Think critically.</p>
      </div>

      {/* Scenario card */}
      <div className="bg-[#111] border border-gray-800 rounded-xl p-5 mb-4">
        <h3 className="text-white font-bold text-base mb-3">{scenario.title}</h3>
        <p className="text-gray-300 text-sm leading-relaxed mb-4">{scenario.setup}</p>
        <div className="bg-[#0a0a0a] rounded-lg p-3 font-mono text-xs text-[#00ff88] border border-gray-800 mb-3">
          {scenario.priceContext}
        </div>
        <div className="bg-blue-950/20 border border-blue-500/20 rounded-lg p-3">
          <p className="text-blue-300/80 text-xs italic">{scenario.whyObvious}</p>
        </div>
      </div>

      {answer === null && (
        <div className="space-y-3">
          <p className="text-gray-400 text-sm text-center mb-2">Is this setup a TRAP or a REAL trade?</p>
          <div className="grid grid-cols-2 gap-3">
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleAnswer('trap')}
              className="py-5 rounded-xl bg-red-950/40 border border-red-500/30 text-red-400 font-black text-lg hover:bg-red-950/70 hover:border-red-500/60 transition-all"
            >
              🪤 IT&apos;S A TRAP
            </motion.button>
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => handleAnswer('real')}
              className="py-5 rounded-xl bg-green-950/40 border border-green-500/30 text-green-400 font-black text-lg hover:bg-green-950/70 hover:border-green-500/60 transition-all"
            >
              ✅ REAL SETUP
            </motion.button>
          </div>
        </div>
      )}

      <AnimatePresence>
        {answer !== null && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <div className={`rounded-xl border p-5 mb-4 ${correct ? 'bg-green-950/40 border-green-500/30' : 'bg-red-950/40 border-red-500/30'}`}>
              <div className="flex items-center gap-3 mb-3">
                <span className="text-3xl">{correct ? '✅' : '🪤'}</span>
                <div>
                  <div className={`font-bold text-lg ${correct ? 'text-green-400' : 'text-red-400'}`}>
                    {correct ? 'You spotted it!' : scenario.isATrap ? 'You got trapped!' : 'That was actually a real setup!'}
                  </div>
                  {xpGained > 0 && <div className="text-sm text-[#00ff88] font-mono font-bold">+{xpGained} XP {streak >= 3 ? `🔥 ${streak} streak!` : ''}</div>}
                </div>
              </div>
              <p className="text-gray-300 text-sm leading-relaxed border-t border-white/10 pt-3">
                {scenario.trapExplanation}
              </p>
            </div>
            <ExplainerPanel
              title={`Concept: ${scenario.ictConcept}`}
              content="Every trap is engineered to take your money. Smart money needs your stop orders as liquidity. When a setup looks 'obvious,' ask: whose stops are being grabbed? Who benefits from this move?"
              tip="Rule of thumb: if EVERYONE in the chat agrees on a direction, that's usually where the trap is."
            />
            <button
              onClick={handleNext}
              className="w-full mt-4 py-3 bg-[#00ff88] text-black font-bold rounded-xl hover:bg-[#00e87a] transition-colors"
            >
              Next Scenario →
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

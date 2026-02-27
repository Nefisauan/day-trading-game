'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import ResultOverlay from '@/components/ResultOverlay';
import ExplainerPanel from '@/components/ExplainerPanel';
import { updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

interface DisplacementScenario {
  id: string;
  stage: 1 | 2;
  title: string;
  context: string;
  priceAction: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const SCENARIOS: DisplacementScenario[] = [
  {
    id: 'dp1',
    stage: 1,
    title: 'Spot the Displacement',
    context: 'NQ 5m: Price has been oscillating in a 40-point range. Then suddenly 3 candles each close near their highs moving +80 points total.',
    priceAction: 'C1: +4pts (normal)\nC2: +3pts (normal)\nC3: +6pts (normal)\n--- Something changes ---\nC4: +28pts (large green, closes at high)\nC5: +26pts (large green, closes at high)\nC6: +24pts (large green, closes near high)',
    question: 'Where is the displacement?',
    options: [
      'Candles 1-3 — the prior range movement',
      'Candles 4-6 — the aggressive 3-candle +78pt impulsive move',
      'Between C3 and C4 — the gap between them',
      'After C6 — anything that comes next',
    ],
    correct: 1,
    explanation: 'Displacement = Candles 4-6. Displacement is an aggressive, impulsive move (usually 1-3 large candles) that moves price significantly and decisively. The key: each candle closes near its high/low showing total control by one side. This move leaves a Fair Value Gap between C3 and C6, and signals strong institutional participation. Price will likely return to fill the FVG.',
    difficulty: 'easy',
  },
  {
    id: 'dp2',
    stage: 2,
    title: 'FVG Fill Prediction',
    context: 'After the bullish displacement identified above (+78pts in 3 candles), there\'s a Fair Value Gap between 18,050 (C4 open area) and 18,020 (C3 high).',
    priceAction: 'Bullish displacement: 17,970 → 18,048\nFVG zone: 18,020 - 18,040\nCurrent price: 18,055 (just above FVG)',
    question: 'Price starts retracing toward the FVG. What do you expect?',
    options: [
      'Price will blast through the FVG without stopping',
      'Price will enter the FVG (18,020-18,040), show a bullish reaction, and potentially resume upward',
      'Price will fill the FVG then definitely continue lower',
      'FVGs from displacements are different — they don\'t get filled',
    ],
    correct: 1,
    explanation: 'The FVG created by displacement is a high-probability support zone. Price is "drawn back" to fill the imbalance. When it enters the 18,020-18,040 zone, watch for: (1) a bullish rejection candle, (2) a reduction in bearish momentum, or (3) a quick wick through and recovery. Entry: on bullish reaction within FVG. Stop: below the FVG low (18,015 area). Target: continuation above the displacement high.',
    difficulty: 'medium',
  },
  {
    id: 'dp3',
    stage: 1,
    title: 'Bearish Displacement + FVG',
    context: 'ES 15m: After touching the prior day high, 2 large bearish candles drop 45 points each = total 90-point drop in 2 candles.',
    priceAction: 'Prior day high: 4,780\nC1 (bearish): 4,778 → 4,733 (-45pts, closes at low)\nC2 (bearish): 4,730 → 4,688 (-42pts, closes at low)\nFVG between: 4,778 (C0 low) and 4,688 (C2 high)?',
    question: 'A bearish FVG forms between the pre-displacement candle low and displacement C2 high. When price retraces into this zone, what\'s the play?',
    options: [
      'Long — the move is overdone, it will reverse',
      'Short — the FVG is a bearish resistance zone; enter short on retrace into it',
      'No trade — too volatile',
      'Buy the breakout if price breaks below 4,688',
    ],
    correct: 1,
    explanation: 'Bearish displacement creates a bearish FVG — a resistance zone on retracements. When price returns to fill the gap, it\'s a short entry. The FVG (gap zone) marks where institutions sold aggressively. They placed more sell orders there. SHORT on entry into the FVG, stop above the FVG top, target new lows below the displacement low. This is the complete ICT bearish model.',
    difficulty: 'medium',
  },
  {
    id: 'dp4',
    stage: 2,
    title: 'The Model — Full Setup',
    context: 'Complete ICT displacement model in play on NQ 5m during NY AM session.',
    priceAction: 'Context: NQ daily is bullish (HTF bias = long)\n9:35 AM: Judas Swing DOWN (false drop, -35pts)\n9:42 AM: SSL swept at previous day low\n9:44 AM: BULLISH DISPLACEMENT: 3 candles +95pts total\n  → FVG created: 18,080 - 18,105\n9:55 AM: Price retraces to 18,092 (inside FVG)\n9:56 AM: Bullish pin bar at 18,088\nCurrent: 18,090',
    question: 'This is the complete ICT model. What is the optimal entry?',
    options: [
      'Chase the move — enter long at market at 18,145',
      'Enter long at the FVG (18,088-18,105), stop below the FVG low (18,075), target BSL above (PDH / equal highs)',
      'Wait for price to return to 9:35 AM low before entering',
      'Short into the displacement — it\'s overextended',
    ],
    correct: 1,
    explanation: 'This is the complete setup: HTF bias (daily bullish) → Session open (NY AM) → Judas Swing (false move down sweeping SSL) → Bullish displacement → FVG mitigation. The entry is IN the FVG with stop just below it. Every element confirms: macro bias, session timing, liquidity sweep, displacement, and FVG as entry. This is ICT\'s premium entry model. Tight stop (~17pts), large target (BSL above = PDH, ~60-80+ pts). Excellent R:R.',
    difficulty: 'hard',
  },
  {
    id: 'dp5',
    stage: 1,
    title: 'Failed Displacement',
    context: 'NQ: 2 large bullish candles move +60pts. Then the very next candle is a bearish engulfing that wipes out BOTH displacement candles in one move.',
    priceAction: 'C1 bull: +30pts (displacement)\nC2 bull: +30pts (displacement)\nTotal displacement: +60pts\nC3: BEARISH ENGULFING — drops 65pts, closing below C1 open',
    question: 'The displacement was "failed" or "invalidated." What does this tell you?',
    options: [
      'Still valid — displacements always recover',
      'The bulls lacked conviction — the move was a BSL sweep/manipulation, not genuine displacement. Bears in control. Consider short.',
      'Enter long — the engulfing is just a stop hunt',
      'The FVG from C1-C2 is now even stronger support',
    ],
    correct: 1,
    explanation: 'A failed displacement (C3 engulfing all of C1+C2) tells you the initial "displacement" was actually a LIQUIDITY SWEEP of BSL — not genuine institutional buying. The bears used that bullish spike to fill their shorts at better prices. Now C3\'s engulfing IS the true bearish displacement. The FVG between the top of the range and C3\'s close is now a BEARISH FVG. Bearish setup.',
    difficulty: 'hard',
  },
];

export default function DisplacementGamePage() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [done, setDone] = useState(false);

  const scenario = SCENARIOS[idx];

  function handleAnswer(optIdx: number) {
    if (selected !== null) return;
    setSelected(optIdx);
    const correct = optIdx === scenario.correct;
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
    if (idx + 1 >= SCENARIOS.length) {
      updateGameScore('displacement', score);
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
          <div className="text-6xl mb-4">🔍</div>
          <h2 className="text-3xl font-black text-white mb-2">Displacement Detective — Done!</h2>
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
      <GameHeader title="Displacement Detective" description="Spot the impulse → find the FVG → predict the fill" icon="🔍" score={score} />

      <div className="flex gap-2 mb-5">
        {SCENARIOS.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-[#00ff88]/50' : 'bg-gray-800'}`} />
        ))}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className={`text-xs px-2 py-0.5 rounded-full border font-bold ${scenario.stage === 1 ? 'text-blue-400 border-blue-400/30' : 'text-purple-400 border-purple-400/30'}`}>
          Stage {scenario.stage}: {scenario.stage === 1 ? 'Find Displacement' : 'Predict FVG'}
        </span>
        <span className={`text-xs ${scenario.difficulty === 'easy' ? 'text-green-400' : scenario.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
          {scenario.difficulty} • {idx + 1}/{SCENARIOS.length}
        </span>
      </div>

      <div className="bg-[#111] border border-gray-800 rounded-xl p-4 mb-4">
        <h3 className="text-white font-semibold text-sm mb-2">{scenario.title}</h3>
        <p className="text-gray-400 text-sm mb-3">{scenario.context}</p>
        <div className="bg-[#0a0a0a] border border-gray-800 rounded-lg p-3 font-mono text-xs text-[#00ff88] whitespace-pre-line">
          {scenario.priceAction}
        </div>
      </div>

      <p className="text-white font-semibold text-sm mb-4">{scenario.question}</p>

      <div className="space-y-2.5 mb-4">
        {scenario.options.map((opt, i) => {
          const isSelected = selected === i;
          const isCorrect = selected !== null && i === scenario.correct;
          const isWrong = isSelected && i !== scenario.correct;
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
              <span className="font-mono text-gray-600 mr-2">{String.fromCharCode(65 + i)}.</span>
              {opt}
              {isCorrect && ' ✅'}
              {isWrong && ' ❌'}
            </motion.button>
          );
        })}
      </div>

      {selected !== null && (
        <ResultOverlay
          show={true}
          correct={selected === scenario.correct}
          xpGained={xpGained}
          streak={streak}
          explanation={scenario.explanation}
          concept={`Stage ${scenario.stage}: ${scenario.stage === 1 ? 'Displacement' : 'FVG Fill'}`}
          whatToLookFor={scenario.stage === 1 ? [
            '3 consecutive large candles closing near their highs/lows = displacement',
            'Each candle should show directional conviction — small wicks, big bodies',
            'Volume typically spikes during displacement',
            'A FVG is almost always left behind — mark it immediately',
          ] : [
            'Price retraces into the FVG created by the displacement',
            'Watch for a rejection candle inside the FVG (pin bar, engulfing)',
            'Best entry: 50% of the FVG (Consequent Encroachment)',
            'Stop: just outside the far edge of the FVG',
          ]}
          proTip={scenario.stage === 1
            ? 'When you spot displacement, immediately draw a box from C1 high to C3 low (bullish). That box is your FVG entry zone.'
            : 'The FVG fill trade has the best R:R in ICT — tight stop inside the zone, large target at the prior high/low.'
          }
          onNext={handleNext}
        />
      )}
    </div>
  );
}

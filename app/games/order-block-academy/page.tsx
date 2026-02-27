'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import ResultOverlay from '@/components/ResultOverlay';
import ExplainerPanel from '@/components/ExplainerPanel';
import { updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

interface OBScenario {
  id: string;
  title: string;
  context: string;
  priceAction: string;
  question: string;
  options: string[];
  correct: number;
  explanation: string;
  obType: 'bullish' | 'bearish';
  difficulty: 'easy' | 'medium' | 'hard';
}

const SCENARIOS: OBScenario[] = [
  {
    id: 'ob1',
    title: 'Find the Bullish Order Block',
    context: 'NQ 5m: Price was ranging between 17,900 and 17,940. Then a series of large green candles exploded upward to 18,100 in just 4 candles.',
    priceAction: 'Candle A: Open 17,935 / Close 17,922 (bearish, -13pts)\nCandle B: Open 17,915 / Close 17,905 (bearish, -10pts)\nCandle C: Open 17,908 / Close 17,960 (bullish, +52pts) ← Start of impulse\nCandle D: Open 17,965 / Close 18,030 (bullish, +65pts)\nCandle E: Open 18,035 / Close 18,100 (bullish, +65pts)',
    question: 'Which candle is the Bullish Order Block?',
    options: [
      'Candle A — it\'s bearish and came before the move',
      'Candle B — it\'s the LAST bearish candle before the bullish impulse',
      'Candle C — it\'s the first bullish candle of the impulse',
      'Candle D — it has the largest body',
    ],
    correct: 1,
    explanation: 'The Bullish Order Block is Candle B — the LAST BEARISH candle before the impulsive move up. Institutions placed their buy orders here (hidden in that bearish candle). When price returns to the OB zone (17,905 - 17,915), it\'s a high-probability long entry. The OB represents where smart money was positioning.',
    obType: 'bullish',
    difficulty: 'easy',
  },
  {
    id: 'ob2',
    title: 'Identify the Bearish Order Block',
    context: 'ES 15m: Price was rallying steadily. Then suddenly a waterfall decline began — 4 bearish candles in a row, dropping 50 points.',
    priceAction: 'Candle 1: Open 4,720 / Close 4,728 (bullish, +8pts)\nCandle 2: Open 4,730 / Close 4,736 (bullish, +6pts) ← Last bullish before drop\nCandle 3: Open 4,736 / Close 4,718 (bearish, -18pts) ← Impulse start\nCandle 4: Open 4,715 / Close 4,695 (bearish, -20pts)\nCandle 5: Open 4,690 / Close 4,672 (bearish, -18pts)',
    question: 'Where is the Bearish Order Block?',
    options: [
      'Candle 1 — it\'s the start of the prior rally',
      'Candle 2 — the LAST BULLISH candle before the bearish impulse',
      'Candle 3 — the first bearish candle with the most momentum',
      'Between Candle 4 and 5 — the midpoint of the drop',
    ],
    correct: 1,
    explanation: 'Candle 2 is the Bearish OB — the LAST BULLISH candle before the impulsive decline. Institutions placed sell orders here. When price rallies back to the 4,730-4,736 zone, it\'s a high-probability short entry. Sellers will defend this OB. Use the OB high as your stop-loss placement.',
    obType: 'bearish',
    difficulty: 'easy',
  },
  {
    id: 'ob3',
    title: 'OB + FVG Confluence',
    context: 'NQ 5m: After a bearish displacement of 150 points, there\'s a Fair Value Gap (FVG) overlapping with the Order Block zone.',
    priceAction: 'Pre-impulse range: 18,200 - 18,240\nLast bullish candle (OB): High 18,238, Low 18,215, Close 18,235\nFirst impulse candle: Open 18,235, Close 18,190 (High: 18,240, Low: 18,188)\nSecond impulse candle: Open 18,185, Close 18,100 (High: 18,190, Low: 18,095)\n→ FVG: Between 18,240 (candle 1 low) and 18,188 (candle 3 high) = no, between prev candle high and impulse candle 3 high\n→ OB: 18,215 - 18,238',
    question: 'When price retraces into the 18,215-18,238 zone, this represents:',
    options: [
      'A buying opportunity — this is support',
      'A high-probability short entry — OB + FVG confluence at a former resistance level',
      'No trade zone — too much noise',
      'A breakout entry long above 18,238',
    ],
    correct: 1,
    explanation: 'The 18,215-18,238 zone is where the Bearish OB and the FVG overlap — this is peak confluence. When price returns here, you have: (1) the institutional sell order zone, (2) the imbalance magnet filling, and (3) the former resistance now acting as resistance again. Short with stop above 18,240. This is the ICT model: Displacement → FVG/OB → Short.',
    obType: 'bearish',
    difficulty: 'medium',
  },
  {
    id: 'ob4',
    title: 'Mitigated vs Unmitigated OB',
    context: 'ES 15m: You\'re tracking a bullish OB from 3 hours ago. Price has since rallied 80 points and is now pulling back.',
    priceAction: 'Bullish OB (3 hours ago): 4,690 - 4,702\nSubsequent rally: 4,702 → 4,785\nCurrent retracement: 4,785 → 4,698\n→ Price has dipped into the OB zone (4,690-4,702)',
    question: 'Price enters the OB at 4,698. What does "mitigation" mean here?',
    options: [
      'Price closing below the OB low means the OB is broken and invalid',
      'Price touching or wicking into the OB = mitigation. The OB has served its purpose and may not hold again',
      'Mitigation means you should double your position size',
      'An OB is never "used up" — it\'s valid forever',
    ],
    correct: 1,
    explanation: 'Mitigation means the OB has been tested. Once price returns to an OB, it "activates" — if it holds, great entry. But once mitigated (price traded through and continued in the original direction), the OB is considered used. A second visit is weaker. An unmitigated OB (price has never returned) is the strongest. Always track which OBs are fresh vs mitigated.',
    obType: 'bullish',
    difficulty: 'medium',
  },
  {
    id: 'ob5',
    title: 'The Breaker Block',
    context: 'NQ 5m: A bullish OB at 17,850-17,870 held twice during a prior uptrend. Now price has broken BELOW the OB and structure has shifted bearish.',
    priceAction: 'Original Bullish OB: 17,850 - 17,870 (held twice)\nStructure break: Price dropped through 17,850 with a strong bearish candle\nCurrent: Price is at 17,780, now attempting to rally back to 17,850-17,870',
    question: 'What has the bullish OB at 17,850-17,870 become?',
    options: [
      'Still a bullish OB — it just needs more time',
      'A Breaker Block — the failed bullish OB now acts as bearish resistance',
      'Irrelevant — OBs that fail are deleted from analysis',
      'A fair value gap',
    ],
    correct: 1,
    explanation: 'When a bullish OB fails (price breaks below it), it becomes a Breaker Block — resistance now. The institutional orders that were long from that OB are now trapped and will sell when price returns, looking to exit at breakeven. This creates a high-conviction resistance zone. A rally into 17,850-17,870 is a strong short entry. Breaker Blocks are some of the most reliable levels in ICT.',
    obType: 'bearish',
    difficulty: 'hard',
  },
  {
    id: 'ob6',
    title: 'Refined OB Entry',
    context: 'You found a bullish OB at 4,710-4,725 on the 15-min chart. Price is retracing into it. You want to refine your entry.',
    priceAction: '15m Bullish OB zone: 4,710 - 4,725\nOn the 5m chart within this zone:\n- 5m bearish OB at 4,718-4,722 (last bearish before small bounce)\n- 5m FVG between 4,714 - 4,718\nCurrent price: 4,720 (entering the 15m OB from top)',
    question: 'To get the best entry with tightest stop within the 15m OB, where do you enter?',
    options: [
      'Immediately at 4,720 when price first enters the OB zone',
      'At the 5m bearish OB (4,718-4,722) or 5m FVG — using the lower timeframe structure within the HTF OB',
      'Wait for price to hit the bottom of the OB at 4,710 for the cheapest entry',
      'Enter at 4,725 on the first touch of the top of the OB',
    ],
    correct: 1,
    explanation: 'Entry refinement is key. Rather than entering blindly at the HTF OB top, use the LTF (5m) structure WITHIN the OB to find the optimal entry. The 5m OB or FVG within the 15m OB gives you a tighter stop (just below the 5m structure) while being positioned in the HTF draw-on-liquidity. This maximizes R:R and reduces the risk of being stopped out by noise within the zone.',
    obType: 'bullish',
    difficulty: 'hard',
  },
];

export default function OrderBlockAcademyPage() {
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
      updateGameScore('order-block', score);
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
          <div className="text-6xl mb-4">🧱</div>
          <h2 className="text-3xl font-black text-white mb-2">OB Academy Complete!</h2>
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
      <GameHeader title="Order Block Academy" description="Find where institutions placed their orders" icon="🧱" score={score} />

      {/* Progress */}
      <div className="flex gap-2 mb-5">
        {SCENARIOS.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-[#00ff88]/50' : 'bg-gray-800'}`} />
        ))}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className={`text-xs px-2 py-0.5 rounded-full border font-bold ${scenario.obType === 'bullish' ? 'text-green-400 border-green-400/30' : 'text-red-400 border-red-400/30'}`}>
          {scenario.obType === 'bullish' ? '📈 Bullish OB' : '📉 Bearish OB'}
        </span>
        <span className={`text-xs ${scenario.difficulty === 'easy' ? 'text-green-400' : scenario.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
          {scenario.difficulty} • {idx + 1}/{SCENARIOS.length}
        </span>
      </div>

      <h3 className="text-white font-bold text-base mb-3">{scenario.title}</h3>

      {/* Context */}
      <div className="bg-[#111] border border-gray-800 rounded-xl p-4 mb-4">
        <p className="text-gray-400 text-sm leading-relaxed mb-3">{scenario.context}</p>
        <div className="bg-[#0a0a0a] rounded-lg p-3 font-mono text-xs text-gray-400 whitespace-pre-line border border-gray-800">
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
          concept={`${scenario.obType === 'bullish' ? '📈 Bullish' : '📉 Bearish'} Order Block`}
          proTip={
            scenario.obType === 'bullish'
              ? 'Mark your OB with a box from the candle\'s low to high. Enter on retrace into the box. Stop below the box low.'
              : 'Mark your OB from the candle\'s low to high. Enter short on retrace into the box. Stop above the box high.'
          }
          onNext={handleNext}
        />
      )}
    </div>
  );
}

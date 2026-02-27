'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import ResultOverlay from '@/components/ResultOverlay';
import { updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

interface FVGScenario {
  id: string;
  question: string;
  candles: Array<{ label: string; open: number; high: number; low: number; close: number }>;
  hasFVG: boolean;
  fvgType?: 'bullish' | 'bearish';
  fvgZone?: string;
  options: string[];
  correct: number;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
}

const SCENARIOS: FVGScenario[] = [
  {
    id: 'fvg1',
    question: 'Do these 3 candles form a Fair Value Gap? If so, what type?',
    candles: [
      { label: 'C1', open: 100, high: 108, low: 98, close: 106 },
      { label: 'C2', open: 107, high: 130, low: 105, close: 128 },
      { label: 'C3', open: 129, high: 135, low: 112, close: 133 },
    ],
    hasFVG: true,
    fvgType: 'bullish',
    fvgZone: '108 (C1 high) to 112 (C3 low)',
    options: [
      'No FVG — the candles overlap sufficiently',
      'Bullish FVG — gap between C1 high (108) and C3 low (112)',
      'Bearish FVG — gap between C1 low and C3 high',
      'Neutral FVG — indecision pattern',
    ],
    correct: 1,
    explanation: 'Bullish FVG confirmed. Rule: C1 high (108) does NOT overlap with C3 low (112). There is an "imbalance" — price gapped through the 108-112 zone without two-sided trading. Price will likely return to fill this gap. When it does, it\'s a long entry in a bullish trend.',
    difficulty: 'easy',
  },
  {
    id: 'fvg2',
    question: 'Identify the FVG type and zone from these candles:',
    candles: [
      { label: 'C1', open: 200, high: 202, low: 190, close: 192 },
      { label: 'C2', open: 191, high: 193, low: 168, close: 170 },
      { label: 'C3', open: 169, high: 185, low: 165, close: 167 },
    ],
    hasFVG: true,
    fvgType: 'bearish',
    fvgZone: '185 (C3 high) to 190 (C1 low)',
    options: [
      'No FVG — C3 high (185) overlaps with C1 low (190) ... wait, does it?',
      'Bearish FVG — gap between C3 high (185) and C1 low (190)',
      'Bullish FVG — the drop is overdone',
      'No trade — mixed signals',
    ],
    correct: 1,
    explanation: 'Bearish FVG. Rule for bearish: C1 LOW (190) does NOT overlap with C3 HIGH (185). Gap = 185-190. Price fell so fast it left an imbalance above. In a downtrend, price often retraces back into this bearish FVG before continuing lower. The FVG is a short entry zone on the retracement.',
    difficulty: 'easy',
  },
  {
    id: 'fvg3',
    question: 'Is there an FVG here?',
    candles: [
      { label: 'C1', open: 50, high: 58, low: 48, close: 56 },
      { label: 'C2', open: 57, high: 65, low: 54, close: 63 },
      { label: 'C3', open: 64, high: 70, low: 55, close: 68 },
    ],
    hasFVG: false,
    options: [
      'Yes — bullish FVG between C1 high and C3 low',
      'No FVG — C1 high (58) DOES overlap with C3 low (55). The candles are balanced.',
      'Yes — bearish FVG in the upper wicks',
      'Yes — always an FVG on 3-candle setups',
    ],
    correct: 1,
    explanation: 'No FVG here. C1 high is 58, C3 low is 55. They OVERLAP (58 > 55 means the ranges touch). For a bullish FVG, C1 HIGH must be BELOW C3 LOW with no overlap. Here, C3 low (55) is below C1 high (58) — they share price range — so the market found fair value through this zone. No imbalance = no FVG.',
    difficulty: 'medium',
  },
  {
    id: 'fvg4',
    question: 'Price just filled a bullish FVG. What should you expect next?',
    candles: [
      { label: 'Pre-FVG', open: 400, high: 410, low: 398, close: 408 },
      { label: 'Impulse', open: 409, high: 440, low: 406, close: 438 },
      { label: 'Post-impulse', open: 439, high: 445, low: 412, close: 440 },
    ],
    hasFVG: true,
    fvgType: 'bullish',
    fvgZone: '410 to 412 (already filled)',
    options: [
      'Price will always reverse after filling — guaranteed short',
      'The FVG fill is a long entry trigger if it holds; stop below FVG low',
      'Price filling an FVG means the trend is over',
      'FVG fills are meaningless — ignore them',
    ],
    correct: 1,
    explanation: 'When price returns to fill a bullish FVG and shows signs of holding (bullish reaction, rejection candle), it\'s a long entry. The FVG (410-412) acts as support. Entry: on rejection from the FVG zone. Stop: below the FVG low (406 area). Target: continuation of the original impulse high and beyond. This is the core ICT FVG trade.',
    difficulty: 'medium',
  },
  {
    id: 'fvg5',
    question: 'What is the "Consequent Encroachment" (CE) of a bullish FVG?',
    candles: [
      { label: 'C1', open: 300, high: 310, low: 298, close: 308 },
      { label: 'C2', open: 309, high: 340, low: 306, close: 338 },
      { label: 'C3', open: 339, high: 345, low: 322, close: 340 },
    ],
    hasFVG: true,
    fvgType: 'bullish',
    fvgZone: '310 (C1 high) to 322 (C3 low) = 12pt gap',
    options: [
      'The bottom of the FVG at 310',
      'The midpoint of the FVG — (310 + 322) / 2 = 316',
      'The top of the FVG at 322',
      'The open of the impulse candle (C2 open: 309)',
    ],
    correct: 1,
    explanation: 'Consequent Encroachment (CE) is the exact 50% of the FVG. Here: FVG is 310-322 (12 points), so CE = 316. When price returns to fill the FVG, it often taps precisely the CE before bouncing. This is the most precise entry within an FVG. Place limit orders at the CE for best R:R with stop below the FVG low (298).',
    difficulty: 'hard',
  },
  {
    id: 'fvg6',
    question: 'Multiple FVGs stack in the same direction. Which should you prioritize?',
    candles: [
      { label: 'FVG1 (oldest)', open: 500, high: 508, low: 498, close: 506 },
      { label: 'Impulse 1', open: 507, high: 530, low: 504, close: 528 },
      { label: 'FVG2 (newer)', open: 529, high: 538, low: 526, close: 536 },
    ],
    hasFVG: true,
    fvgType: 'bullish',
    fvgZone: 'FVG1: 508-504 | FVG2: 538-526',
    options: [
      'FVG1 (oldest) — older levels are always stronger',
      'FVG2 (most recent/unmitigated) — the newest FVG has the most fresh institutional orders',
      'Average both FVGs together',
      'Ignore stacked FVGs — too much confluence is suspicious',
    ],
    correct: 1,
    explanation: 'The most recent, unmitigated FVG is the strongest. FVG2 (526-538) is fresher — those institutional orders haven\'t been touched yet. Price retracing into FVG2 first is the priority entry. If FVG2 fails to hold, price may reach FVG1. Each FVG "used" loses some potency. Always track which FVGs are fresh.',
    difficulty: 'hard',
  },
];

const CandleViz = ({ candles }: { candles: FVGScenario['candles'] }) => {
  const allPrices = candles.flatMap(c => [c.high, c.low]);
  const min = Math.min(...allPrices);
  const max = Math.max(...allPrices);
  const range = max - min || 1;
  const H = 160;

  const toY = (p: number) => H - ((p - min) / range) * H;

  return (
    <div className="bg-[#0d0d0d] border border-gray-800 rounded-xl p-4 mb-5">
      <svg width="100%" viewBox={`0 0 ${candles.length * 80} ${H + 30}`} className="max-h-44">
        {candles.map((c, i) => {
          const x = i * 80 + 40;
          const isGreen = c.close >= c.open;
          const color = isGreen ? '#00ff88' : '#ff3366';
          const bodyTop = toY(Math.max(c.open, c.close));
          const bodyBot = toY(Math.min(c.open, c.close));
          const bodyH = Math.max(bodyBot - bodyTop, 2);

          return (
            <g key={i}>
              {/* Wick */}
              <line x1={x} y1={toY(c.high)} x2={x} y2={toY(c.low)} stroke={color} strokeWidth="1.5" />
              {/* Body */}
              <rect x={x - 12} y={bodyTop} width={24} height={bodyH} fill={color} opacity="0.9" rx="2" />
              {/* Label */}
              <text x={x} y={H + 20} textAnchor="middle" fill="#6b7280" fontSize="11" fontFamily="monospace">{c.label}</text>
              {/* Price labels */}
              <text x={x + 16} y={toY(c.high) + 4} fill="#4b5563" fontSize="9">{c.high}</text>
              <text x={x + 16} y={toY(c.low) + 4} fill="#4b5563" fontSize="9">{c.low}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
};

export default function FVGFinderPage() {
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
      updateGameScore('fvg-finder', score);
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
          <div className="text-6xl mb-4">🕳️</div>
          <h2 className="text-3xl font-black text-white mb-2">FVG Finder Complete!</h2>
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
      <GameHeader title="FVG Finder" description="Spot Fair Value Gaps — price magnets" icon="🕳️" score={score} />

      <div className="flex gap-2 mb-5">
        {SCENARIOS.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-[#00ff88]/50' : 'bg-gray-800'}`} />
        ))}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className="text-xs text-gray-500">{idx + 1} / {SCENARIOS.length}</span>
        <span className={`text-xs ${scenario.difficulty === 'easy' ? 'text-green-400' : scenario.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>{scenario.difficulty}</span>
      </div>

      <CandleViz candles={scenario.candles} />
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
          concept={scenario.hasFVG ? `${scenario.fvgType === 'bullish' ? '📈 Bullish' : '📉 Bearish'} FVG` : 'No FVG'}
          whatToLookFor={scenario.hasFVG ? [
            'Check: does C1 high overlap with C3 low? If not → Bullish FVG',
            'Check: does C1 low overlap with C3 high? If not → Bearish FVG',
            `FVG zone: ${scenario.fvgZone ?? 'between imbalanced candles'}`,
            'Price is drawn back to fill FVGs — mark them and set alerts',
          ] : [
            'C1 high overlaps with C3 low = no gap, balanced price action',
            'All three candles share a common price range = fair value established',
            'Only count an FVG if there is a true gap with zero overlap',
          ]}
          proTip="Mark every FVG on your chart when it forms. They act as magnets. Price almost always returns to at least the 50% (CE) of the gap before continuing."
          onNext={handleNext}
        />
      )}
    </div>
  );
}

'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import ResultOverlay from '@/components/ResultOverlay';
import ExplainerPanel from '@/components/ExplainerPanel';
import { updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

interface LiqScenario {
  id: string;
  question: string;
  context: string;
  options: string[];
  correct: number;
  explanation: string;
  type: 'BSL' | 'SSL' | 'both';
  difficulty: 'easy' | 'medium' | 'hard';
  chartDescription: string;
  whatToLookFor?: string[];
  proTip?: string;
}

const SCENARIOS: LiqScenario[] = [
  {
    id: 'lq1',
    question: 'Where does Buy-Side Liquidity (BSL) sit in this scenario?',
    context: 'Price has rallied from 17,800 to 18,050 creating a series of higher highs. The most recent swing high is at 18,050, and there was a previous swing high at 17,980.',
    chartDescription: 'NQ 5m: Rally from 17800 → 17980 (SH1) → pullback → 18050 (SH2 = current level)',
    options: [
      'Below 17,800 — the swing low where bulls got in',
      'Above 18,050 — above the most recent swing high where breakout traders have buy stops',
      'At 17,900 — the midpoint between the two swing highs',
      'Exactly at 18,000 — the round number',
    ],
    correct: 1,
    explanation: 'BSL sits ABOVE the most recent swing high (18,050). Retail breakout traders place buy-stop orders above swing highs. Momentum traders enter on the break of the high. All these orders are the "liquidity" sitting above. Smart money will sweep this BSL pool before any potential reversal.',
    type: 'BSL',
    difficulty: 'easy',
    whatToLookFor: ['Swing highs = BSL magnets above', 'The most recent HH has the freshest stop cluster', 'Equal highs = even larger BSL pool'],
    proTip: 'Every swing high on the chart is a potential BSL target. The more "obvious" and respected the high, the more stops are clustered above it.',
  },
  {
    id: 'lq2',
    question: 'Where does Sell-Side Liquidity (SSL) rest?',
    context: 'ES 15m: Price consolidated between 4,680 and 4,720 for 3 hours, creating equal lows at 4,680 three separate times.',
    chartDescription: 'ES 15m: Triple equal lows at 4,680 | Range top: 4,720',
    options: [
      'Above 4,720 — above the range high',
      'At 4,700 — the midpoint of the range',
      'Just below 4,680 — below the equal lows where stops and sell-stops cluster',
      'At the open of each 15m candle',
    ],
    correct: 2,
    explanation: 'Equal lows are a massive SSL pool. Every time price bounces from the same level, traders place sell-stop orders just below it (stops for longs + breakout short sellers). Triple equal lows = 3x the liquidity. Smart money will sweep below 4,680 to grab all those stops before any potential reversal up.',
    type: 'SSL',
    difficulty: 'easy',
  },
  {
    id: 'lq3',
    question: 'This is a Tuesday on NQ. Which price levels carry the most liquidity?',
    context: 'Monday\'s high was 18,120 and Monday\'s low was 17,940. The Asian session built a range from 17,980 to 18,020.',
    chartDescription: 'Previous Day High (PDH): 18,120 | Previous Day Low (PDL): 17,940 | Asia High: 18,020 | Asia Low: 17,980',
    options: [
      'Asian session levels (18,020 and 17,980) — they\'re the most recent',
      'Round numbers like 18,000 — retail traders watch these',
      'PDH (18,120) and PDL (17,940) — major BSL and SSL from the prior day',
      'VWAP of the previous day',
    ],
    correct: 2,
    explanation: 'PDH (18,120) and PDL (17,940) are the most significant liquidity levels. Above PDH = BSL (breakout traders, stop losses from yesterday\'s shorts). Below PDL = SSL (stops from yesterday\'s longs, sell-stop breakout orders). These are the primary targets for London and NY sessions. Asia levels matter too but are secondary.',
    type: 'both',
    difficulty: 'medium',
  },
  {
    id: 'lq4',
    question: 'Price aggressively sweeps below a swing low with a large wick, then immediately recovers above it. What just happened?',
    context: 'NQ made a new low at 17,850 with a sharp wick, then 2 candles later was trading at 17,920 — well above the swept low.',
    chartDescription: 'NQ: Previous swing low 17,900 → wick to 17,850 → recovery to 17,920',
    options: [
      'Price is continuing lower — this is a bearish breakout',
      'SSL was swept — smart money grabbed the sell-side liquidity to fuel a long position',
      'The market is ranging — no directional conviction',
      'A news event caused temporary volatility',
    ],
    correct: 1,
    explanation: 'This is a textbook SSL sweep (stop hunt). The wick below the swing low triggered all the sell-stop and long stop-loss orders below 17,900. Smart money needed that sell-side liquidity to fill their long positions. The immediate recovery shows they got what they needed — the move up is now fueled by those filled orders. Look to long on the recovery.',
    type: 'SSL',
    difficulty: 'medium',
  },
  {
    id: 'lq5',
    question: 'In an established downtrend, where would you expect the MOST significant BSL pool?',
    context: 'NQ has been dropping from 19,000 over 3 days, making lower highs (LH) and lower lows (LL). The most recent LH is at 18,400.',
    chartDescription: 'NQ Downtrend: 19,000 → LH 18,700 → LL 18,200 → LH 18,400 → current: 18,100',
    options: [
      'Below the most recent LL at 18,100 — more downside expected',
      'Above the most recent LH at 18,400 — where shorts have stops and breakout longs sit',
      'At the 50% retracement of the entire move',
      'At round numbers like 18,500',
    ],
    correct: 1,
    explanation: 'In a downtrend, the most significant BSL sits above the most recent Lower High (18,400). Every short trader has a stop-loss above the LH. Every retail "breakout" buyer has a buy-stop there. Smart money periodically sweeps these BSL pools during counter-trend bounces — using those stops to build more short positions before continuing lower. This is called "raiding BSL."',
    type: 'BSL',
    difficulty: 'hard',
  },
  {
    id: 'lq6',
    question: 'What is a "liquidity void" (or imbalance) and where will price be attracted?',
    context: 'NQ drops 200 points in 3 candles from 18,200 to 18,000 on the NY open — a fast, aggressive move with almost no trading between 18,100 and 18,150.',
    chartDescription: 'NQ: 18,200 → hard drop → 18,000. Gap/FVG between 18,100 and 18,150 with almost no price acceptance',
    options: [
      'Price will never return to 18,100-18,150 — it collapsed through there',
      'Price will eventually be attracted back to 18,100-18,150 to fill the imbalance (FVG/void)',
      'The imbalance is at 18,000 where price stopped',
      'Voids only matter on daily charts',
    ],
    correct: 1,
    explanation: 'A liquidity void (Fair Value Gap / imbalance) is a price range where price moved through too quickly for two-sided trading to occur. Markets hate imbalances — they act as magnets. Price almost always returns to "fill" the gap (18,100-18,150) to allow fair two-sided trading. This is a core ICT/smart money concept and one of the most reliable trade setups.',
    type: 'both',
    difficulty: 'hard',
  },
];

export default function LiquidityHuntPage() {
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
      updateGameScore('liquidity-hunt', score);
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
          <div className="text-6xl mb-4">🏦</div>
          <h2 className="text-3xl font-black text-white mb-2">Liquidity Hunt Complete!</h2>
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
      <GameHeader title="Liquidity Hunt" description="Find where smart money is targeting" icon="🏦" score={score} />

      {/* Progress */}
      <div className="flex items-center gap-2 mb-5">
        {SCENARIOS.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-[#00ff88]/50' : 'bg-gray-800'}`} />
        ))}
      </div>

      {/* Type badge */}
      <div className="flex items-center gap-2 mb-4">
        <span className={`text-xs px-2 py-0.5 rounded-full border font-bold ${
          scenario.type === 'BSL' ? 'text-green-400 border-green-400/30 bg-green-400/5' :
          scenario.type === 'SSL' ? 'text-red-400 border-red-400/30 bg-red-400/5' :
          'text-amber-400 border-amber-400/30 bg-amber-400/5'
        }`}>
          {scenario.type === 'BSL' ? '📈 BSL' : scenario.type === 'SSL' ? '📉 SSL' : '🔄 BSL + SSL'}
        </span>
        <span className={`text-xs ${scenario.difficulty === 'easy' ? 'text-green-400' : scenario.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
          {scenario.difficulty} • {idx + 1}/{SCENARIOS.length}
        </span>
      </div>

      {/* Chart description box */}
      <div className="bg-[#0d0d0d] border border-gray-700 rounded-xl p-4 mb-4 font-mono text-sm">
        <div className="text-gray-600 text-xs mb-2">CHART CONTEXT</div>
        <div className="text-[#00ff88] text-sm">{scenario.chartDescription}</div>
      </div>

      {/* Context */}
      <div className="bg-[#111] border border-gray-800 rounded-xl p-4 mb-5">
        <p className="text-gray-300 text-sm leading-relaxed">{scenario.context}</p>
      </div>

      <p className="text-white font-semibold text-base mb-4">{scenario.question}</p>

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
              className={`w-full text-left py-3.5 px-4 rounded-xl border text-sm font-medium transition-all ${
                isCorrect ? 'bg-green-950/60 border-green-500/50 text-green-400' :
                isWrong ? 'bg-red-950/60 border-red-500/50 text-red-400' :
                selected !== null ? 'bg-gray-900/20 border-gray-800 text-gray-600' :
                'bg-gray-900 border-gray-700 text-white hover:border-gray-500'
              }`}
            >
              <span className="font-mono text-gray-600 mr-2">{String.fromCharCode(65 + i)}.</span>
              {opt}
              {isCorrect && <span className="ml-2">✅</span>}
              {isWrong && <span className="ml-2">❌</span>}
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
          concept={`${scenario.type} Liquidity`}
          whatToLookFor={scenario.whatToLookFor}
          proTip={scenario.proTip}
          onNext={handleNext}
        />
      )}
    </div>
  );
}

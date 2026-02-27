'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import GameHeader from '@/components/GameHeader';
import ResultOverlay from '@/components/ResultOverlay';
import ExplainerPanel from '@/components/ExplainerPanel';
import { updateStreak, addXP, updateGameScore } from '@/lib/storage';
import { calculateXP } from '@/lib/scoring';

interface StructureQuestion {
  id: string;
  question: string;
  context: string;
  priceSequence: string;
  options: string[];
  correct: number;
  explanation: string;
  concept: 'CHoCH' | 'BOS' | 'both' | 'structure';
  difficulty: 'easy' | 'medium' | 'hard';
}

const QUESTIONS: StructureQuestion[] = [
  {
    id: 'sq1',
    question: 'Identify the market structure type:',
    context: 'NQ 15m has been printing: HL → HH → HL → HH → HL → HH. Price is at a new high.',
    priceSequence: '17,800 (LL) → 17,950 (LH) → wait that\'s wrong...\n\nActually:\n17,800 (HL) → 17,950 (HH) → 17,860 (HL) → 18,050 (HH) → 17,920 (HL) → 18,200 (HH)',
    options: [
      'Bearish market structure — lower highs and lower lows',
      'Bullish market structure — higher highs and higher lows (uptrend)',
      'Ranging market — equal highs and lows',
      'Change of Character — trend just shifted',
    ],
    correct: 1,
    explanation: 'This is textbook bullish structure: each Higher High (HH) is above the last, and each Higher Low (HL) is above the previous HL. The market is in an uptrend. Bias = bullish. Look for LONG setups only when price pulls back to HLs and shows rejection.',
    concept: 'structure',
    difficulty: 'easy',
  },
  {
    id: 'sq2',
    question: 'What structure event just occurred?',
    context: 'NQ was in a downtrend (LH/LL pattern). Structure: LH at 18,100 → LL at 17,800 → LH at 17,980 → LL at 17,700. Then price BROKE ABOVE 17,980 (the most recent LH) and closed above it.',
    priceSequence: 'Downtrend: 18,100 (LH) → 17,800 (LL) → 17,980 (LH) → 17,700 (LL)\nThen: Price breaks ABOVE 17,980 and closes at 18,020',
    options: [
      'Break of Structure (BOS) — trend continuation to the upside',
      'Change of Character (CHoCH) — FIRST break against the prevailing downtrend, potential reversal signal',
      'Equal High — liquidity grab only',
      'False break — still bearish',
    ],
    correct: 1,
    explanation: 'This is a CHoCH (Change of Character). In a downtrend, the first break ABOVE a Lower High is CHoCH — it\'s the FIRST sign the downtrend may be over. It doesn\'t CONFIRM reversal, but it shifts your bias to "look for long opportunities." After CHoCH, wait for a Higher Low to form before entering long.',
    concept: 'CHoCH',
    difficulty: 'medium',
  },
  {
    id: 'sq3',
    question: 'BOS or CHoCH?',
    context: 'ES is in an uptrend. The most recent swing points: HL at 4,680 → HH at 4,740 → HL at 4,710 → HH at 4,780. Price just broke BELOW 4,710 (the most recent HL).',
    priceSequence: 'Uptrend: HH 4,740 → HL 4,710 → HH 4,780\nNow: Price drops to 4,695, breaking BELOW HL at 4,710',
    options: [
      'BOS — trend continues bullish, buy the dip',
      'CHoCH — the first break against the uptrend. Shift bias to bearish',
      'Normal pullback — nothing significant',
      'Equal low — just liquidity being grabbed',
    ],
    correct: 1,
    explanation: 'CHoCH. In an uptrend, breaking BELOW a Higher Low for the FIRST TIME is CHoCH — a potential reversal signal. The uptrend structure has been violated. Shift your bias to bearish or at minimum neutral. Wait for a Lower High to form before shorting. The CHoCH alone is a warning; the LH formation confirms the new downtrend.',
    concept: 'CHoCH',
    difficulty: 'medium',
  },
  {
    id: 'sq4',
    question: 'What happens here?',
    context: 'ES is in a confirmed uptrend. After CHoCH (first break of a HL), price formed a Lower High at 4,720 (confirming bearish structure). Now price is at 4,690 — breaking below the previous swing low at 4,695.',
    priceSequence: 'Prior uptrend: HL 4,680, HH 4,760\nCHoCH: Break below 4,680\nLH formed: 4,720\nLL candidate: 4,690 (current, below 4,695)',
    options: [
      'CHoCH — another change of character',
      'BOS — Break of Structure, confirming the new downtrend continuation',
      'Bullish reversal — oversold',
      'Ranging — no clear direction',
    ],
    correct: 1,
    explanation: 'This is a BOS (Break of Structure) in the NEW bearish trend. After CHoCH established the trend shift, the first Lower Low breaking below the previous swing low is a BOS — confirming the downtrend. BOS = continuation. In a confirmed downtrend, every new LL is a BOS. Each BOS is a potential entry or continuation signal.',
    concept: 'BOS',
    difficulty: 'medium',
  },
  {
    id: 'sq5',
    question: 'HTF vs LTF structure conflict — what do you do?',
    context: 'Daily chart: ES in strong uptrend (HH/HL for 3 months). 5-minute chart: has been in a downtrend all morning (LH/LL for 4 hours, -80pts).',
    priceSequence: 'Daily: HH → HL → HH (strong uptrend, HTF bias = bullish)\n5m: LH → LL → LH → LL (downtrend, -80pts today)\nQuestion: What\'s your trading bias?',
    options: [
      'Follow the 5m downtrend — it\'s the current momentum',
      'Follow the daily uptrend — never fight the HTF. Look for 5m lows to exhaust and long on 5m CHoCH back up',
      'No trade — conflicting timeframes are unpredictable',
      'Short the daily if the 5m breaks a key low',
    ],
    correct: 1,
    explanation: 'ALWAYS defer to HTF structure. Daily uptrend = bullish bias ALL DAY. The 5m downtrend is a retracement within the daily uptrend. The correct play: let the 5m downtrend exhaust (find SSL, sweep a low, form a CHoCH on 5m), then enter LONG in the direction of the daily uptrend. Trading the 5m short against the daily trend is fighting the tape.',
    concept: 'both',
    difficulty: 'hard',
  },
  {
    id: 'sq6',
    question: 'What is a "Higher Low" (HL) and why is it critical?',
    context: 'After a swing high at 18,200, NQ pulls back. It finds support at 18,050, bounces, then consolidates and drops again to 18,080 before resuming up.',
    priceSequence: 'HH: 18,200 → Pullback to 18,050 (first low) → Bounce → Second low at 18,080 → Resume up',
    options: [
      'HL means the pullback made a lower low each time — bearish sign',
      'HL (18,080 > 18,050) means buyers are absorbing each dip at higher levels — bullish continuation pattern',
      'HL is only relevant on the daily chart',
      'Any pullback that doesn\'t break the swing high is a HL',
    ],
    correct: 1,
    explanation: 'A Higher Low (HL) is when each pullback finds support at a higher level than the last. 18,080 > 18,050 = HL. This shows buyers are aggressive — they\'re buying before price drops as far as last time. HLs are the backbone of uptrend structure. A series of HHs + HLs = strong uptrend. When a HL breaks (price drops below the previous low), it\'s CHoCH.',
    concept: 'structure',
    difficulty: 'easy',
  },
];

export default function StructureQuizPage() {
  const [idx, setIdx] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpGained, setXpGained] = useState(0);
  const [done, setDone] = useState(false);

  const q = QUESTIONS[idx];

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
    if (idx + 1 >= QUESTIONS.length) {
      updateGameScore('structure-quiz', score);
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
          <div className="text-6xl mb-4">🏗️</div>
          <h2 className="text-3xl font-black text-white mb-2">Structure Quiz Complete!</h2>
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
      <GameHeader title="Structure Quiz" description="CHoCH vs BOS — read the market language" icon="🏗️" score={score} />

      <div className="flex gap-2 mb-5">
        {QUESTIONS.map((_, i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-colors ${i < idx ? 'bg-[#00ff88]' : i === idx ? 'bg-[#00ff88]/50' : 'bg-gray-800'}`} />
        ))}
      </div>

      <div className="flex items-center gap-2 mb-4">
        <span className={`text-xs px-2 py-0.5 rounded-full border font-bold ${
          q.concept === 'CHoCH' ? 'text-amber-400 border-amber-400/30' :
          q.concept === 'BOS' ? 'text-blue-400 border-blue-400/30' :
          'text-purple-400 border-purple-400/30'
        }`}>
          {q.concept === 'structure' ? 'Market Structure' : q.concept}
        </span>
        <span className={`text-xs ${q.difficulty === 'easy' ? 'text-green-400' : q.difficulty === 'medium' ? 'text-amber-400' : 'text-red-400'}`}>
          {q.difficulty} • {idx + 1}/{QUESTIONS.length}
        </span>
      </div>

      <div className="bg-[#111] border border-gray-800 rounded-xl p-4 mb-4">
        <p className="text-gray-300 text-sm mb-3">{q.context}</p>
        <div className="bg-[#0a0a0a] border border-gray-800 rounded-lg p-3 font-mono text-xs text-[#00ff88] whitespace-pre-line">
          {q.priceSequence}
        </div>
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
          correct={selected === q.correct}
          xpGained={xpGained}
          streak={streak}
          explanation={q.explanation}
          concept={q.concept === 'CHoCH' ? 'Change of Character' : q.concept === 'BOS' ? 'Break of Structure' : 'Market Structure'}
          whatToLookFor={q.concept === 'CHoCH' ? [
            'CHoCH = first break AGAINST the prevailing trend',
            'In downtrend: first break ABOVE a Lower High = CHoCH',
            'In uptrend: first break BELOW a Higher Low = CHoCH',
            'CHoCH signals potential reversal — not confirmation yet',
          ] : q.concept === 'BOS' ? [
            'BOS = break IN the direction of the trend',
            'Uptrend: each new HH breaking above the prior HH = BOS',
            'Downtrend: each new LL breaking below the prior LL = BOS',
            'BOS confirms trend continuation — look for entries on the next pullback',
          ] : [
            'Uptrend = Higher Highs (HH) + Higher Lows (HL)',
            'Downtrend = Lower Highs (LH) + Lower Lows (LL)',
            'HTF structure always overrides LTF structure for bias',
          ]}
          proTip={q.concept === 'CHoCH'
            ? 'CHoCH alone doesn\'t confirm reversal. Wait for the first Higher Low (uptrend) or Lower High (downtrend) to form after CHoCH before entering.'
            : 'After a BOS, the pullback to the broken level is your entry. The broken resistance becomes support (and vice versa) — this is the polarity flip.'}
          onNext={handleNext}
        />
      )}
    </div>
  );
}

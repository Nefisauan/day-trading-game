'use client';

import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import GameCard from '@/components/GameCard';
import XPBar from '@/components/XPBar';
import { getStats } from '@/lib/storage';

const GAMES = [
  {
    title: 'Chart Challenge',
    description: 'Read a live chart at a key moment. Long, Short, or Pass — then see what price did. The flagship game.',
    icon: '📈',
    href: '/games/chart-challenge',
    difficulty: 'Intermediate' as const,
    concept: 'ICT + Price Action + Context',
    scoreKey: 'chart-challenge',
  },
  {
    title: 'Pattern Sniper',
    description: 'Identify the candlestick pattern in 4 seconds. 8 patterns from doji to morning star. How sharp is your eye?',
    icon: '🎯',
    href: '/games/pattern-sniper',
    difficulty: 'Beginner' as const,
    concept: 'Candlestick Patterns',
    scoreKey: 'pattern-sniper',
    isNew: false,
  },
  {
    title: 'Liquidity Hunt',
    description: 'Find where BSL and SSL are hiding. Smart money targets these zones. Can you think like an institution?',
    icon: '🏦',
    href: '/games/liquidity-hunt',
    difficulty: 'Intermediate' as const,
    concept: 'ICT Liquidity Pools',
    scoreKey: 'liquidity-hunt',
  },
  {
    title: 'Order Block Academy',
    description: 'Identify the exact order block from an impulsive move. Precision matters — institutions placed orders here.',
    icon: '🧱',
    href: '/games/order-block-academy',
    difficulty: 'Advanced' as const,
    concept: 'ICT Order Blocks',
    scoreKey: 'order-block',
  },
  {
    title: 'FVG Finder',
    description: 'Spot Fair Value Gaps before price returns to fill them. Master the imbalance — master the market.',
    icon: '🕳️',
    href: '/games/fvg-finder',
    difficulty: 'Intermediate' as const,
    concept: 'Fair Value Gaps',
    scoreKey: 'fvg-finder',
  },
  {
    title: 'The Trap',
    description: 'The setup looks perfect. The breakout is textbook. But this is a TRAP. Can you survive the Judas Swing?',
    icon: '🪤',
    href: '/games/the-trap',
    difficulty: 'Advanced' as const,
    concept: 'Stop Hunts + False Breakouts',
    scoreKey: 'the-trap',
  },
  {
    title: 'Structure Quiz',
    description: 'CHoCH or BOS? Every break of structure tells a different story. Learn to read the market\'s language.',
    icon: '🏗️',
    href: '/games/structure-quiz',
    difficulty: 'Intermediate' as const,
    concept: 'Market Structure (CHoCH/BOS)',
    scoreKey: 'structure-quiz',
  },
  {
    title: 'Flash Quiz',
    description: '60 seconds. Rapid fire. No second guessing. Test your recall across all ICT and TA concepts.',
    icon: '⚡',
    href: '/games/flash-quiz',
    difficulty: 'Advanced' as const,
    concept: 'All Concepts — Speed Round',
    scoreKey: 'flash-quiz',
  },
  {
    title: 'Killzone Clock',
    description: 'Match the price action to the session that created it. London? NY? Asia? Time is your edge.',
    icon: '🕐',
    href: '/games/killzone-game',
    difficulty: 'Intermediate' as const,
    concept: 'ICT Sessions + Killzones',
    scoreKey: 'killzone',
  },
  {
    title: 'Displacement Detective',
    description: 'Find the displacement, mark the FVG, predict the fill. This is the ICT model from entry to exit.',
    icon: '🔍',
    href: '/games/displacement-game',
    difficulty: 'Advanced' as const,
    concept: 'Displacement + FVG Mitigation',
    scoreKey: 'displacement',
  },
];

export default function HomePage() {
  const [gameScores, setGameScores] = useState<Record<string, number>>({});

  useEffect(() => {
    const stats = getStats();
    setGameScores(stats.gameScores || {});
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Header */}
      <div className="border-b border-gray-800 bg-[#0a0a0a]/90 backdrop-blur sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="text-2xl font-black tracking-tight">
                <span className="text-white">DayTrade</span>
                <span className="text-[#00ff88]">IQ</span>
              </div>
              <span className="text-xs text-gray-600 hidden sm:block border border-gray-800 px-2 py-0.5 rounded">
                No signup • Free forever
              </span>
            </div>
            <div className="flex-1 max-w-md">
              <XPBar />
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-3 leading-tight">
            Train Your Trading Mind
          </h2>
          <p className="text-gray-400 text-base max-w-2xl mx-auto leading-relaxed">
            10 games covering ICT concepts, price action, and technical analysis.
            Earn XP, climb ranks, build real pattern recognition — no signup needed.
          </p>
        </motion.div>

        {/* Stats strip */}
        <StatsStrip />

        {/* Games Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
          {GAMES.map((game, i) => (
            <motion.div
              key={game.href}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.05 }}
            >
              <GameCard
                {...game}
                bestScore={gameScores[game.scoreKey]}
              />
            </motion.div>
          ))}
        </div>

        {/* Footer */}
        <div className="mt-16 text-center text-xs text-gray-700 pb-8">
          <p>DayTrade IQ — For educational purposes only. Not financial advice.</p>
          <p className="mt-1">Progress saved locally in your browser.</p>
        </div>
      </div>
    </div>
  );
}

function StatsStrip() {
  const concepts = [
    { label: 'Order Blocks', color: '#00ff88' },
    { label: 'Fair Value Gaps', color: '#3b82f6' },
    { label: 'Liquidity Pools', color: '#f59e0b' },
    { label: 'Market Structure', color: '#8b5cf6' },
    { label: 'Killzones', color: '#ef4444' },
    { label: 'Candlestick Patterns', color: '#06b6d4' },
    { label: 'Displacement', color: '#10b981' },
    { label: 'Risk Management', color: '#f97316' },
  ];

  return (
    <div className="flex flex-wrap gap-2 justify-center">
      {concepts.map(c => (
        <span
          key={c.label}
          className="text-xs px-3 py-1 rounded-full border font-medium"
          style={{ color: c.color, borderColor: `${c.color}30`, background: `${c.color}0a` }}
        >
          {c.label}
        </span>
      ))}
    </div>
  );
}

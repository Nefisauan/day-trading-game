'use client';

import { useEffect, useState, useRef } from 'react';
import { motion, useMotionValue, useSpring, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { getStats, getRank, getNextRank, RANKS } from '@/lib/storage';

const GAMES = [
  { title: 'Chart Challenge', desc: 'Read the chart at the decision point. Long, Short, or Pass — then see reality.', icon: '📈', href: '/games/chart-challenge', difficulty: 'Intermediate', concept: 'ICT + Price Action', key: 'chart-challenge', hot: true },
  { title: 'Pattern Sniper', desc: 'Name the candlestick pattern before the clock hits zero.', icon: '🎯', href: '/games/pattern-sniper', difficulty: 'Beginner', concept: 'Candlestick Patterns', key: 'pattern-sniper' },
  { title: 'Liquidity Hunt', desc: 'Find BSL & SSL before smart money sweeps them.', icon: '🏦', href: '/games/liquidity-hunt', difficulty: 'Intermediate', concept: 'ICT Liquidity', key: 'liquidity-hunt' },
  { title: 'Order Block Academy', desc: 'Pin the exact OB. One candle off and you\'re wrong.', icon: '🧱', href: '/games/order-block-academy', difficulty: 'Advanced', concept: 'ICT Order Blocks', key: 'order-block' },
  { title: 'FVG Finder', desc: 'Spot the imbalance. Price will return — will you be ready?', icon: '🕳️', href: '/games/fvg-finder', difficulty: 'Intermediate', concept: 'Fair Value Gaps', key: 'fvg-finder' },
  { title: 'The Trap', desc: 'Every setup here looks perfect. Most are engineered traps.', icon: '🪤', href: '/games/the-trap', difficulty: 'Advanced', concept: 'Stop Hunts + Judas Swings', key: 'the-trap' },
  { title: 'Structure Quiz', desc: 'CHoCH or BOS? Trend shift or continuation? Read the tape.', icon: '🏗️', href: '/games/structure-quiz', difficulty: 'Intermediate', concept: 'Market Structure', key: 'structure-quiz' },
  { title: '⚡ Flash Quiz', desc: '60 seconds. No hesitation. How deep does your knowledge go?', icon: '⚡', href: '/games/flash-quiz', difficulty: 'Advanced', concept: 'All Concepts — Speed', key: 'flash-quiz' },
  { title: 'Killzone Clock', desc: 'Match the price action to its session. Time is your edge.', icon: '🕐', href: '/games/killzone-game', difficulty: 'Intermediate', concept: 'Sessions + Killzones', key: 'killzone' },
  { title: 'Displacement Detective', desc: 'Impulse → FVG → Fill. Master the complete ICT model.', icon: '🔍', href: '/games/displacement-game', difficulty: 'Advanced', concept: 'Displacement + FVG', key: 'displacement' },
];

const TICKER_ITEMS = [
  { sym: 'NQ', price: '19,847.25', chg: '+1.24%', up: true },
  { sym: 'ES', price: '5,512.50', chg: '+0.87%', up: true },
  { sym: 'BTCUSD', price: '67,420.00', chg: '-0.43%', up: false },
  { sym: 'EURUSD', price: '1.0842', chg: '+0.12%', up: true },
  { sym: 'GC', price: '2,341.80', chg: '+0.55%', up: true },
  { sym: 'CL', price: '78.42', chg: '-1.10%', up: false },
  { sym: 'ZB', price: '115.21', chg: '+0.08%', up: true },
  { sym: 'NQ', price: '19,847.25', chg: '+1.24%', up: true },
  { sym: 'ES', price: '5,512.50', chg: '+0.87%', up: true },
  { sym: 'BTCUSD', price: '67,420.00', chg: '-0.43%', up: false },
  { sym: 'EURUSD', price: '1.0842', chg: '+0.12%', up: true },
  { sym: 'GC', price: '2,341.80', chg: '+0.55%', up: true },
  { sym: 'CL', price: '78.42', chg: '-1.10%', up: false },
  { sym: 'ZB', price: '115.21', chg: '+0.08%', up: true },
];

const DIFF_STYLES: Record<string, string> = {
  Beginner: 'text-green-400 border-green-400/20 bg-green-400/5',
  Intermediate: 'text-amber-400 border-amber-400/20 bg-amber-400/5',
  Advanced: 'text-red-400 border-red-400/20 bg-red-400/5',
};

function Ticker() {
  return (
    <div className="border-b border-gray-800/60 bg-[#070707] overflow-hidden">
      <div className="flex animate-ticker whitespace-nowrap py-2">
        {TICKER_ITEMS.map((item, i) => (
          <span key={i} className="inline-flex items-center gap-2 px-6 text-xs font-mono border-r border-gray-800/40">
            <span className="text-gray-500">{item.sym}</span>
            <span className="text-white font-semibold">{item.price}</span>
            <span className={item.up ? 'text-green-400' : 'text-red-400'}>{item.chg}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function AnimatedCounter({ to, suffix = '' }: { to: number; suffix?: string }) {
  const [val, setVal] = useState(0);
  useEffect(() => {
    let start = 0;
    const step = to / 40;
    const t = setInterval(() => {
      start += step;
      if (start >= to) { setVal(to); clearInterval(t); } else { setVal(Math.floor(start)); }
    }, 30);
    return () => clearInterval(t);
  }, [to]);
  return <span className="font-black font-mono tabular-nums">{val.toLocaleString()}{suffix}</span>;
}

function XPWidget() {
  const [stats, setStats] = useState({ xp: 0, streak: 0, correctAnswers: 0, gamesPlayed: 0 });
  useEffect(() => { setStats(getStats()); }, []);
  const rank = getRank(stats.xp);
  const next = getNextRank(stats.xp);
  const pct = next ? Math.min(((stats.xp - rank.minXP) / (next.minXP - rank.minXP)) * 100, 100) : 100;

  return (
    <div className="bg-[#0e0e0e] border border-gray-800 rounded-2xl p-4 mb-8">
      <div className="flex items-center gap-4 flex-wrap">
        {/* Rank */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl flex items-center justify-center text-2xl" style={{ background: `${rank.color}18`, border: `1px solid ${rank.color}30` }}>
              {rank.emoji}
            </div>
            {stats.streak >= 3 && (
              <div className="absolute -top-1 -right-1 bg-amber-500 text-black text-xs font-black rounded-full w-5 h-5 flex items-center justify-center">
                {stats.streak}
              </div>
            )}
          </div>
          <div>
            <div className="text-xs text-gray-600 mb-0.5">RANK</div>
            <div className="font-black text-sm" style={{ color: rank.color }}>{rank.name}</div>
          </div>
        </div>

        {/* XP bar */}
        <div className="flex-1 min-w-40">
          <div className="flex justify-between text-xs mb-1.5">
            <span className="font-mono font-bold text-white">{stats.xp.toLocaleString()} XP</span>
            {next && <span className="text-gray-600">{next.name} → {next.minXP.toLocaleString()}</span>}
          </div>
          <div className="h-2 bg-gray-900 rounded-full overflow-hidden">
            <motion.div
              className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${pct}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
              style={{ background: `linear-gradient(90deg, ${rank.color}88, ${rank.color})` }}
            />
          </div>
        </div>

        {/* Quick stats */}
        <div className="flex gap-4 text-center">
          <div><div className="text-lg font-black font-mono text-[#00ff88]">{stats.correctAnswers}</div><div className="text-xs text-gray-600">Correct</div></div>
          <div><div className="text-lg font-black font-mono text-amber-400">{stats.streak}</div><div className="text-xs text-gray-600">Streak</div></div>
          <div><div className="text-lg font-black font-mono text-blue-400">{stats.gamesPlayed}</div><div className="text-xs text-gray-600">Played</div></div>
        </div>
      </div>

      {/* Rank path */}
      <div className="flex items-center gap-1 mt-3 overflow-x-auto pb-1">
        {RANKS.map((r, i) => (
          <div key={r.name} className="flex items-center gap-1 flex-shrink-0">
            <div className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium transition-all ${stats.xp >= r.minXP ? 'opacity-100' : 'opacity-25'}`} style={{ color: r.color, background: `${r.color}12` }}>
              <span>{r.emoji}</span>
              <span className="hidden sm:block">{r.name}</span>
            </div>
            {i < RANKS.length - 1 && <div className={`w-3 h-px ${stats.xp >= RANKS[i+1].minXP ? 'bg-gray-600' : 'bg-gray-800'}`} />}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function HomePage() {
  const [gameScores, setGameScores] = useState<Record<string, number>>({});
  const [totalQuestions] = useState(42);

  useEffect(() => {
    const s = getStats();
    setGameScores(s.gameScores || {});
  }, []);

  return (
    <div className="min-h-screen bg-[#0a0a0a]">
      {/* Ticker */}
      <Ticker />

      {/* Header */}
      <div className="border-b border-gray-800/60 bg-[#0a0a0a]/95 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="text-xl font-black tracking-tight">
              <span className="text-white">DayTrade</span>
              <span className="neon-green">IQ</span>
            </div>
            <div className="hidden sm:flex items-center gap-1.5 text-xs text-gray-600 border border-gray-800 rounded-full px-2.5 py-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 pulse-ring" />
              No signup · Free forever
            </div>
          </div>
          <div className="text-xs text-gray-600 font-mono hidden md:block">
            {GAMES.length} games · 42+ questions · ICT + PA + TA
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* Hero */}
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 text-xs text-amber-400 border border-amber-400/20 bg-amber-400/5 rounded-full px-3 py-1 mb-4">
            🔥 Designed for ES/NQ futures traders
          </div>
          <h1 className="text-4xl sm:text-5xl font-black text-white mb-3 leading-tight tracking-tight">
            Train Like Smart Money
          </h1>
          <p className="text-gray-500 text-base max-w-xl mx-auto leading-relaxed">
            Deep ICT & price action games that build real pattern recognition.
            Instant feedback. XP system. No fluff.
          </p>
        </motion.div>

        {/* Player widget */}
        <XPWidget />

        {/* Featured game */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mb-6">
          <Link href="/games/chart-challenge">
            <div className="relative bg-gradient-to-br from-[#0d1a0d] to-[#0d0d0d] border border-green-500/20 rounded-2xl p-6 overflow-hidden group hover:border-green-500/40 transition-all glow-green cursor-pointer">
              <div className="absolute top-0 right-0 w-64 h-64 bg-green-500/3 rounded-full -translate-y-32 translate-x-32" />
              <div className="relative">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-green-400 border border-green-400/30 bg-green-400/10 px-2 py-0.5 rounded-full">⭐ FLAGSHIP GAME</span>
                  </div>
                  <span className="text-3xl">📈</span>
                </div>
                <h3 className="text-2xl font-black text-white mb-1 group-hover:text-green-400 transition-colors">Chart Challenge</h3>
                <p className="text-gray-400 text-sm max-w-lg mb-4">Real ES/NQ setups. Decision point marked. You call it: Long, Short, or Pass — then watch what price did. Instant detailed breakdown of what smart money was doing.</p>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-bold text-black bg-[#00ff88] px-4 py-2 rounded-xl group-hover:bg-[#00e87a] transition-colors inline-block">Play Now →</span>
                  <span className="text-xs text-gray-600">10 scenarios · ICT + Price Action</span>
                  {gameScores['chart-challenge'] && <span className="text-xs text-green-400 font-mono ml-auto">Best: {gameScores['chart-challenge']} XP</span>}
                </div>
              </div>
            </div>
          </Link>
        </motion.div>

        {/* Concept tags */}
        <div className="flex flex-wrap gap-2 justify-center mb-8">
          {[
            { label: 'Order Blocks', color: '#00ff88' },
            { label: 'Fair Value Gaps', color: '#3b82f6' },
            { label: 'Liquidity Pools', color: '#f59e0b' },
            { label: 'Market Structure', color: '#8b5cf6' },
            { label: 'CHoCH / BOS', color: '#ec4899' },
            { label: 'Killzones', color: '#ef4444' },
            { label: 'Displacement', color: '#10b981' },
            { label: 'Stop Hunts', color: '#f97316' },
          ].map(c => (
            <span key={c.label} className="text-xs px-3 py-1 rounded-full border font-medium" style={{ color: c.color, borderColor: `${c.color}25`, background: `${c.color}08` }}>
              {c.label}
            </span>
          ))}
        </div>

        {/* Game grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {GAMES.filter(g => g.href !== '/games/chart-challenge').map((game, i) => (
            <motion.div key={game.href} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 + i * 0.04 }}>
              <Link href={game.href}>
                <div className="h-full bg-[#0e0e0e] border border-gray-800 rounded-xl p-4 hover:border-gray-600 card-hover transition-all group cursor-pointer">
                  <div className="flex items-start gap-3 mb-3">
                    <div className="text-2xl flex-shrink-0 w-10 h-10 bg-[#151515] rounded-lg flex items-center justify-center">{game.icon}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="font-bold text-sm text-white leading-tight group-hover:text-[#00ff88] transition-colors">{game.title}</h3>
                      <p className="text-xs text-gray-600 mt-0.5">{game.concept}</p>
                    </div>
                  </div>
                  <p className="text-gray-500 text-xs leading-relaxed mb-3">{game.desc}</p>
                  <div className="flex items-center justify-between">
                    <span className={`text-xs border px-2 py-0.5 rounded-full font-medium ${DIFF_STYLES[game.difficulty]}`}>{game.difficulty}</span>
                    {gameScores[game.key] ? (
                      <span className="text-xs text-gray-600 font-mono">Best: <span className="text-[#00ff88]">{gameScores[game.key]}</span></span>
                    ) : (
                      <span className="text-xs text-gray-700">Not played</span>
                    )}
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>

        <p className="text-center text-xs text-gray-800 mt-12 pb-8">DayTrade IQ · For educational purposes only · Not financial advice · Progress saved locally</p>
      </div>
    </div>
  );
}

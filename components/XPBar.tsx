'use client';

import { useEffect, useState } from 'react';
import { getStats, getRank, getNextRank } from '@/lib/storage';
import { formatXP } from '@/lib/scoring';

export default function XPBar() {
  const [stats, setStats] = useState({ xp: 0, streak: 0, bestStreak: 0 });

  useEffect(() => {
    const s = getStats();
    setStats({ xp: s.xp, streak: s.streak, bestStreak: s.bestStreak });
  }, []);

  const rank = getRank(stats.xp);
  const nextRank = getNextRank(stats.xp);
  const progress = nextRank
    ? ((stats.xp - rank.minXP) / (nextRank.minXP - rank.minXP)) * 100
    : 100;

  return (
    <div className="flex items-center gap-4 bg-[#111] border border-gray-800 rounded-xl px-4 py-3">
      <div className="flex items-center gap-2">
        <span className="text-xl">{rank.emoji}</span>
        <div>
          <div className="text-xs text-gray-500">Rank</div>
          <div className="text-sm font-bold" style={{ color: rank.color }}>
            {rank.name}
          </div>
        </div>
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex justify-between text-xs text-gray-500 mb-1">
          <span className="font-mono text-white">{formatXP(stats.xp)} XP</span>
          {nextRank && <span>{nextRank.name} at {formatXP(nextRank.minXP)}</span>}
        </div>
        <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-700"
            style={{ width: `${Math.min(progress, 100)}%`, backgroundColor: rank.color }}
          />
        </div>
      </div>
      {stats.streak > 0 && (
        <div className="flex items-center gap-1 text-amber-400">
          <span className="text-lg">🔥</span>
          <span className="font-bold text-sm font-mono">{stats.streak}</span>
        </div>
      )}
    </div>
  );
}

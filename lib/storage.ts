export const RANKS = [
  { name: 'Paper Trader', minXP: 0, color: '#6b7280', emoji: '📄' },
  { name: 'Retail Trader', minXP: 100, color: '#3b82f6', emoji: '📊' },
  { name: 'Scalper', minXP: 300, color: '#8b5cf6', emoji: '⚡' },
  { name: 'Swing Trader', minXP: 700, color: '#f59e0b', emoji: '🌊' },
  { name: 'Smart Money', minXP: 1500, color: '#10b981', emoji: '🏦' },
  { name: 'Market Maker', minXP: 3000, color: '#ef4444', emoji: '🎯' },
  { name: 'Quant God', minXP: 6000, color: '#00ff88', emoji: '🧠' },
];

export interface PlayerStats {
  xp: number;
  streak: number;
  bestStreak: number;
  gamesPlayed: number;
  correctAnswers: number;
  gameScores: Record<string, number>;
  flashQuizLeaderboard: Array<{ score: number; date: string }>;
}

const STORAGE_KEY = 'daytrade_iq_stats';

export function getStats(): PlayerStats {
  if (typeof window === 'undefined') {
    return defaultStats();
  }
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultStats();
    return { ...defaultStats(), ...JSON.parse(raw) };
  } catch {
    return defaultStats();
  }
}

function defaultStats(): PlayerStats {
  return {
    xp: 0,
    streak: 0,
    bestStreak: 0,
    gamesPlayed: 0,
    correctAnswers: 0,
    gameScores: {},
    flashQuizLeaderboard: [],
  };
}

export function saveStats(stats: PlayerStats): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(stats));
}

export function getRank(xp: number) {
  let rank = RANKS[0];
  for (const r of RANKS) {
    if (xp >= r.minXP) rank = r;
  }
  return rank;
}

export function getNextRank(xp: number) {
  for (let i = 0; i < RANKS.length; i++) {
    if (xp < RANKS[i].minXP) return RANKS[i];
  }
  return null;
}

export function addXP(amount: number): PlayerStats {
  const stats = getStats();
  stats.xp += amount;
  saveStats(stats);
  return stats;
}

export function updateStreak(correct: boolean): PlayerStats {
  const stats = getStats();
  if (correct) {
    stats.streak += 1;
    if (stats.streak > stats.bestStreak) stats.bestStreak = stats.streak;
    stats.correctAnswers += 1;
  } else {
    stats.streak = 0;
  }
  stats.gamesPlayed += 1;
  saveStats(stats);
  return stats;
}

export function getStreakMultiplier(streak: number): number {
  if (streak >= 10) return 3;
  if (streak >= 5) return 2;
  if (streak >= 3) return 1.5;
  return 1;
}

export function updateGameScore(gameId: string, score: number): void {
  const stats = getStats();
  if (!stats.gameScores[gameId] || score > stats.gameScores[gameId]) {
    stats.gameScores[gameId] = score;
  }
  saveStats(stats);
}

export function addFlashQuizScore(score: number): void {
  const stats = getStats();
  const entry = { score, date: new Date().toLocaleDateString() };
  stats.flashQuizLeaderboard.push(entry);
  stats.flashQuizLeaderboard.sort((a, b) => b.score - a.score);
  stats.flashQuizLeaderboard = stats.flashQuizLeaderboard.slice(0, 5);
  saveStats(stats);
}

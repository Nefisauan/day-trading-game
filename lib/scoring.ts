import { getStreakMultiplier } from './storage';

export type Difficulty = 'easy' | 'medium' | 'hard';

const BASE_XP: Record<Difficulty, number> = {
  easy: 10,
  medium: 20,
  hard: 35,
};

export function calculateXP(
  difficulty: Difficulty,
  correct: boolean,
  streak: number
): number {
  if (!correct) return 0;
  const base = BASE_XP[difficulty];
  const multiplier = getStreakMultiplier(streak);
  return Math.round(base * multiplier);
}

export function formatXP(xp: number): string {
  if (xp >= 1000) return `${(xp / 1000).toFixed(1)}k`;
  return xp.toString();
}

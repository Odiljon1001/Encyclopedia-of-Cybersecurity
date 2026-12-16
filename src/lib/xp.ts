import { LEVELS } from '@/data/levels';
import type { Level } from '@/types';

export function getLevel(xp: number): Level {
  let current: Level = LEVELS[0] as Level;
  for (const l of LEVELS) if (xp >= l.xp) current = l;
  return current;
}

export function getNextLevel(xp: number): Level | null {
  return LEVELS.find((l) => l.xp > xp) ?? null;
}

/** Joriy darajada 0–100 foiz ichidagi progress. Eng yuqori darajada 100. */
export function levelProgress(xp: number): number {
  const cur = getLevel(xp);
  const next = getNextLevel(xp);
  if (!next) return 100;
  return Math.round(((xp - cur.xp) / (next.xp - cur.xp)) * 100);
}

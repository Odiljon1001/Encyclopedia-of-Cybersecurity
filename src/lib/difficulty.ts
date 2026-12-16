import type { KV } from './storage';

export type Difficulty = 'easy' | 'medium' | 'hard';
export type DiffMode = 'auto' | Difficulty;

export const DIFF_LABEL: Record<Difficulty, string> = { easy: 'Oson', medium: 'O‘rta', hard: 'Qiyin' };
export const DIFF_ORDER: readonly Difficulty[] = ['easy', 'medium', 'hard'];

/** Foydalanuvchi darajasi (1–5) oshgani sari o‘yinlar qiyinlashadi. */
export function difficultyForLevel(lvl: number): Difficulty {
  return lvl >= 4 ? 'hard' : lvl >= 2 ? 'medium' : 'easy';
}
export function resolveDifficulty(mode: DiffMode, lvl: number): Difficulty {
  return mode === 'auto' ? difficultyForLevel(lvl) : mode;
}
/** Qiyinlikka qarab qiymat tanlash: byDiff(d, oson, o‘rta, qiyin) */
export function byDiff<T>(d: Difficulty, easy: T, medium: T, hard: T): T {
  return d === 'easy' ? easy : d === 'medium' ? medium : hard;
}

const KEY = 'enc:game-difficulty';
export function getMode(kv: KV): DiffMode {
  const v = kv.get(KEY);
  return v === 'easy' || v === 'medium' || v === 'hard' ? v : 'auto';
}
export function saveMode(kv: KV, mode: DiffMode): void {
  if (mode === 'auto') kv.remove(KEY);
  else kv.set(KEY, mode);
}

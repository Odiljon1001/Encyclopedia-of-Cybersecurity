import { shuffle } from './shuffle';
import type { KV } from './storage';

export const GAME_PASS_PERCENT = 70;

export const percent = (correct: number, total: number): number => (total <= 0 ? 0 : Math.round((correct / total) * 100));
export const gamePassed = (correct: number, total: number): boolean => percent(correct, total) >= GAME_PASS_PERCENT;
export const nextStreak = (streak: number, ok: boolean): number => (ok ? streak + 1 : 0);

/** Aralashtirib, dastlabki n ta elementni oladi (asl massiv o‘zgarmaydi). */
export function pickN<T>(items: readonly T[], n: number, rng: () => number = Math.random): T[] {
  return shuffle(items, rng).slice(0, Math.max(0, n));
}

/** Qisqa ta’rifli atamalar: o‘yin kartalariga sig‘adi. */
export function shortTerms<T extends { a: string; d: string }>(list: readonly T[], maxLen = 80): T[] {
  return list.filter((g) => g.d.length > 0 && g.d.length <= maxLen);
}

/** To‘g‘ri javob + (k-1) ta boshqa variant, aralashgan. Takrorlar chiqarilmaydi. */
export function buildChoices(correct: string, pool: readonly string[], k = 4, rng: () => number = Math.random): string[] {
  const others = [...new Set(pool.filter((p) => p !== correct))];
  return shuffle([correct, ...pickN(others, k - 1, rng)], rng);
}

const bestKey = (id: string) => `enc:game-best:${id}`;
export function getBest(kv: KV, id: string): number {
  const n = Number(kv.get(bestKey(id)));
  return Number.isFinite(n) && n > 0 ? n : 0;
}
/** Faqat oldingidan yaxshi bo‘lsa saqlaydi; yangi rekord bo‘lsa true. */
export function saveBest(kv: KV, id: string, score: number): boolean {
  if (score <= getBest(kv, id)) return false;
  kv.set(bestKey(id), String(score));
  return true;
}

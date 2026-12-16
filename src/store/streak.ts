import { create } from 'zustand';
import { nextOutcome } from '@/lib/streak';
import type { AnswerOutcome } from '@/lib/streak';
import { browserKV } from '@/lib/storage';

export const BEST_STREAK_KEY = 'enc.best-streak.v1';

function loadBest(): number {
  const n = Number(browserKV.get(BEST_STREAK_KEY));
  return Number.isInteger(n) && n > 0 && n < 100000 ? n : 0;
}

interface StreakState {
  streak: number;
  best: number;
  /** Javobni qayd etadi va natijani qaytaradi. */
  answer: (correct: boolean) => AnswerOutcome;
}

/** Joriy seriya faqat shu sessiyada (sahifa yangilansa 0); eng yaxshi natija saqlanadi. */
export const useStreakStore = create<StreakState>((set, get) => ({
  streak: 0,
  best: loadBest(),
  answer: (correct) => {
    const out = nextOutcome(get().streak, correct);
    const best = Math.max(get().best, out.streak);
    if (best !== get().best) browserKV.set(BEST_STREAK_KEY, String(best));
    set({ streak: out.streak, best });
    return out;
  },
}));

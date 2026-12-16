import { useCallback } from 'react';
import { gamePassed, percent, saveBest } from '@/lib/games';
import { browserKV } from '@/lib/storage';
import { useAuthStore } from '@/store/auth';
import { toast } from '@/store/toast';

/** O‘yin tugaganda: rekord, o‘tgan bo‘lsa bir martalik XP. Natija foizini qaytaradi. */
export function useGameFinish(gameId: string) {
  const user = useAuthStore((s) => s.user);
  const finishLab = useAuthStore((s) => s.finishLab);
  return useCallback(
    (correct: number, total: number, score: number = correct): number => {
      const p = percent(correct, total);
      saveBest(browserKV, gameId, score);
      if (gamePassed(correct, total)) {
        if (user) {
          const gained = finishLab(gameId);
          toast.success(gained > 0 ? `Ajoyib! +${gained} XP` : 'Ajoyib! Bu o‘yin uchun XP avval olingan.');
        } else toast.success('Ajoyib! XP saqlash uchun profilga kiring.');
      } else toast.error(`Natija ${p}%. O‘tish uchun kamida 70% kerak.`);
      return p;
    },
    [gameId, user, finishLab],
  );
}

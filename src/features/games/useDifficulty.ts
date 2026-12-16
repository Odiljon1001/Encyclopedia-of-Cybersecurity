import { useState } from 'react';
import { getLevel } from '@/lib/xp';
import { getMode, resolveDifficulty, saveMode } from '@/lib/difficulty';
import type { DiffMode, Difficulty } from '@/lib/difficulty';
import { browserKV } from '@/lib/storage';
import { useAuthStore } from '@/store/auth';

export interface DifficultyState {
  mode: DiffMode;
  level: Difficulty;
  setMode: (m: DiffMode) => void;
}

/** Avto rejimda foydalanuvchi XP darajasiga qarab qiyinlik oshadi; qo‘lda ham tanlash mumkin. */
export function useDifficulty(): DifficultyState {
  const xp = useAuthStore((s) => s.user?.xp ?? 0);
  const [mode, setModeState] = useState<DiffMode>(() => getMode(browserKV));
  const setMode = (m: DiffMode) => {
    saveMode(browserKV, m);
    setModeState(m);
  };
  return { mode, level: resolveDifficulty(mode, getLevel(xp).lvl), setMode };
}

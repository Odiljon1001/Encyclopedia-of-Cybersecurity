import { create } from 'zustand';
import { loadPrefs, savePrefs } from '@/lib/studentPrefs';
import type { StudentPrefs } from '@/lib/studentPrefs';
import { browserKV } from '@/lib/storage';
import { useAuthStore } from './auth';

interface PrefsState {
  prefs: StudentPrefs;
  update: (patch: Partial<StudentPrefs>) => void;
  /** Eksport/import uchun: butun sozlamani almashtiradi. */
  replace: (next: StudentPrefs) => void;
}

const loginNow = (): string | undefined => useAuthStore.getState().user?.login;

export const usePrefsStore = create<PrefsState>((set, get) => ({
  prefs: loadPrefs(browserKV, loginNow()),
  update: (patch) => get().replace({ ...get().prefs, ...patch }),
  replace: (next) => {
    savePrefs(browserKV, loginNow(), next);
    set({ prefs: next });
  },
}));

// Boshqa foydalanuvchi kirganda yoki chiqqanda sozlamalar shu foydalanuvchiniki bo‘lishi kerak.
useAuthStore.subscribe((s, prev) => {
  if (s.user?.login !== prev.user?.login) usePrefsStore.setState({ prefs: loadPrefs(browserKV, s.user?.login) });
});

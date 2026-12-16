import { create } from 'zustand';
import { browserKV } from '@/lib/storage';
import {
  completeLab,
  endSession,
  getSession,
  loginAccount,
  markRead,
  mergeProgress,
  registerAccount,
  unmarkRead,
} from '@/lib/profile';
import type { ProgressChange } from '@/lib/profile';
import type { LoginInput, RegisterInput } from '@/lib/validation';
import type { Level, PublicProfile, Result } from '@/types';

interface AuthState {
  user: PublicProfile | null;
  levelUp: Level | null;
  register: (input: RegisterInput) => Promise<Result<PublicProfile>>;
  login: (input: LoginInput) => Promise<Result<PublicProfile>>;
  logout: () => void;
  /** O‘qilgan deb belgilash/qaytarish. Natija: berilgan XP (0 bo‘lishi mumkin). */
  toggleRead: (entryId: string) => { read: boolean; gained: number } | null;
  finishLab: (labId: string) => number;
  importProgress: (read: readonly string[], labs: readonly string[]) => number | null;
  dismissLevelUp: () => void;
}

function apply(
  set: (p: Partial<AuthState>) => void,
  change: ProgressChange | null,
): ProgressChange | null {
  if (change) {
    set({ user: change.profile, levelUp: change.levelUp });
  }
  return change;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: getSession(browserKV),
  levelUp: null,
  register: async (input) => {
    const res = await registerAccount(browserKV, input);
    if (res.ok) set({ user: res.value });
    return res;
  },
  login: async (input) => {
    const res = await loginAccount(browserKV, input);
    if (res.ok) set({ user: res.value });
    return res;
  },
  logout: () => {
    endSession(browserKV);
    set({ user: null, levelUp: null });
  },
  toggleRead: (entryId) => {
    const user = get().user;
    if (!user) return null;
    const wasRead = user.read.includes(entryId);
    const change = apply(set, wasRead ? unmarkRead(browserKV, user.login, entryId) : markRead(browserKV, user.login, entryId));
    return change ? { read: !wasRead, gained: change.gained } : null;
  },
  finishLab: (labId) => {
    const user = get().user;
    if (!user) return 0;
    return apply(set, completeLab(browserKV, user.login, labId))?.gained ?? 0;
  },
  importProgress: (read, labs) => {
    const user = get().user;
    if (!user) return null;
    return apply(set, mergeProgress(browserKV, user.login, read, labs))?.gained ?? null;
  },
  dismissLevelUp: () => set({ levelUp: null }),
}));

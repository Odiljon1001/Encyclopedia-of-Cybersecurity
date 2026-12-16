import { create } from 'zustand';
import { changelog } from '@/data/changelog';
import { getSeenAt, latestAt, saveSeenAt, unreadCount } from '@/lib/changelog';
import { browserKV } from '@/lib/storage';

interface SeenState {
  seenAt: string;
  markAllSeen: () => void;
}

export const useChangelogSeen = create<SeenState>((set) => ({
  seenAt: getSeenAt(browserKV),
  markAllSeen: () => {
    const at = latestAt(changelog);
    saveSeenAt(browserKV, at);
    set({ seenAt: at });
  },
}));

/** O‘qilmagan yangiliklar soni (komponentlarda ishlatish uchun). */
export const useUnreadChanges = (): number => useChangelogSeen((s) => unreadCount(changelog, s.seenAt));

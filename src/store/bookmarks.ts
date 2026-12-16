import { create } from 'zustand';
import { browserKV } from '@/lib/storage';

export const BOOKMARKS_KEY = 'enc.bookmarks.v1';
const MAX = 500;

export function loadBookmarks(): string[] {
  const raw = browserKV.get(BOOKMARKS_KEY);
  if (!raw) return [];
  try {
    const v: unknown = JSON.parse(raw);
    return Array.isArray(v) ? v.filter((x): x is string => typeof x === 'string').slice(0, MAX) : [];
  } catch {
    return [];
  }
}

interface BookmarksState {
  ids: string[];
  toggle: (id: string) => boolean;
  merge: (ids: readonly string[]) => void;
  clear: () => void;
}

function persist(ids: string[]): string[] {
  browserKV.set(BOOKMARKS_KEY, JSON.stringify(ids));
  return ids;
}

export const useBookmarks = create<BookmarksState>((set, get) => ({
  ids: loadBookmarks(),
  /** Qaytaradi: endi saqlanganmi. */
  toggle: (id) => {
    const has = get().ids.includes(id);
    set({ ids: persist(has ? get().ids.filter((x) => x !== id) : [...get().ids, id].slice(-MAX)) });
    return !has;
  },
  merge: (incoming) => set({ ids: persist([...new Set([...get().ids, ...incoming])].slice(-MAX)) }),
  clear: () => set({ ids: persist([]) }),
}));

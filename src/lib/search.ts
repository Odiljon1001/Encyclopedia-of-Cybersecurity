import { normalizeText } from './text';
import { groupOf } from '@/data/content';
import type { Entry } from '@/types';

export type SortMode = 'alpha' | 'year-asc' | 'year-desc';

export interface SearchOptions {
  query?: string;
  group?: string;
  sort?: SortMode;
}

/**
 * 1–2 harfli so‘rov: faqat nomi shu harflardan boshlanadigan mavzular (harf bo‘yicha qidiruv).
 * 3+ harf: nom, turkum va tavsif ichidan qidiriladi.
 */
export function matchesQuery(entry: Entry, rawQuery: string): boolean {
  const q = normalizeText(rawQuery.trim());
  if (!q) return true;
  const name = normalizeText(`${entry.n} ${entry.key ?? ''}`);
  if (q.length <= 2) {
    return name.split(/[^a-z0-9Ѐ-ӿ]+/).some((w) => w.startsWith(q));
  }
  return normalizeText(`${entry.n} ${entry.key ?? ''} ${groupOf(entry)} ${entry.ta}`).includes(q);
}

export function sortEntries(list: readonly Entry[], sort: SortMode): Entry[] {
  const copy = [...list];
  const byName = (a: Entry, b: Entry) => a.n.localeCompare(b.n, 'en', { sensitivity: 'base' });
  if (sort === 'year-asc') return copy.sort((a, b) => a.y - b.y || byName(a, b));
  if (sort === 'year-desc') return copy.sort((a, b) => b.y - a.y || byName(a, b));
  return copy.sort(byName);
}

export function searchEntries(list: readonly Entry[], opts: SearchOptions = {}): Entry[] {
  const { query = '', group = '', sort = 'alpha' } = opts;
  const filtered = list.filter(
    (e) => (!group || groupOf(e) === group) && matchesQuery(e, query),
  );
  return sortEntries(filtered, sort);
}

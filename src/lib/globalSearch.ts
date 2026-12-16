import { normalizeText } from './text';

export type HitKind = 'mavzu' | 'atama' | 'mashq' | 'kripto' | 'hodisa' | 'kod' | 'sahifa';

export const KIND_LABEL: Record<HitKind, string> = {
  mavzu: 'Mavzu',
  atama: 'Atama',
  mashq: 'Mashq',
  kripto: 'Kripto lab',
  hodisa: 'Hodisa',
  kod: 'Kod',
  sahifa: 'Sahifa',
};

const KIND_ORDER: HitKind[] = ['sahifa', 'mavzu', 'atama', 'mashq', 'kripto', 'hodisa', 'kod'];

export interface SearchItem {
  kind: HitKind;
  title: string;
  sub: string;
  to: string;
  /** Qidiruv uchun normallashtirilgan nom va matn (indeks qurilganda bir marta hisoblanadi) */
  t: string;
  h: string;
}

export function makeItem(kind: HitKind, title: string, sub: string, to: string, extra = ''): SearchItem {
  return { kind, title, sub, to, t: normalizeText(title), h: normalizeText(`${sub} ${extra}`) };
}

export function scoreItem(item: SearchItem, q: string): number {
  if (!q) return 0;
  const words = item.t.split(/[^a-z0-9Ѐ-ӿ]+/).filter(Boolean);
  if (q.length <= 2) {
    if (item.t.startsWith(q)) return 3;
    return words.some((w) => w.startsWith(q)) ? 2 : 0;
  }
  if (item.t.startsWith(q)) return 4;
  if (words.some((w) => w.startsWith(q))) return 3;
  if (item.t.includes(q)) return 2;
  return item.h.includes(q) ? 1 : 0;
}

export function searchIndex(items: readonly SearchItem[], rawQuery: string, limit = 30): SearchItem[] {
  const q = normalizeText(rawQuery.trim());
  if (!q) return [];
  return items
    .map((item) => ({ item, score: scoreItem(item, q) }))
    .filter((x) => x.score > 0)
    .sort(
      (a, b) =>
        b.score - a.score ||
        KIND_ORDER.indexOf(a.item.kind) - KIND_ORDER.indexOf(b.item.kind) ||
        a.item.title.localeCompare(b.item.title, 'en', { sensitivity: 'base' }),
    )
    .slice(0, limit)
    .map((x) => x.item);
}

import { normalizeText } from './text';

export function filterGlossary<T extends { a: string; d: string }>(list: readonly T[], query: string): T[] {
  const q = normalizeText(query.trim());
  const sorted = [...list].sort((x, y) => x.a.localeCompare(y.a, 'en', { sensitivity: 'base' }));
  if (!q) return sorted;
  if (q.length <= 2) return sorted.filter((g) => normalizeText(g.a).startsWith(q));
  return sorted.filter((g) => normalizeText(`${g.a} ${g.d}`).includes(q));
}

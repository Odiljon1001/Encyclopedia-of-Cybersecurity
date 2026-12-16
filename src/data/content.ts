import type { Entry, GlossaryItem, LabDef, MetaInfo, OsiLayer, SectionId } from '@/types';
import raw from './content.generated.json';
import osiRaw from './osi.generated.json';

interface ContentShape {
  entries: Entry[];
  categories: Record<SectionId, string[]>;
  typeMeta: Record<string, MetaInfo>;
  catMeta: Record<string, MetaInfo>;
  glossary: GlossaryItem[];
  labs: LabDef[];
}

/** Ma’lumot fayli buzilgan bo‘lsa, ilova ishga tushmasdan oldin aniq xato beradi. */
export function assertContent(c: ContentShape): ContentShape {
  const ids = new Set<string>();
  for (const e of c.entries) {
    if (!e.id || !e.n || !e.ta) throw new Error(`Mavzuda majburiy maydon yo‘q: ${e.id}`);
    if (ids.has(e.id)) throw new Error(`Dublikat ID: ${e.id}`);
    ids.add(e.id);
  }
  for (const l of c.labs) {
    if (l.opts.length < 2 || l.ans < 0 || l.ans >= l.opts.length) {
      throw new Error(`Mashq noto‘g‘ri: ${l.id}`);
    }
  }
  return c;
}

export const content = assertContent(raw as unknown as ContentShape);
export const osiLayers = osiRaw as unknown as OsiLayer[];

export const entries: Entry[] = content.entries;
export const entryById: ReadonlyMap<string, Entry> = new Map(entries.map((e) => [e.id, e]));
export const glossary: GlossaryItem[] = content.glossary;
export const labs: LabDef[] = content.labs;

export function entriesOf(section: SectionId): Entry[] {
  return entries.filter((e) => e.section === section);
}

export function categoriesOf(section: SectionId): string[] {
  return content.categories[section] ?? [];
}

/** Mavzuning turkumi/turi: hujumlarda `t`, qolganlarida `cat`. */
export function groupOf(e: Entry): string {
  return (e.section === 'atk' ? e.t : e.cat) ?? '';
}

export function metaOf(e: Entry): MetaInfo {
  const fallback: MetaInfo = { i: e.section === 'atk' ? 'vuln' : 'book', h: e.section === 'atk' ? 350 : 228, d: '' };
  const g = groupOf(e);
  return (e.section === 'atk' ? content.typeMeta[g] : content.catMeta[g]) ?? fallback;
}

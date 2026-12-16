import type { Result, SectionId } from '@/types';

/** content/overrides.json bilan bir xil format (scripts/lib/overrides.mjs tekshiradi). */
export const OVERRIDES_VERSION = 1;
export const EDITABLE_KEYS = ['n', 'yr', 'ta', 'tl', 'cat', 'kim', 'L', 't', 'davr', 'tas', 'kel', 'mua', 'zai', 'mex', 'oqi', 're', 'hi', 'so', 'key', 'qat', 'qan', 'qay', 'afz', 'kam', 'mis', 'g', 'm', 'fo', 'es', 'odd'] as const;
export type EditableKey = (typeof EDITABLE_KEYS)[number];
export const ID_RE = /^[a-z0-9][a-z0-9-]{2,60}$/;
export const MAX_LEN = 5000;
export const MAX_FILE_BYTES = 500_000;

export type Fields = Partial<Record<EditableKey, string>>;
export interface NewEntry extends Fields {
  id: string;
  /** Mavzu oxiridagi «O‘zingizni tekshiring»: [savol, javob] */
  sv?: [string, string];
  section: SectionId;
  n: string;
  ta: string;
}
export interface OverridesFile {
  version: 1;
  edit: Record<string, Fields>;
  add: NewEntry[];
  hide: string[];
}

export const emptyOverrides = (): OverridesFile => ({ version: OVERRIDES_VERSION, edit: {}, add: [], hide: [] });
export const isEmpty = (o: OverridesFile): boolean => Object.keys(o.edit).length === 0 && o.add.length === 0 && o.hide.length === 0;
export const changeCount = (o: OverridesFile): number => Object.keys(o.edit).length + o.add.length + o.hide.length;

const SECTION_IDS: readonly string[] = ['atk', 'crypt', 'proto', 'fw', 'tl', 'fund', 'std'];

/** Yangi mavzu shaklini tekshiradi (xabarlar maydon bo‘yicha). */
export function validateNewEntry(e: NewEntry, takenIds: ReadonlySet<string>): Result<NewEntry> {
  if (!ID_RE.test(e.id)) return { ok: false, field: 'id', error: 'ID: faqat a-z, 0-9 va «-», 3–61 belgi.' };
  if (takenIds.has(e.id)) return { ok: false, field: 'id', error: 'Bu ID band.' };
  if (!SECTION_IDS.includes(e.section)) return { ok: false, field: 'section', error: 'Bo‘limni tanlang.' };
  if (!e.n.trim()) return { ok: false, field: 'n', error: 'Nomini kiriting.' };
  if (!e.ta.trim()) return { ok: false, field: 'ta', error: 'Qisqa tavsifni kiriting.' };
  for (const k of EDITABLE_KEYS) {
    const v = e[k];
    if (typeof v === 'string' && v.length > MAX_LEN) return { ok: false, field: k, error: `Matn ${MAX_LEN} belgidan oshmasligi kerak.` };
  }
  return { ok: true, value: e };
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);

/** Yuklangan faylni tekshiradi; faqat ma’lum maydonlar o‘tadi. */
export function parseOverrides(text: string): Result<OverridesFile> {
  if (text.length > MAX_FILE_BYTES) return { ok: false, error: 'Fayl juda katta.' };
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Fayl JSON emas.' };
  }
  if (!isRecord(raw) || raw['version'] !== OVERRIDES_VERSION) return { ok: false, error: 'Noto‘g‘ri format (version 1 kerak).' };
  const out = emptyOverrides();
  const pick = (src: Record<string, unknown>): Fields => {
    const f: Fields = {};
    for (const k of EDITABLE_KEYS) {
      const v = src[k];
      if (typeof v === 'string' && v.length <= MAX_LEN) f[k] = v;
    }
    return f;
  };
  const edit = raw['edit'];
  if (isRecord(edit)) for (const [id, patch] of Object.entries(edit)) if (isRecord(patch)) out.edit[id] = pick(patch);
  const add = raw['add'];
  if (Array.isArray(add)) {
    for (const a of add) {
      if (!isRecord(a) || typeof a['id'] !== 'string' || typeof a['section'] !== 'string') continue;
      const sv = a['sv'];
      const svPair: [string, string] | null =
        Array.isArray(sv) && sv.length === 2 && sv.every((x): x is string => typeof x === 'string' && x.length <= MAX_LEN) ? [sv[0] as string, sv[1] as string] : null;
      const ne = { id: a['id'], section: a['section'] as SectionId, n: '', ta: '', ...pick(a), ...(svPair ? { sv: svPair } : {}) };
      const ok = validateNewEntry(ne, new Set());
      if (ok.ok) out.add.push(ne);
    }
  }
  const hide = raw['hide'];
  if (Array.isArray(hide)) out.hide = hide.filter((x): x is string => typeof x === 'string');
  return { ok: true, value: out };
}

export const serializeOverrides = (o: OverridesFile): string => `${JSON.stringify(o, null, 2)}\n`;

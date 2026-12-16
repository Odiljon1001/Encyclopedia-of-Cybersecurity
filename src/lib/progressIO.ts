import type { PublicProfile, Result } from '@/types';
import { sanitizePrefs } from './studentPrefs';
import type { StudentPrefs } from './studentPrefs';

/** Faylga faqat rejim va pochta yoziladi: avtomatik yuborishga rozilik fayl orqali o‘tmaydi. */
export type ExportedPrefs = Pick<StudentPrefs, 'learningMode' | 'teacherEmail'>;

export const EXPORT_APP = 'cyber-encyclopedia';
export const EXPORT_VERSION = 1;
export const MAX_IMPORT_BYTES = 200_000;

export interface ProgressExport {
  app: typeof EXPORT_APP;
  version: typeof EXPORT_VERSION;
  exportedAt: string;
  login: string;
  read: string[];
  labs: string[];
  bookmarks: string[];
  prefs?: ExportedPrefs;
}

export function buildExport(user: PublicProfile, bookmarks: readonly string[], now: Date = new Date(), prefs?: StudentPrefs): ProgressExport {
  return {
    app: EXPORT_APP,
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    login: user.login,
    read: [...user.read],
    labs: [...user.labs],
    bookmarks: [...bookmarks],
    ...(prefs ? { prefs: { learningMode: prefs.learningMode, teacherEmail: prefs.teacherEmail } } : {}),
  };
}

export interface AllowedIds {
  read: ReadonlySet<string>;
  labs: ReadonlySet<string>;
}

export interface ParsedImport {
  read: string[];
  labs: string[];
  bookmarks: string[];
  /** Noma’lum identifikatorlar tufayli tashlab yuborilganlar soni */
  dropped: number;
  prefs?: ExportedPrefs;
}

const isStrings = (v: unknown): v is string[] => Array.isArray(v) && v.every((x) => typeof x === 'string');

/**
 * Faylni qat’iy tekshiradi: faqat ma’lum identifikatorlar qabul qilinadi.
 * XP faylda saqlanmaydi (soxtalashtirib bo‘lmasligi uchun), u o‘qilgan/bajarilganlardan qayta hisoblanadi.
 */
export function parseExport(text: string, allowed: AllowedIds): Result<ParsedImport> {
  if (text.length > MAX_IMPORT_BYTES) return { ok: false, error: 'Fayl juda katta (200 KB dan oshmasligi kerak).' };
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: 'Fayl JSON formatida emas.' };
  }
  if (typeof data !== 'object' || data === null) return { ok: false, error: 'Fayl tuzilishi noto‘g‘ri.' };
  const d = data as Record<string, unknown>;
  if (d.app !== EXPORT_APP) return { ok: false, error: 'Bu fayl ushbu ensiklopediyadan eksport qilinmagan.' };
  if (d.version !== EXPORT_VERSION) return { ok: false, error: 'Fayl versiyasi qo‘llab-quvvatlanmaydi.' };
  if (!isStrings(d.read) || !isStrings(d.labs) || !isStrings(d.bookmarks)) {
    return { ok: false, error: 'Fayl maydonlari noto‘g‘ri (read, labs, bookmarks ro‘yxat bo‘lishi kerak).' };
  }
  const read = [...new Set(d.read.filter((id) => allowed.read.has(id)))];
  const labs = [...new Set(d.labs.filter((id) => allowed.labs.has(id)))];
  const bookmarks = [...new Set(d.bookmarks.filter((id) => allowed.read.has(id)))];
  const dropped = d.read.length + d.labs.length + d.bookmarks.length - read.length - labs.length - bookmarks.length;
  const prefs = d.prefs === undefined ? undefined : sanitizePrefs(d.prefs);
  return { ok: true, value: { read, labs, bookmarks, dropped, ...(prefs ? { prefs: { learningMode: prefs.learningMode, teacherEmail: prefs.teacherEmail } } : {}) } };
}

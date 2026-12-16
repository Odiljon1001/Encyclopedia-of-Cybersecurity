import type { KV } from './storage';

export type LearningMode = 'guided' | 'open';

export interface StudentPrefs {
  learningMode: LearningMode;
  /** O‘qituvchi pochtasi (ixtiyoriy) */
  teacherEmail: string;
  /** Hisobotni uchinchi tomon xizmati (EmailJS) orqali avtomatik yuborishga rozilik */
  autoSendConsent: boolean;
}

export const DEFAULT_PREFS: StudentPrefs = { learningMode: 'guided', teacherEmail: '', autoSendConsent: false };

const EMAIL_RE = /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[A-Za-z]{2,}$/;
export const isValidEmail = (s: string): boolean => s.length <= 120 && EMAIL_RE.test(s);

export const prefsKey = (login: string | undefined): string => `enc.prefs.v1:${login ?? '_guest'}`;

/** Har qanday kiritishni xavfsiz StudentPrefs ga aylantiradi: noto‘g‘ri maydonlar standart qiymatga tushadi. */
export function sanitizePrefs(raw: unknown): StudentPrefs {
  if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return { ...DEFAULT_PREFS };
  const r = raw as Record<string, unknown>;
  const email = typeof r.teacherEmail === 'string' ? r.teacherEmail.trim() : '';
  return {
    learningMode: r.learningMode === 'open' ? 'open' : 'guided',
    teacherEmail: isValidEmail(email) ? email : '',
    autoSendConsent: r.autoSendConsent === true,
  };
}

export function loadPrefs(kv: KV, login: string | undefined): StudentPrefs {
  try {
    return sanitizePrefs(JSON.parse(kv.get(prefsKey(login)) ?? 'null'));
  } catch {
    return { ...DEFAULT_PREFS };
  }
}

export function savePrefs(kv: KV, login: string | undefined, prefs: StudentPrefs): void {
  kv.set(prefsKey(login), JSON.stringify(prefs));
}

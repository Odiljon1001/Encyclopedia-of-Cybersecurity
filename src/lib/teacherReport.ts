import type { KV } from './storage';

export type EmailStatus = 'sent' | 'queued' | 'manual' | 'disabled';

export interface ReportRecord {
  moduleId: string;
  trackId: string;
  moduleTitle: string;
  trackTitle: string;
  completedAtIso: string;
  date: string;
  time: string;
  code: string;
  subject: string;
  text: string;
  emailStatus: EmailStatus;
}

export interface ReportState {
  /** Allaqachon ko‘rib chiqilgan (hisobot tuzilgan yoki jimgina qayd etilgan) modullar */
  seen: string[];
  records: ReportRecord[];
}

const pad = (n: number): string => String(n).padStart(2, '0');

/** Qurilmaning mahalliy vaqti bo‘yicha «DD.MM.YYYY» va «HH:MM». */
export function formatDateTime(d: Date): { date: string; time: string } {
  return { date: `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()}`, time: `${pad(d.getHours())}:${pad(d.getMinutes())}` };
}

/** cyrb53: tez, deterministik xesh (kriptografik emas). */
function cyrb53(str: string): number {
  let h1 = 0xdeadbeef;
  let h2 = 0x41c6ce57;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    h1 = Math.imul(h1 ^ ch, 2654435761);
    h2 = Math.imul(h2 ^ ch, 1597334677);
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
  h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
  return 4294967296 * (2097151 & h2) + (h1 >>> 0);
}

/**
 * Hisobotning tekshiruv kodi: bir xil kirishda doim bir xil. Bu matn xatosini aniqlash uchun nazorat
 * yig‘indisi, soxtalashtirishdan himoya EMAS: hammasi talabaning brauzerida hisoblanadi.
 */
export function verificationCode(login: string, moduleId: string, completedAtIso: string): string {
  const s = cyrb53(`${login}|${moduleId}|${completedAtIso}`).toString(36).toUpperCase().padStart(10, '0').slice(-10);
  return `${s.slice(0, 5)}-${s.slice(5)}`;
}

export interface ReportInput {
  login: string;
  fio: string;
  yonalish: string;
  kurs: string;
  xp: number;
  moduleId: string;
  moduleTitle: string;
  trackId: string;
  trackTitle: string;
  now: Date;
}

export function buildReport(i: ReportInput): Omit<ReportRecord, 'emailStatus'> {
  const { date, time } = formatDateTime(i.now);
  const completedAtIso = i.now.toISOString();
  const code = verificationCode(i.login, i.moduleId, completedAtIso);
  const uz = `Talaba ${i.fio} (${i.yonalish}, ${i.kurs}-kurs) «${i.moduleTitle}» modulini ${date} kuni soat ${time} da tugatdi.`;
  const ru = `Студент ${i.fio} из ${i.yonalish} ${i.kurs} курс закончил модуль «${i.moduleTitle}» ${date} в ${time}.`;
  const text = [
    uz,
    ru,
    '',
    `O‘quv yo‘li / Путь: ${i.trackTitle}`,
    `Umumiy XP / Всего XP: ${i.xp}`,
    `Tekshiruv kodi / Код: ${code}`,
    '',
    'Eslatma: xabar talabaning brauzerida avtomatik tuzilgan va mustaqil tasdiq hisoblanmaydi. / Сообщение сформировано в браузере студента и не является независимым подтверждением.',
  ].join('\n');
  return { moduleId: i.moduleId, trackId: i.trackId, moduleTitle: i.moduleTitle, trackTitle: i.trackTitle, completedAtIso, date, time, code, subject: `Modul yakunlandi: ${i.moduleTitle} (${i.fio})`, text };
}

export const mailtoUrl = (to: string, r: Pick<ReportRecord, 'subject' | 'text'>): string =>
  `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(r.subject)}&body=${encodeURIComponent(r.text)}`;

export interface EmailJsConfig {
  serviceId: string;
  templateId: string;
  publicKey: string;
}

/** Vite env dan sozlama; uchala kalit ham bo‘lmasa null (EmailJS o‘chiq). */
export function emailJsConfig(env: Readonly<Record<string, unknown>>): EmailJsConfig | null {
  const s = env.VITE_EMAILJS_SERVICE_ID;
  const t = env.VITE_EMAILJS_TEMPLATE_ID;
  const k = env.VITE_EMAILJS_PUBLIC_KEY;
  return typeof s === 'string' && s && typeof t === 'string' && t && typeof k === 'string' && k ? { serviceId: s, templateId: t, publicKey: k } : null;
}

export type FetchLike = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal }) => Promise<{ ok: boolean; status: number }>;

export const EMAILJS_URL = 'https://api.emailjs.com/api/v1.0/email/send';

/**
 * EmailJS REST orqali yuboradi. Natija: 'sent'; tarmoq xatosi yoki 429/5xx → 'queued' (keyinroq qayta uriniladi);
 * boshqa HTTP xatolari (sozlama noto‘g‘ri) → 'manual' (qayta urinish foydasiz, qo‘lda yuborish).
 */
export async function sendViaEmailJs(cfg: EmailJsConfig, to: string, r: Pick<ReportRecord, 'subject' | 'text' | 'code'>, fetchFn: FetchLike): Promise<EmailStatus> {
  try {
    const ctrl = typeof AbortController === 'undefined' ? null : new AbortController();
    const timer = ctrl ? setTimeout(() => ctrl.abort(), 10_000) : null;
    const res = await fetchFn(EMAILJS_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ service_id: cfg.serviceId, template_id: cfg.templateId, user_id: cfg.publicKey, template_params: { to_email: to, subject: r.subject, message: r.text, code: r.code } }),
      ...(ctrl ? { signal: ctrl.signal } : {}),
    });
    if (timer) clearTimeout(timer);
    if (res.ok) return 'sent';
    return res.status === 429 || res.status >= 500 ? 'queued' : 'manual';
  } catch {
    return 'queued';
  }
}

/** Dastlabki holat: pochta yo‘q → disabled; EmailJS + rozilik bor → queued (yuborishga tayyor); aks holda manual. */
export function initialStatus(teacherEmail: string, cfg: EmailJsConfig | null, consent: boolean): EmailStatus {
  if (!teacherEmail) return 'disabled';
  return cfg && consent ? 'queued' : 'manual';
}

export const STATUS_LABEL: Record<EmailStatus, string> = {
  sent: 'Yuborildi',
  queued: 'Navbatda (tarmoq kutilmoqda)',
  manual: 'Qo‘lda yuborish kerak',
  disabled: 'O‘qituvchi pochtasi kiritilmagan',
};

const MAX_RECORDS = 200;
const stateKey = (login: string): string => `enc.reports.v1:${login}`;

export function loadReportState(kv: KV, login: string): ReportState | null {
  try {
    const raw: unknown = JSON.parse(kv.get(stateKey(login)) ?? 'null');
    if (typeof raw !== 'object' || raw === null) return null;
    const r = raw as Record<string, unknown>;
    if (!Array.isArray(r.seen) || !r.seen.every((x) => typeof x === 'string') || !Array.isArray(r.records)) return null;
    const statuses: readonly string[] = ['sent', 'queued', 'manual', 'disabled'];
    const records = r.records.filter((x): x is ReportRecord => typeof x === 'object' && x !== null && typeof (x as ReportRecord).moduleId === 'string' && statuses.includes((x as ReportRecord).emailStatus) && typeof (x as ReportRecord).text === 'string');
    return { seen: r.seen as string[], records };
  } catch {
    return null;
  }
}

export function saveReportState(kv: KV, login: string, state: ReportState): void {
  kv.set(stateKey(login), JSON.stringify({ seen: state.seen, records: state.records.slice(-MAX_RECORDS) }));
}

export interface DetectResult {
  /** Hisobot tuzilishi kerak bo‘lgan yangi modullar */
  fresh: string[];
  /** Hammasi jimgina «ko‘rilgan» deb belgilanadi */
  seen: string[];
  /** true: birinchi ishga tushish yoki ommaviy import: hisobot tuzilmaydi */
  silent: boolean;
}

/** Bir vaqtda shuncha moduldan ko‘p yangi bo‘lsa, bu import deb hisoblanadi (xatlar yog‘ib ketmasin). */
export const BULK_LIMIT = 3;

export function detectNewCompletions(state: ReportState | null, completedIds: readonly string[]): DetectResult {
  if (state === null) return { fresh: [], seen: [...completedIds], silent: true };
  const fresh = completedIds.filter((id) => !state.seen.includes(id));
  const seen = [...new Set([...state.seen, ...completedIds])];
  if (fresh.length > BULK_LIMIT) return { fresh: [], seen, silent: true };
  return { fresh, seen, silent: false };
}

/**
 * Navbatdagi («queued») hisobotlarni yuborishga urinadi; holatlarni saqlaydi. Yuborilganlar sonini qaytaradi.
 * Qayta urinish faqat EmailJS sozlangan, pochta kiritilgan va rozilik berilganda amalga oshadi.
 */
export async function flushQueue(kv: KV, login: string, cfg: EmailJsConfig | null, to: string, consent: boolean, fetchFn: FetchLike): Promise<number> {
  if (!cfg || !to || !consent) return 0;
  const state = loadReportState(kv, login);
  if (!state) return 0;
  let sent = 0;
  for (const rec of state.records.filter((r) => r.emailStatus === 'queued')) {
    const status = await sendViaEmailJs(cfg, to, rec, fetchFn);
    const fresh = loadReportState(kv, login) ?? state; // boshqa yorliq o‘zgartirgan bo‘lishi mumkin
    saveReportState(kv, login, { ...fresh, records: fresh.records.map((r) => (r.moduleId === rec.moduleId && r.completedAtIso === rec.completedAtIso ? { ...r, emailStatus: status } : r)) });
    if (status === 'sent') sent++;
  }
  return sent;
}

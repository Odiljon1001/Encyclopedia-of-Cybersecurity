import type { KV } from './storage';

interface Timed {
  at: string;
}

/** Eng yangi yozuv vaqti (ISO) yoki bo‘sh satr. */
export function latestAt(items: readonly Timed[]): string {
  let best = '';
  let bestMs = -Infinity;
  for (const it of items) {
    const ms = Date.parse(it.at);
    if (ms > bestMs) {
      bestMs = ms;
      best = it.at;
    }
  }
  return best;
}

/** `seenAt` dan keyin qo‘shilgan yozuvlar soni. seenAt bo‘sh/yaroqsiz bo‘lsa, hammasi o‘qilmagan. */
export function unreadCount(items: readonly Timed[], seenAt: string): number {
  const seen = Date.parse(seenAt);
  return items.filter((it) => !(Date.parse(it.at) <= seen)).length;
}

const pad = (n: number) => String(n).padStart(2, '0');
/** Berilgan vaqt mintaqasida (yoki brauzer mintaqasida) «YYYY-MM-DD» */
export function dayKey(iso: string, timeZone?: string): string {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(iso));
  return parts;
}
export function timeLabel(iso: string, timeZone?: string): string {
  const d = new Intl.DateTimeFormat('en-GB', { timeZone, hour: '2-digit', minute: '2-digit', hour12: false }).formatToParts(new Date(iso));
  const h = d.find((p) => p.type === 'hour')?.value ?? '00';
  const m = d.find((p) => p.type === 'minute')?.value ?? '00';
  return `${pad(Number(h) % 24)}:${m}`;
}

/** Kunlar bo‘yicha guruhlash; tartib kiruvchi massivdagidek qoladi. */
export function groupByDay<T extends Timed>(items: readonly T[], timeZone?: string): { day: string; items: T[] }[] {
  const out: { day: string; items: T[] }[] = [];
  for (const it of items) {
    const day = dayKey(it.at, timeZone);
    const last = out[out.length - 1];
    if (last && last.day === day) last.items.push(it);
    else out.push({ day, items: [it] });
  }
  return out;
}

const KEY = 'enc:changelog-seen';
export const getSeenAt = (kv: KV): string => kv.get(KEY) ?? '';
export const saveSeenAt = (kv: KV, at: string): void => {
  if (at) kv.set(KEY, at);
};

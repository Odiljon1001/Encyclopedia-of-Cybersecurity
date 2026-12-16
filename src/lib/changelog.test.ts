import { describe, expect, it } from 'vitest';
import { dayKey, getSeenAt, groupByDay, latestAt, saveSeenAt, timeLabel, unreadCount } from './changelog';
import { memoryKV } from './storage';

const items = [
  { at: '2026-12-01T13:45:00+05:00' },
  { at: '2026-12-01T12:37:00+05:00' },
  { at: '2026-11-30T22:39:00+05:00' },
];

describe('changelog', () => {
  it('eng yangi vaqt', () => {
    expect(latestAt(items)).toBe('2026-12-01T13:45:00+05:00');
    expect(latestAt([])).toBe('');
  });
  it('o‘qilmaganlar soni: bo‘sh seenAt da hammasi, so‘ng faqat yangilari', () => {
    expect(unreadCount(items, '')).toBe(3);
    expect(unreadCount(items, 'yaroqsiz')).toBe(3);
    expect(unreadCount(items, '2026-12-01T12:37:00+05:00')).toBe(1);
    expect(unreadCount(items, latestAt(items))).toBe(0);
  });
  it('kun va vaqt belgilangan mintaqada', () => {
    expect(dayKey('2026-12-01T23:30:00+05:00', 'Asia/Tashkent')).toBe('2026-12-01');
    expect(dayKey('2026-12-01T23:30:00+05:00', 'UTC')).toBe('2026-12-01');
    expect(dayKey('2026-12-02T01:30:00+05:00', 'UTC')).toBe('2026-12-01');
    expect(timeLabel('2026-12-01T13:45:00+05:00', 'Asia/Tashkent')).toBe('13:45');
    expect(timeLabel('2026-12-01T00:05:00+05:00', 'Asia/Tashkent')).toBe('00:05');
  });
  it('kunlar bo‘yicha guruhlash tartibni saqlaydi', () => {
    const g = groupByDay(items, 'Asia/Tashkent');
    expect(g.map((x) => x.day)).toEqual(['2026-12-01', '2026-11-30']);
    expect(g[0]?.items).toHaveLength(2);
  });
  it('ko‘rilgan vaqt saqlanadi', () => {
    const kv = memoryKV();
    expect(getSeenAt(kv)).toBe('');
    saveSeenAt(kv, '2026-12-01T13:45:00+05:00');
    expect(getSeenAt(kv)).toBe('2026-12-01T13:45:00+05:00');
    saveSeenAt(kv, '');
    expect(getSeenAt(kv)).toBe('2026-12-01T13:45:00+05:00');
  });
});

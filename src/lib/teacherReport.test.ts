import { describe, expect, it, vi } from 'vitest';
import { memoryKV } from './storage';
import { sanitizePrefs, isValidEmail, loadPrefs, savePrefs } from './studentPrefs';
import { BULK_LIMIT, buildReport, detectNewCompletions, emailJsConfig, flushQueue, formatDateTime, initialStatus, loadReportState, mailtoUrl, saveReportState, sendViaEmailJs, verificationCode } from './teacherReport';
import type { FetchLike, ReportRecord } from './teacherReport';

const INPUT = { login: 'vali01', fio: 'Aliyev Vali Karim', yonalish: 'Kiberxavfsizlik', kurs: '3', xp: 215, moduleId: 'soc-1', moduleTitle: 'Hujum qanday ko‘rinadi', trackId: 'soc', trackTitle: 'SOC tahlilchisi', now: new Date(2026, 11, 3, 13, 5) };

describe('sana va vaqt formati', () => {
  it('DD.MM.YYYY va HH:MM, bir xonali sonlar nol bilan', () => {
    expect(formatDateTime(new Date(2026, 0, 2, 3, 4))).toEqual({ date: '02.01.2026', time: '03:04' });
    expect(formatDateTime(new Date(2026, 11, 31, 23, 59))).toEqual({ date: '31.12.2026', time: '23:59' });
  });
});

describe('hisobot matni', () => {
  it('o‘zbek va rus shabloni, sana, vaqt, kod mavjud', () => {
    const r = buildReport(INPUT);
    expect(r.date).toBe('03.12.2026');
    expect(r.time).toBe('13:05');
    expect(r.text).toContain('Talaba Aliyev Vali Karim (Kiberxavfsizlik, 3-kurs) «Hujum qanday ko‘rinadi» modulini 03.12.2026 kuni soat 13:05 da tugatdi.');
    expect(r.text).toContain('Студент Aliyev Vali Karim из Kiberxavfsizlik 3 курс закончил модуль «Hujum qanday ko‘rinadi» 03.12.2026 в 13:05.');
    expect(r.text).toContain(r.code);
    expect(r.text).toContain('XP / Всего XP: 215');
    expect(r.subject).toContain('Hujum qanday ko‘rinadi');
  });
  it('tekshiruv kodi deterministik va kirishga bog‘liq', () => {
    const a = verificationCode('vali01', 'soc-1', '2026-12-03T08:05:00.000Z');
    expect(a).toBe(verificationCode('vali01', 'soc-1', '2026-12-03T08:05:00.000Z'));
    expect(a).toMatch(/^[0-9A-Z]{5}-[0-9A-Z]{5}$/);
    expect(a).not.toBe(verificationCode('vali01', 'soc-2', '2026-12-03T08:05:00.000Z'));
    expect(a).not.toBe(verificationCode('boshqa', 'soc-1', '2026-12-03T08:05:00.000Z'));
  });
  it('mailto havolasi maxsus belgilarni kodlaydi', () => {
    const url = mailtoUrl('ustoz@uni.uz', { subject: 'A & B', text: 'qator1\nqator2 «x»' });
    expect(url.startsWith('mailto:ustoz%40uni.uz?subject=A%20%26%20B&body=')).toBe(true);
    expect(url).toContain('qator1%0Aqator2');
  });
});

describe('holatlar va EmailJS', () => {
  const cfg = { serviceId: 's', templateId: 't', publicKey: 'k' };
  it('emailJsConfig: uchala kalit kerak', () => {
    expect(emailJsConfig({})).toBeNull();
    expect(emailJsConfig({ VITE_EMAILJS_SERVICE_ID: 's', VITE_EMAILJS_TEMPLATE_ID: 't' })).toBeNull();
    expect(emailJsConfig({ VITE_EMAILJS_SERVICE_ID: 's', VITE_EMAILJS_TEMPLATE_ID: 't', VITE_EMAILJS_PUBLIC_KEY: 'k' })).toEqual(cfg);
  });
  it('initialStatus', () => {
    expect(initialStatus('', cfg, true)).toBe('disabled');
    expect(initialStatus('a@b.uz', null, true)).toBe('manual');
    expect(initialStatus('a@b.uz', cfg, false)).toBe('manual');
    expect(initialStatus('a@b.uz', cfg, true)).toBe('queued');
  });
  it('sendViaEmailJs: sent / tarmoq xatosi → queued / 5xx → queued / 4xx → manual', async () => {
    const r = { subject: 's', text: 'x', code: 'C' };
    const ok: FetchLike = vi.fn(() => Promise.resolve({ ok: true, status: 200 }));
    expect(await sendViaEmailJs(cfg, 'a@b.uz', r, ok)).toBe('sent');
    const body = JSON.parse((vi.mocked(ok).mock.calls[0]?.[1].body) ?? '{}') as { service_id: string; user_id: string; template_params: { to_email: string } };
    expect(body.service_id).toBe('s');
    expect(body.user_id).toBe('k');
    expect(body.template_params.to_email).toBe('a@b.uz');
    expect(await sendViaEmailJs(cfg, 'a@b.uz', r, () => Promise.reject(new TypeError('offline')))).toBe('queued');
    expect(await sendViaEmailJs(cfg, 'a@b.uz', r, () => Promise.resolve({ ok: false, status: 503 }))).toBe('queued');
    expect(await sendViaEmailJs(cfg, 'a@b.uz', r, () => Promise.resolve({ ok: false, status: 429 }))).toBe('queued');
    expect(await sendViaEmailJs(cfg, 'a@b.uz', r, () => Promise.resolve({ ok: false, status: 400 }))).toBe('manual');
  });
});

describe('navbat (offline → online)', () => {
  const cfg = { serviceId: 's', templateId: 't', publicKey: 'k' };
  const rec = (n: number, st: ReportRecord['emailStatus']): ReportRecord => ({ ...buildReport({ ...INPUT, moduleId: `m${n}`, now: new Date(2026, 11, 3, 10, n) }), emailStatus: st });
  it('tarmoq yo‘q: navbatda qoladi; tarmoq qaytgach yuboriladi; rozilik yo‘q bo‘lsa tegmaydi', async () => {
    const kv = memoryKV();
    saveReportState(kv, 'u', { seen: ['m1', 'm2'], records: [rec(1, 'queued'), rec(2, 'sent')] });
    expect(await flushQueue(kv, 'u', cfg, 'a@b.uz', true, () => Promise.reject(new TypeError('offline')))).toBe(0);
    expect(loadReportState(kv, 'u')?.records.map((r) => r.emailStatus)).toEqual(['queued', 'sent']);
    expect(await flushQueue(kv, 'u', cfg, 'a@b.uz', false, () => Promise.resolve({ ok: true, status: 200 }))).toBe(0);
    expect(loadReportState(kv, 'u')?.records[0]?.emailStatus).toBe('queued');
    expect(await flushQueue(kv, 'u', null, 'a@b.uz', true, () => Promise.resolve({ ok: true, status: 200 }))).toBe(0);
    expect(await flushQueue(kv, 'u', cfg, 'a@b.uz', true, () => Promise.resolve({ ok: true, status: 200 }))).toBe(1);
    expect(loadReportState(kv, 'u')?.records.map((r) => r.emailStatus)).toEqual(['sent', 'sent']);
  });
  it('buzilgan saqlash null qaytaradi', () => {
    const kv = memoryKV({ 'enc.reports.v1:u': '{{{' });
    expect(loadReportState(kv, 'u')).toBeNull();
    kv.set('enc.reports.v1:u', JSON.stringify({ seen: [1], records: [] }));
    expect(loadReportState(kv, 'u')).toBeNull();
  });
});

describe('yangi tugallangan modullarni aniqlash', () => {
  it('birinchi ishga tushish: jimgina belgilanadi, hisobot yo‘q', () => {
    expect(detectNewCompletions(null, ['a', 'b'])).toEqual({ fresh: [], seen: ['a', 'b'], silent: true });
  });
  it('faqat yangi modul uchun hisobot; takror emas', () => {
    const st = { seen: ['a'], records: [] };
    expect(detectNewCompletions(st, ['a', 'b']).fresh).toEqual(['b']);
    expect(detectNewCompletions({ seen: ['a', 'b'], records: [] }, ['a', 'b']).fresh).toEqual([]);
  });
  it('ommaviy import: hisobotlar yog‘ilmaydi', () => {
    const many = Array.from({ length: BULK_LIMIT + 1 }, (_, i) => `m${i}`);
    const r = detectNewCompletions({ seen: [], records: [] }, many);
    expect(r.fresh).toEqual([]);
    expect(r.silent).toBe(true);
    expect(r.seen).toHaveLength(many.length);
  });
});

describe('talaba sozlamalari', () => {
  it('sanitizePrefs va email tekshiruvi', () => {
    expect(sanitizePrefs(null)).toEqual({ learningMode: 'guided', teacherEmail: '', autoSendConsent: false });
    expect(sanitizePrefs({ learningMode: 'open', teacherEmail: ' ustoz@uni.uz ', autoSendConsent: true })).toEqual({ learningMode: 'open', teacherEmail: 'ustoz@uni.uz', autoSendConsent: true });
    expect(sanitizePrefs({ learningMode: 'x', teacherEmail: 'noto‘g‘ri', autoSendConsent: 'ha' })).toEqual({ learningMode: 'guided', teacherEmail: '', autoSendConsent: false });
    expect(isValidEmail('a@b.uz')).toBe(true);
    expect(isValidEmail('a b@c.uz')).toBe(false);
    expect(isValidEmail('a@b')).toBe(false);
  });
  it('saqlash va yuklash; rejim almashtirish ma’lumotni yo‘qotmaydi', () => {
    const kv = memoryKV();
    expect(loadPrefs(kv, 'u').learningMode).toBe('guided');
    savePrefs(kv, 'u', { learningMode: 'open', teacherEmail: 'a@b.uz', autoSendConsent: false });
    expect(loadPrefs(kv, 'u')).toEqual({ learningMode: 'open', teacherEmail: 'a@b.uz', autoSendConsent: false });
    expect(loadPrefs(kv, 'boshqa').teacherEmail).toBe('');
    kv.set('enc.prefs.v1:u', '{{{');
    expect(loadPrefs(kv, 'u').learningMode).toBe('guided');
  });
});

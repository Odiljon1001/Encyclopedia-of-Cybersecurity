import { describe, expect, it } from 'vitest';
import { entries } from '@/data/content';
import { TRACKS } from '@/data/paths';
import { MODULE_TEST_MIN, moduleQuestions } from './quiz';
import { estimateMinutes, firstUndone, flattenTrack, positionInTrack, resolveStep, stepHref, trackById, trackProgress } from './paths';

describe('o‘quv yo‘llari: ma’lumot yaxlitligi', () => {
  it('trek va modul ID lari noyob, har modulda qadam bor', () => {
    const ids = TRACKS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    const mods = TRACKS.flatMap((t) => t.modules.map((m) => m.id));
    expect(new Set(mods).size).toBe(mods.length);
    for (const t of TRACKS) for (const m of t.modules) expect(m.steps.length).toBeGreaterThan(0);
  });
  it('har bir qadam mavjud mavzu, mashq, kripto lab, hodisa yoki o‘yinga ishora qiladi', () => {
    for (const t of TRACKS) for (const m of t.modules) for (const s of m.steps) {
      expect(resolveStep(s), `${t.id}/${s.kind}/${s.id}`).not.toBeNull();
    }
  });
  it('bir trek ichida qadam takrorlanmaydi', () => {
    for (const t of TRACKS) {
      const keys = flattenTrack(t).map((s) => s.progressId);
      expect(new Set(keys).size, t.id).toBe(keys.length);
    }
  });
});

describe('o‘quv yo‘llari: hisob-kitob', () => {
  const soc = trackById('soc');
  if (!soc) throw new Error('soc trek yo‘q');
  it('jarayon foizi bajarilgan qadamlardan hisoblanadi', () => {
    const steps = flattenTrack(soc);
    const done = new Set(steps.slice(0, 2).map((s) => s.progressId));
    const p = trackProgress(soc, done);
    expect(p.done).toBe(2);
    expect(p.total).toBe(steps.length);
    expect(p.percent).toBe(Math.round((2 / steps.length) * 100));
    expect(trackProgress(soc, new Set()).percent).toBe(0);
  });
  it('birinchi tugallanmagan qadam va trek yakuni', () => {
    const steps = flattenTrack(soc);
    expect(firstUndone(soc, new Set())?.progressId).toBe(steps[0]?.progressId);
    expect(firstUndone(soc, new Set(steps.slice(0, 1).map((s) => s.progressId)))?.progressId).toBe(steps[1]?.progressId);
    expect(firstUndone(soc, new Set(steps.map((s) => s.progressId)))).toBeNull();
  });
  it('mavzu o‘rni: oldingi/keyingi va modul', () => {
    const pos = positionInTrack(soc, 'fund-killchain');
    expect(pos?.index).toBe(1);
    expect(pos?.prev?.ref.id).toBe('fund-threat');
    expect(pos?.next?.ref.id).toBe('std-attack');
    expect(pos?.moduleIndex).toBe(0);
    expect(positionInTrack(soc, 'crypt-aes')).toBeNull();
  });
  it('mavzu havolasiga ?track qo‘shiladi, amaliyotga qo‘shilmaydi', () => {
    const topic = resolveStep({ kind: 'topic', id: 'fund-threat' });
    const lab = resolveStep({ kind: 'lab', id: 'lab-sqli' });
    expect(topic && stepHref(topic, 'soc')).toBe('/mavzu/fund-threat?track=soc');
    expect(lab && stepHref(lab, 'soc')).toBe('/amaliyot/lab-sqli?track=soc');
  });
  it('taxminiy vaqt musbat', () => {
    for (const t of TRACKS) expect(estimateMinutes(t)).toBeGreaterThan(0);
  });
  it('modul testi: modul oxirida, savollar yetarli va faqat modul mavzularidan', () => {
    let tests = 0;
    for (const t of TRACKS) for (const m of t.modules) {
      const idx = m.steps.findIndex((x) => x.kind === 'test');
      if (idx < 0) continue;
      tests++;
      expect(idx, `${m.id}: test oxirgi qadam bo‘lishi kerak`).toBe(m.steps.length - 1);
      const topics = m.steps.filter((x) => x.kind === 'topic').map((x) => x.id);
      const qs = moduleQuestions(topics, entries);
      expect(qs.length, m.id).toBeGreaterThanOrEqual(MODULE_TEST_MIN);
      for (const q of qs) expect(topics, `${m.id}: ${q.entryId}`).toContain(q.entryId);
    }
    expect(tests).toBeGreaterThanOrEqual(8);
  });
  it('modul testi havolasi trek va modulga olib boradi', () => {
    const s = resolveStep({ kind: 'test', id: 'zero-1' });
    expect(s?.to).toBe('/yollar/zero/zero-1/test');
    expect(s?.progressId).toBe('mtest:zero-1');
    expect(resolveStep({ kind: 'test', id: 'yoq' })).toBeNull();
  });
});

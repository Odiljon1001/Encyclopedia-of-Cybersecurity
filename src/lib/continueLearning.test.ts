import { describe, expect, it } from 'vitest';
import { TRACKS } from '@/data/paths';
import { continueTarget } from './continueLearning';
import { flattenTrack } from './paths';

const idsOf = (trackId: string, n: number): Set<string> => {
  const t = TRACKS.find((x) => x.id === trackId);
  if (!t) throw new Error(trackId);
  return new Set(flattenTrack(t).slice(0, n).map((s) => s.progressId));
};

describe('continueTarget', () => {
  it('hech narsa boshlanmagan: Boshlang‘ich yo‘l', () => {
    expect(continueTarget(new Set())?.to).toBe('/boshlash');
  });
  it('boshlangan trek: keyingi qadam, ?track bilan', () => {
    const t = continueTarget(idsOf('soc', 2));
    expect(t?.trackTitle).toBe('SOC tahlilchisi');
    expect(t?.to).toMatch(/^\/mavzu\/[^?]+\?track=soc$/);
    expect(t?.percent).toBeGreaterThan(0);
  });
  it('bir nechta boshlangan treklardan eng ilgarisi tanlanadi', () => {
    const done = new Set([...idsOf('soc', 1), ...idsOf('crypto', 8)]);
    expect(continueTarget(done)?.trackTitle).toBe('Kriptograf');
  });
  it('tugallangan trek o‘tkazib yuboriladi', () => {
    const t = TRACKS.find((x) => x.id === 'network');
    if (!t) throw new Error('network');
    const done = new Set([...flattenTrack(t).map((s) => s.progressId), ...idsOf('soc', 1)]);
    // «Tarmoq» treki tugagan: u qayta tavsiya etilmaydi (umumiy mavzular tufayli «Noldan boshlab» ham boshlangan hisoblanadi)
    const title = continueTarget(done)?.trackTitle;
    expect(title).toBeDefined();
    expect(title).not.toBe(t.title);
  });
  it('hamma treklar tugagan: null', () => {
    const all = new Set(TRACKS.flatMap((t) => flattenTrack(t).map((s) => s.progressId)));
    expect(continueTarget(all)).toBeNull();
  });
});

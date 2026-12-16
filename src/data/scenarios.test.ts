import { describe, expect, it } from 'vitest';
import { codeLibrary } from './codeLibrary';
import { scenarioById, scenarioProgressId, scenarios } from './scenarios';

describe('scenarios', () => {
  it('12 ta, id lar noyob', () => {
    expect(scenarios).toHaveLength(12);
    expect(new Set(scenarios.map((s) => s.id)).size).toBe(12);
  });
  it.each(scenarios.map((s) => [s.id, s] as const))('%s: javob indeksi va izohlar to‘g‘ri', (_id, s) => {
    expect(s.correct).toBeGreaterThanOrEqual(0);
    expect(s.correct).toBeLessThan(s.options.length);
    expect(s.why).toHaveLength(s.options.length);
    expect(s.why.every((w) => w.length > 10)).toBe(true);
  });
  it('id bo‘yicha topadi', () => {
    expect(scenarioById('S01')?.id).toBe('S01');
    expect(scenarioById('nope')).toBeUndefined();
    expect(scenarioProgressId('S01')).toBe('ir-S01');
  });
});

describe('codeLibrary', () => {
  it('18 ta namuna, kod bo‘sh emas, id noyob', () => {
    expect(codeLibrary).toHaveLength(18);
    expect(new Set(codeLibrary.map((c) => c.id)).size).toBe(18);
    expect(codeLibrary.every((c) => c.code.trim().length > 20)).toBe(true);
  });
});

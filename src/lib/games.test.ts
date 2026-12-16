import { describe, expect, it } from 'vitest';
import { buildChoices, gamePassed, getBest, nextStreak, percent, pickN, saveBest, shortTerms } from './games';
import { memoryKV } from './storage';

describe('games', () => {
  it('foiz va o‘tish chegarasi', () => {
    expect(percent(0, 0)).toBe(0);
    expect(percent(7, 10)).toBe(70);
    expect(gamePassed(7, 10)).toBe(true);
    expect(gamePassed(6, 10)).toBe(false);
  });
  it('streak', () => {
    expect(nextStreak(2, true)).toBe(3);
    expect(nextStreak(5, false)).toBe(0);
  });
  it('pickN asl massivni o‘zgartirmaydi va uzunlikni cheklaydi', () => {
    const src = [1, 2, 3, 4, 5];
    expect(pickN(src, 3)).toHaveLength(3);
    expect(pickN(src, 99)).toHaveLength(5);
    expect(src).toEqual([1, 2, 3, 4, 5]);
  });
  it('shortTerms uzun ta’riflarni tashlaydi', () => {
    const r = shortTerms([{ a: 'A', d: 'qisqa' }, { a: 'B', d: 'x'.repeat(100) }, { a: 'C', d: '' }]);
    expect(r.map((g) => g.a)).toEqual(['A']);
  });
  it('buildChoices: to‘g‘ri javob bor, takror yo‘q', () => {
    const c = buildChoices('x', ['x', 'a', 'a', 'b', 'c', 'd']);
    expect(c).toHaveLength(4);
    expect(c).toContain('x');
    expect(new Set(c).size).toBe(4);
  });
  it('buildChoices: variant kam bo‘lsa mavjudi bilan', () => {
    expect(buildChoices('x', ['a'])).toHaveLength(2);
  });
  it('rekord faqat oshganda saqlanadi', () => {
    const kv = memoryKV();
    expect(getBest(kv, 'g')).toBe(0);
    expect(saveBest(kv, 'g', 5)).toBe(true);
    expect(saveBest(kv, 'g', 3)).toBe(false);
    expect(getBest(kv, 'g')).toBe(5);
  });
});

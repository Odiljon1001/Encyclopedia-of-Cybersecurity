import { describe, expect, it } from 'vitest';
import { multiplierFor, nextOutcome } from './streak';

describe('seriya va ko‘paytirgich', () => {
  it('chegaralar: 0–2 → x1, 3–5 → x1.5, 6+ → x2', () => {
    expect([0, 1, 2].map(multiplierFor)).toEqual([1, 1, 1]);
    expect([3, 4, 5].map(multiplierFor)).toEqual([1.5, 1.5, 1.5]);
    expect([6, 7, 20].map(multiplierFor)).toEqual([2, 2, 2]);
  });
  it('to‘g‘ri javob seriyani oshiradi va ochko beradi; combo faqat daraja oshganda', () => {
    expect(nextOutcome(0, true)).toEqual({ streak: 1, multiplier: 1, points: 10, combo: false });
    expect(nextOutcome(2, true)).toEqual({ streak: 3, multiplier: 1.5, points: 15, combo: true });
    expect(nextOutcome(3, true).combo).toBe(false);
    expect(nextOutcome(5, true)).toEqual({ streak: 6, multiplier: 2, points: 20, combo: true });
  });
  it('xato javob seriyani 0 qiladi va ochko bermaydi', () => {
    expect(nextOutcome(7, false)).toEqual({ streak: 0, multiplier: 1, points: 0, combo: false });
  });
});

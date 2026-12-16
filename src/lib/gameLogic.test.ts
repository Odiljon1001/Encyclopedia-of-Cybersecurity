import { describe, expect, it } from 'vitest';
import { caesar, vigenere } from './cryptoMath';
import { byDiff, difficultyForLevel, getMode, resolveDifficulty, saveMode } from './difficulty';
import { checkPasswordTarget, crackRounds, makeCrackPuzzle, normalizeAnswer, passwordTargets } from './gameLogic';
import { memoryKV } from './storage';

describe('qiyinlik', () => {
  it('daraja bo‘yicha', () => {
    expect([1, 2, 3, 4, 5].map(difficultyForLevel)).toEqual(['easy', 'medium', 'medium', 'hard', 'hard']);
    expect(resolveDifficulty('auto', 4)).toBe('hard');
    expect(resolveDifficulty('easy', 5)).toBe('easy');
    expect(byDiff('medium', 1, 2, 3)).toBe(2);
  });
  it('rejim saqlanadi, noto‘g‘ri qiymat auto', () => {
    const kv = memoryKV();
    expect(getMode(kv)).toBe('auto');
    saveMode(kv, 'hard');
    expect(getMode(kv)).toBe('hard');
    saveMode(kv, 'auto');
    expect(getMode(kv)).toBe('auto');
    kv.set('enc:game-difficulty', 'zzz');
    expect(getMode(kv)).toBe('auto');
  });
  it('qiyinlashgan sari raundlar va maqsadlar oshadi', () => {
    expect(crackRounds('easy')).toBeLessThan(crackRounds('hard'));
    expect(passwordTargets('easy')[2]).toBeLessThan(passwordTargets('hard')[2] ?? 0);
  });
});

describe('shifr topishmog‘i', () => {
  it('oson/o‘rta: Sezar, kalit bilan ochiladi', () => {
    const p = makeCrackPuzzle('easy');
    expect(p.kind).toBe('caesar');
    expect(caesar(p.cipher, -p.shift)).toBe(p.plain);
    expect(p.shift).toBeGreaterThanOrEqual(1);
  });
  it('qiyin: Vijiner, to‘g‘ri kalit nomzodlar ichida, takror yo‘q', () => {
    const p = makeCrackPuzzle('hard');
    expect(p.kind).toBe('vigenere');
    expect(vigenere(p.cipher, p.key, true)).toBe(p.plain);
    expect(p.keyChoices).toContain(p.key);
    expect(new Set(p.keyChoices).size).toBe(4);
  });
  it('javobni solishtirish', () => {
    expect(normalizeAnswer(' Never, SHARE! ')).toBe('nevershare');
  });
});

describe('parol maqsadi', () => {
  it('umumiy parol, takror va past entropiya rad etiladi', () => {
    expect(checkPasswordTarget('Password123!', 100, 30).ok).toBe(false);
    expect(checkPasswordTarget('aaaaaaaaaaaaaaa', 100, 30).ok).toBe(false);
    const low = checkPasswordTarget('Ab1', 18, 30);
    expect(low.ok).toBe(false);
    expect(checkPasswordTarget('tulpor-qalam-5-bulut', 90, 60).ok).toBe(true);
  });
});

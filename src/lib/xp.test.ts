import { describe, expect, it } from 'vitest';
import { LEVELS } from '@/data/levels';
import { getLevel, getNextLevel, levelProgress } from './xp';

const top = LEVELS[LEVELS.length - 1]!;
const second = LEVELS[1]!;

describe('xp', () => {
  it('chegaralarda to‘g‘ri daraja', () => {
    expect(getLevel(0).lvl).toBe(1);
    expect(getLevel(second.xp - 1).lvl).toBe(1);
    expect(getLevel(second.xp).lvl).toBe(2);
    expect(getLevel(top.xp).lvl).toBe(5);
    expect(getLevel(top.xp * 10).lvl).toBe(5);
  });
  it('darajalar o‘sib boradi va oralig‘i kengayadi', () => {
    for (let i = 1; i < LEVELS.length; i++) expect(LEVELS[i]!.xp).toBeGreaterThan(LEVELS[i - 1]!.xp);
    expect(top.xp).toBeGreaterThanOrEqual(1000);
  });
  it('keyingi daraja', () => {
    expect(getNextLevel(0)?.lvl).toBe(2);
    expect(getNextLevel(top.xp)).toBeNull();
  });
  it('progress foizi', () => {
    expect(levelProgress(0)).toBe(0);
    expect(levelProgress(second.xp / 2)).toBe(50);
    expect(levelProgress(top.xp)).toBe(100);
  });
});

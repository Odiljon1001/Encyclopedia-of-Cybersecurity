import { describe, expect, it } from 'vitest';
import { entriesOf } from '@/data/content';
import { network } from '@/data/network';
import { PORTS } from '@/data/ports';
import { QUIZ_LENGTH, fromAttacks, fromNet, fromPorts, fromQa, pickQuestions } from './quiz';
import type { QuizQuestion } from './quiz';

function valid(list: QuizQuestion[]) {
  expect(list.length).toBeGreaterThan(0);
  for (const q of list) {
    expect(q.options.length).toBeGreaterThanOrEqual(2);
    expect(new Set(q.options).size).toBe(q.options.length);
    expect(q.options[q.answer]).toBeTruthy();
  }
}

describe('quiz', () => {
  it('protokol, firewall, kripto, asboblar va standartlar: savol-javoblardan', () => {
    for (const s of ['proto', 'fw', 'crypt', 'tl', 'std'] as const) {
      const list = fromQa(entriesOf(s));
      valid(list);
      expect(list.length).toBeGreaterThanOrEqual(QUIZ_LENGTH);
    }
  });
  it('hujumlar: ta’rif bo‘yicha nom', () => {
    const list = fromAttacks(entriesOf('atk'));
    valid(list);
    expect(list.length).toBeGreaterThanOrEqual(QUIZ_LENGTH);
  });
  it('OSI va portlar', () => {
    const list = [...fromNet(network.quizQuestions), ...fromPorts(PORTS)];
    valid(list);
    expect(list.length).toBeGreaterThanOrEqual(QUIZ_LENGTH);
  });
  it('pickQuestions: 10 ta, to‘g‘ri javob aralashgandan keyin ham to‘g‘ri', () => {
    const pool = fromPorts(PORTS);
    const picked = pickQuestions(pool);
    expect(picked).toHaveLength(QUIZ_LENGTH);
    for (const q of picked) {
      const orig = pool.find((p) => p.q === q.q);
      expect(q.options[q.answer]).toBe(orig?.options[orig.answer]);
    }
  });
});

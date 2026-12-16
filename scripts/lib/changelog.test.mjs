import { describe, expect, it } from 'vitest';
import { buildChangelog } from '../build-changelog.mjs';

const ok = (o = {}) => ({ id: 'abc-1', at: '2026-12-01T13:45:00+05:00', action: 'added', title: 'T', text: 'x', to: '/oyin', ...o });

describe('buildChangelog', () => {
  it('eng yangisi birinchi, qo‘shilgan mavzular ham kiradi', () => {
    const r = buildChangelog({ items: [ok(), ok({ id: 'abc-2', at: '2026-11-01T10:00:00+05:00' })] }, [{ file: 'f.json', item: ok({ id: 'added-x1', at: '2026-12-02T00:00:00Z' }) }]);
    expect(r.map((i) => i.id)).toEqual(['added-x1', 'abc-1', 'abc-2']);
  });
  it('xatolar to‘planib, bitta xabarda chiqadi', () => {
    let msg = '';
    try {
      buildChangelog({ items: [ok({ at: '2026-12-01' }), ok({ id: 'abc-3', action: 'zzz' }), ok({ id: 'abc-4', to: '//evil.example' }), ok({ id: 'abc-5', title: '' }), ok()] }, []);
    } catch (e) {
      msg = e.message;
    }
    expect(msg).toMatch(/at:/);
    expect(msg).toMatch(/action:/);
    expect(msg).toMatch(/to:/);
    expect(msg).toMatch(/title:/);
    expect(msg).toMatch(/takrorlangan|allaqachon/);
  });
});

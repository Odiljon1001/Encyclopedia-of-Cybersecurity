import { describe, expect, it } from 'vitest';
import { isSafeSvg } from './safeSvg';
import { entries } from '@/data/content';

describe('isSafeSvg', () => {
  it('oddiy SVG ni qabul qiladi', () => expect(isSafeSvg('<svg viewBox="0 0 1 1"><circle r="1"/></svg>')).toBe(true));
  it.each([
    '<svg><script>alert(1)</script></svg>',
    '<svg onload="alert(1)"></svg>',
    '<svg><foreignObject></foreignObject></svg>',
    '<svg><a href="javascript:alert(1)"></a></svg>',
    '<div></div>',
    '',
  ])('xavfli yoki noto‘g‘ri: %s', (m) => expect(isSafeSvg(m)).toBe(false));
  it('undefined', () => expect(isSafeSvg(undefined)).toBe(false));
  it('ma’lumotdagi barcha logotiplar xavfsiz', () => {
    const logos = entries.filter((e) => e.logo);
    expect(logos.length).toBeGreaterThan(0);
    for (const e of logos) expect(isSafeSvg(e.logo), e.id).toBe(true);
  });
});

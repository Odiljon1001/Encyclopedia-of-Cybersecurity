// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from './passwordHash';

describe('passwordHash', () => {
  it('to‘g‘ri parolni tasdiqlaydi, noto‘g‘risini rad etadi', async () => {
    const { salt, hash } = await hashPassword('Secret123');
    expect(await verifyPassword('Secret123', salt, hash)).toBe(true);
    expect(await verifyPassword('secret123', salt, hash)).toBe(false);
  });
  it('har safar boshqa salt beradi va parolni ochiq saqlamaydi', async () => {
    const a = await hashPassword('Secret123');
    const b = await hashPassword('Secret123');
    expect(a.salt).not.toBe(b.salt);
    expect(a.hash).not.toBe(b.hash);
    expect(a.hash).not.toContain('Secret123');
  });
});

// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { aesDecrypt, aesEncrypt, atbash, b64ToBytes, base64Decode, base64Encode, railFence, rsaDecrypt, rsaEncrypt, rsaGenerate, xorDecryptHex, xorEncryptHex } from './textCipher';

const val = (r: { ok: boolean; value?: string }) => (r.ok ? r.value : undefined);

describe('textCipher', () => {
  it('Atbash o‘zining teskarisi', () => {
    expect(atbash('Hello, World!')).toBe('Svool, Dliow!');
    expect(atbash(atbash('Kiber 2026'))).toBe('Kiber 2026');
  });
  it('Rail Fence: ma’lum misol va qaytarish', () => {
    expect(railFence('WEAREDISCOVEREDFLEEATONCE', 3)).toBe('WECRLTEERDSOEEFEAOCAIVDEN');
    expect(railFence('WECRLTEERDSOEEFEAOCAIVDEN', 3, true)).toBe('WEAREDISCOVEREDFLEEATONCE');
    for (const r of [1, 2, 5, 40]) expect(railFence(railFence('Salom, dunyo! 123', r), r, true)).toBe('Salom, dunyo! 123');
  });
  it('Base64 (Unicode bilan) va noto‘g‘ri kirish', () => {
    expect(val(base64Decode(base64Encode('Salom, Oʻzbekiston! ✓')))).toBe('Salom, Oʻzbekiston! ✓');
    expect(base64Decode('***').ok).toBe(false);
    expect(b64ToBytes('abc')).toBeNull();
  });
  it('XOR hex: qaytadi, kalit bo‘sh yoki hex noto‘g‘ri bo‘lsa xato', () => {
    const c = xorEncryptHex('Salom', 'k3y');
    expect(c.ok).toBe(true);
    expect(c.ok && val(xorDecryptHex(c.value, 'k3y'))).toBe('Salom');
    expect(xorEncryptHex('a', '').ok).toBe(false);
    expect(xorDecryptHex('zz', 'k').ok).toBe(false);
    expect(xorDecryptHex('abc', 'k').ok).toBe(false);
  });
  it('AES-GCM: to‘g‘ri parol qaytaradi, noto‘g‘ri parol va buzilgan matn rad etiladi, har safar boshqa shifrmatn', async () => {
    const a = await aesEncrypt('Maxfiy xabar ✓', 'parol-123');
    const b = await aesEncrypt('Maxfiy xabar ✓', 'parol-123');
    expect(a.ok && b.ok).toBe(true);
    if (!a.ok || !b.ok) return;
    expect(a.value).not.toBe(b.value);
    expect(val(await aesDecrypt(a.value, 'parol-123'))).toBe('Maxfiy xabar ✓');
    expect((await aesDecrypt(a.value, 'boshqa')).ok).toBe(false);
    const bytes = b64ToBytes(a.value);
    if (!bytes) throw new Error('b64');
    bytes[bytes.length - 1] = (bytes[bytes.length - 1] ?? 0) ^ 1;
    let s = '';
    for (const x of bytes) s += String.fromCharCode(x);
    expect((await aesDecrypt(btoa(s), 'parol-123')).ok).toBe(false);
    expect((await aesDecrypt('qisqa', 'x')).ok).toBe(false);
  });
  it('RSA-OAEP: kalit juftligi, qaytarish, uzun matn va begona kalit rad etiladi', async () => {
    const k = await rsaGenerate();
    const other = await rsaGenerate();
    const c = await rsaEncrypt('Salom RSA', k.publicKey);
    expect(c.ok).toBe(true);
    if (!c.ok) return;
    expect(val(await rsaDecrypt(c.value, k.privateKey))).toBe('Salom RSA');
    expect((await rsaDecrypt(c.value, other.privateKey)).ok).toBe(false);
    expect((await rsaEncrypt('x'.repeat(200), k.publicKey)).ok).toBe(false);
    expect((await rsaEncrypt('x', '###')).ok).toBe(false);
  }, 30000);
});

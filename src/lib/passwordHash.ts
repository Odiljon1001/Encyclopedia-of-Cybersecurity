/**
 * PBKDF2-SHA256 bilan parol xeshlash (Web Crypto).
 * ESLATMA: bu faqat brauzer ichidagi (localStorage) hisob uchun. Haqiqiy autentifikatsiya serverda bo‘lishi kerak.
 */
const ITERATIONS = 150_000;
const KEY_BITS = 256;

function toBase64(bytes: Uint8Array): string {
  let s = '';
  bytes.forEach((b) => (s += String.fromCharCode(b)));
  return btoa(s);
}

function fromBase64(b64: string): Uint8Array {
  const s = atob(b64);
  const out = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) out[i] = s.charCodeAt(i);
  return out;
}

function subtle(): SubtleCrypto {
  const s = globalThis.crypto?.subtle;
  if (!s) throw new Error('Brauzer xavfsiz xeshlashni qo‘llab-quvvatlamaydi (HTTPS yoki zamonaviy brauzer kerak).');
  return s;
}

async function derive(password: string, salt: Uint8Array, iterations: number): Promise<string> {
  const s = subtle();
  const key = await s.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await s.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations }, key, KEY_BITS);
  return toBase64(new Uint8Array(bits));
}

export async function hashPassword(password: string): Promise<{ salt: string; hash: string }> {
  const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
  return { salt: toBase64(salt), hash: await derive(password, salt, ITERATIONS) };
}

function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export async function verifyPassword(password: string, salt: string, hash: string): Promise<boolean> {
  const candidate = await derive(password, fromBase64(salt), ITERATIONS);
  return safeEqual(candidate, hash);
}

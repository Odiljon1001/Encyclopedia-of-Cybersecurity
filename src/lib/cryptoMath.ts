/**
 * O‘quv kriptografiyasi: kichik sonlar bilan ishlovchi sof funksiyalar.
 * Haqiqiy tizimlar uchun emas: tayyor kutubxonalar (Web Crypto, libsodium) ishlating.
 */

export const MAX_DIGITS = 40;
export const MAX_FACTOR_INPUT = 10n ** 12n;

/** Matndan butun son: bo‘sh, noto‘g‘ri yoki juda uzun bo‘lsa null. */
export function parseBig(raw: string): bigint | null {
  const s = raw.trim();
  if (!/^-?\d+$/.test(s) || s.replace('-', '').length > MAX_DIGITS) return null;
  return BigInt(s);
}

const mod = (a: bigint, m: bigint): bigint => ((a % m) + m) % m;

export function modPow(base: bigint, exp: bigint, m: bigint): bigint {
  if (m <= 0n) throw new RangeError('Modul musbat bo‘lishi kerak.');
  if (exp < 0n) throw new RangeError('Daraja manfiy bo‘lmasligi kerak.');
  if (m === 1n) return 0n;
  let result = 1n;
  let b = mod(base, m);
  let e = exp;
  while (e > 0n) {
    if (e & 1n) result = (result * b) % m;
    e >>= 1n;
    b = (b * b) % m;
  }
  return result;
}

export interface Egcd {
  gcd: bigint;
  x: bigint;
  y: bigint;
}

/** a·x + b·y = gcd(a, b) */
export function extendedGcd(a: bigint, b: bigint): Egcd {
  let [oldR, r] = [a, b];
  let [oldS, s] = [1n, 0n];
  let [oldT, t] = [0n, 1n];
  while (r !== 0n) {
    const q = oldR / r;
    [oldR, r] = [r, oldR - q * r];
    [oldS, s] = [s, oldS - q * s];
    [oldT, t] = [t, oldT - q * t];
  }
  return oldR < 0n ? { gcd: -oldR, x: -oldS, y: -oldT } : { gcd: oldR, x: oldS, y: oldT };
}

export function modInverse(a: bigint, m: bigint): bigint | null {
  if (m <= 1n) return null;
  const { gcd, x } = extendedGcd(mod(a, m), m);
  return gcd === 1n ? mod(x, m) : null;
}

const MR_BASES = [2n, 3n, 5n, 7n, 11n, 13n, 17n, 19n, 23n, 29n, 31n, 37n];

/** Miller–Rabin; 3.3·10²⁴ gacha deterministik, undan katta sonlar uchun ehtimoliy. */
export function isPrime(n: bigint): boolean {
  if (n < 2n) return false;
  for (const p of MR_BASES) {
    if (n === p) return true;
    if (n % p === 0n) return false;
  }
  let d = n - 1n;
  let r = 0;
  while ((d & 1n) === 0n) {
    d >>= 1n;
    r++;
  }
  outer: for (const a of MR_BASES) {
    let x = modPow(a, d, n);
    if (x === 1n || x === n - 1n) continue;
    for (let i = 1; i < r; i++) {
      x = (x * x) % n;
      if (x === n - 1n) continue outer;
    }
    return false;
  }
  return true;
}

/** Sinov bo‘yicha bo‘lish. Katta son (>10¹²) uchun null: brauzer qotib qolmasligi uchun. */
export function factorize(n: bigint): bigint[] | null {
  if (n < 2n || n > MAX_FACTOR_INPUT) return null;
  let rest = n;
  const out: bigint[] = [];
  for (let d = 2n; d * d <= rest; d += d === 2n ? 1n : 2n) {
    while (rest % d === 0n) {
      out.push(d);
      rest /= d;
    }
  }
  if (rest > 1n) out.push(rest);
  return out;
}

export function caesar(text: string, shift: number): string {
  const s = ((shift % 26) + 26) % 26;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(((ch.charCodeAt(0) - base + s) % 26) + base);
  });
}

export function vigenere(text: string, key: string, decrypt = false): string {
  const k = key.toUpperCase().replace(/[^A-Z]/g, '');
  if (!k) return text;
  let i = 0;
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    const shift = k.charCodeAt(i++ % k.length) - 65;
    const eff = decrypt ? (26 - shift) % 26 : shift;
    return String.fromCharCode(((ch.charCodeAt(0) - base + eff) % 26) + base);
  });
}

/** XOR: har ikki tomon baytlar ro‘yxati; kalit takrorlanadi. */
export function xorBytes(data: Uint8Array, key: Uint8Array): Uint8Array {
  if (key.length === 0) return data.slice();
  return data.map((b, i) => b ^ (key[i % key.length] ?? 0));
}

export const toHex = (bytes: Uint8Array): string => Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');

export async function sha256Hex(text: string): Promise<string> {
  const digest = await globalThis.crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return toHex(new Uint8Array(digest));
}

/** Ikki hex qator orasidagi farqli bitlar soni. */
export function hammingHex(a: string, b: string): number {
  let diff = 0;
  const len = Math.min(a.length, b.length);
  for (let i = 0; i < len; i++) {
    let x = parseInt(a.charAt(i), 16) ^ parseInt(b.charAt(i), 16);
    while (x) {
      diff += x & 1;
      x >>= 1;
    }
  }
  return diff;
}

export type Point = readonly [bigint, bigint] | null;

export function ecAdd(P: Point, Q: Point, a: bigint, p: bigint): Point {
  if (!P) return Q;
  if (!Q) return P;
  const [x1, y1] = P;
  const [x2, y2] = Q;
  if (x1 === x2 && mod(y1 + y2, p) === 0n) return null;
  let lam: bigint;
  if (x1 === x2 && y1 === y2) {
    const inv = modInverse(2n * y1, p);
    if (inv === null) return null;
    lam = mod((3n * x1 * x1 + a) * inv, p);
  } else {
    const inv = modInverse(x2 - x1, p);
    if (inv === null) return null;
    lam = mod((y2 - y1) * inv, p);
  }
  const x3 = mod(lam * lam - x1 - x2, p);
  return [x3, mod(lam * (x1 - x3) - y1, p)];
}

export function ecMul(k: bigint, G: Point, a: bigint, p: bigint): Point {
  let R: Point = null;
  let addend: Point = G;
  let n = k;
  while (n > 0n) {
    if (n & 1n) R = ecAdd(R, addend, a, p);
    addend = ecAdd(addend, addend, a, p);
    n >>= 1n;
  }
  return R;
}

/** b koeffitsiyenti: G nuqta y² = x³ + ax + b egri chiziqda yotishi uchun. */
export function curveB(G: readonly [bigint, bigint], a: bigint, p: bigint): bigint {
  return mod(G[1] * G[1] - G[0] ** 3n - a * G[0], p);
}

export interface RsaStages {
  n: bigint;
  phi: bigint;
  d: bigint;
  cipher: bigint;
  decrypted: bigint;
  signature: bigint;
  verified: bigint;
  valid: boolean;
}

export type RsaResult = { ok: true; value: RsaStages } | { ok: false; error: string };

/** C1–C10 bosqichlari (o‘quv): kichik tub sonlar. */
export function rsaPipeline(p: bigint, q: bigint, e: bigint, m: bigint, h: bigint): RsaResult {
  if (!isPrime(p) || !isPrime(q)) return { ok: false, error: 'p va q tub sonlar bo‘lishi kerak.' };
  if (p === q) return { ok: false, error: 'p va q turlicha bo‘lishi kerak.' };
  const n = p * q;
  if (m < 0n || m >= n) return { ok: false, error: `Xabar m 0 dan ${n - 1n} gacha bo‘lishi kerak.` };
  if (h < 0n || h >= n) return { ok: false, error: `Xesh h 0 dan ${n - 1n} gacha bo‘lishi kerak.` };
  const phi = (p - 1n) * (q - 1n);
  if (e <= 1n || e >= phi) return { ok: false, error: `e 1 dan katta va φ(n)=${phi} dan kichik bo‘lishi kerak.` };
  const d = modInverse(e, phi);
  if (d === null) return { ok: false, error: `e=${e} soni φ(n)=${phi} bilan o‘zaro tub emas. Boshqa e tanlang.` };
  const cipher = modPow(m, e, n);
  const signature = modPow(h, d, n);
  const verified = modPow(signature, e, n);
  return { ok: true, value: { n, phi, d, cipher, decrypted: modPow(cipher, d, n), signature, verified, valid: verified === h } };
}

export interface Entropy {
  length: number;
  pool: number;
  bits: number;
  rating: 'weak' | 'moderate' | 'strong';
}

/** Yuqori baho: haqiqiy parol lug‘at yoki andoza bo‘yicha oson topilishi mumkin. */
export function passwordEntropy(pw: string): Entropy {
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/\d/.test(pw)) pool += 10;
  if (/[^a-zA-Z0-9]/.test(pw)) pool += 32;
  const bits = pool > 0 ? pw.length * Math.log2(pool) : 0;
  return { length: pw.length, pool, bits, rating: bits >= 80 ? 'strong' : bits >= 50 ? 'moderate' : 'weak' };
}

const ZERO = '​';
const ONE = '‌';

export function stegoEncode(cover: string, secret: string): string {
  const bits = Array.from(new TextEncoder().encode(secret), (b) => b.toString(2).padStart(8, '0')).join('');
  const zw = bits.replaceAll('0', ZERO).replaceAll('1', ONE);
  const [first = '', ...rest] = Array.from(cover);
  return first + zw + rest.join('');
}

export function stegoDecode(stego: string): string {
  const bits = Array.from(stego)
    .filter((ch) => ch === ZERO || ch === ONE)
    .map((ch) => (ch === ZERO ? '0' : '1'))
    .join('');
  const bytes: number[] = [];
  for (let i = 0; i + 8 <= bits.length; i += 8) bytes.push(parseInt(bits.slice(i, i + 8), 2));
  return new TextDecoder().decode(new Uint8Array(bytes));
}

export function dhExchange(p: bigint, g: bigint, a: bigint, b: bigint) {
  const A = modPow(g, a, p);
  const B = modPow(g, b, p);
  return { A, B, alice: modPow(B, a, p), bob: modPow(A, b, p) };
}

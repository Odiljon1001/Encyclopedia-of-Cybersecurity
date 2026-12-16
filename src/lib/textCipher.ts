import { toHex } from './cryptoMath';

/** Foydalanuvchi o‘z matnini shifrlaydigan/deshifrlaydigan funksiyalar (ta’lim maqsadida). */
export type TextResult = { ok: true; value: string } | { ok: false; error: string };
const ok = (value: string): TextResult => ({ ok: true, value });
const fail = (error: string): TextResult => ({ ok: false, error });

const enc = new TextEncoder();
const dec = new TextDecoder('utf-8', { fatal: true });

export function bytesToB64(bytes: Uint8Array): string {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}
export function b64ToBytes(b64: string): Uint8Array | null {
  const clean = b64.replace(/\s+/g, '');
  if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 !== 0) return null;
  try {
    return Uint8Array.from(atob(clean), (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}
export function hexToBytes(hex: string): Uint8Array | null {
  const clean = hex.replace(/\s+/g, '');
  if (!/^([0-9a-fA-F]{2})*$/.test(clean)) return null;
  return Uint8Array.from(clean.match(/../g) ?? [], (h) => Number.parseInt(h, 16));
}
const toText = (bytes: Uint8Array): TextResult => {
  try {
    return ok(dec.decode(bytes));
  } catch {
    return fail('Natija o‘qiladigan matn emas: kalit noto‘g‘ri yoki ma’lumot buzilgan.');
  }
};

// ---- Klassik (faqat lotin harflari) ----
export function atbash(text: string): string {
  return text.replace(/[a-zA-Z]/g, (ch) => {
    const base = ch <= 'Z' ? 65 : 97;
    return String.fromCharCode(base + 25 - (ch.charCodeAt(0) - base));
  });
}

/** Rail Fence (zigzag): barcha belgilar ishtirok etadi. */
function railPattern(len: number, rails: number): number[] {
  const out: number[] = [];
  let r = 0;
  let step = 1;
  for (let i = 0; i < len; i++) {
    out.push(r);
    if (rails > 1) {
      if (r === 0) step = 1;
      else if (r === rails - 1) step = -1;
      r += step;
    }
  }
  return out;
}
export function railFence(text: string, rails: number, decrypt = false): string {
  const chars = Array.from(text);
  const n = Math.max(1, Math.min(Math.floor(rails), Math.max(1, chars.length)));
  const pattern = railPattern(chars.length, n);
  const order = pattern.map((r, i) => [r, i] as const).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(([, i]) => i);
  if (!decrypt) return order.map((i) => chars[i]).join('');
  const out: string[] = new Array<string>(chars.length);
  order.forEach((pos, k) => {
    out[pos] = chars[k] ?? '';
  });
  return out.join('');
}

// ---- Kodlash (shifrlash emas) ----
export const base64Encode = (text: string): string => bytesToB64(enc.encode(text));
export function base64Decode(b64: string): TextResult {
  const bytes = b64ToBytes(b64);
  return bytes ? toText(bytes) : fail('Base64 formati noto‘g‘ri.');
}

// ---- XOR (hex) ----
export function xorEncryptHex(text: string, key: string): TextResult {
  if (!key) return fail('Kalit bo‘sh bo‘lmasligi kerak.');
  const k = enc.encode(key);
  return ok(toHex(enc.encode(text).map((b, i) => b ^ (k[i % k.length] ?? 0))));
}
export function xorDecryptHex(hex: string, key: string): TextResult {
  if (!key) return fail('Kalit bo‘sh bo‘lmasligi kerak.');
  const bytes = hexToBytes(hex);
  if (!bytes) return fail('Hex formati noto‘g‘ri (faqat 0–9 va a–f, juft uzunlik).');
  const k = enc.encode(key);
  return toText(bytes.map((b, i) => b ^ (k[i % k.length] ?? 0)));
}

// ---- AES-256-GCM (parol → PBKDF2) ----
const PBKDF2_ITER = 200_000;
async function aesKey(password: string, salt: Uint8Array, usage: KeyUsage[]): Promise<CryptoKey> {
  const subtle = globalThis.crypto.subtle;
  const base = await subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
  return subtle.deriveKey({ name: 'PBKDF2', salt, iterations: PBKDF2_ITER, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, usage);
}
/** Natija: base64(salt[16] | iv[12] | shifrmatn+teg). Har safar yangi tuz va IV. */
export async function aesEncrypt(text: string, password: string): Promise<TextResult> {
  if (!password) return fail('Parol bo‘sh bo‘lmasligi kerak.');
  try {
    const salt = globalThis.crypto.getRandomValues(new Uint8Array(16));
    const iv = globalThis.crypto.getRandomValues(new Uint8Array(12));
    const key = await aesKey(password, salt, ['encrypt']);
    const ct = new Uint8Array(await globalThis.crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(text)));
    const all = new Uint8Array(28 + ct.length);
    all.set(salt, 0);
    all.set(iv, 16);
    all.set(ct, 28);
    return ok(bytesToB64(all));
  } catch {
    return fail('Brauzer AES-GCM ni qo‘llab-quvvatlamaydi (HTTPS yoki zamonaviy brauzer kerak).');
  }
}
export async function aesDecrypt(b64: string, password: string): Promise<TextResult> {
  if (!password) return fail('Parol bo‘sh bo‘lmasligi kerak.');
  const all = b64ToBytes(b64);
  if (!all || all.length < 28 + 16) return fail('Shifrmatn formati noto‘g‘ri.');
  try {
    const key = await aesKey(password, all.slice(0, 16), ['decrypt']);
    const pt = await globalThis.crypto.subtle.decrypt({ name: 'AES-GCM', iv: all.slice(16, 28) }, key, all.slice(28));
    return toText(new Uint8Array(pt));
  } catch {
    return fail('Deshifrlab bo‘lmadi: parol noto‘g‘ri yoki shifrmatn o‘zgartirilgan (GCM yaxlitlik tekshiruvi).');
  }
}

// ---- RSA-OAEP (2048 bit) ----
export interface RsaKeyPair {
  publicKey: string;
  privateKey: string;
}
export const RSA_MAX_BYTES = 190; // 2048 bit, OAEP-SHA256
export async function rsaGenerate(): Promise<RsaKeyPair> {
  const subtle = globalThis.crypto.subtle;
  const pair = await subtle.generateKey({ name: 'RSA-OAEP', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]), hash: 'SHA-256' }, true, ['encrypt', 'decrypt']);
  const pub = new Uint8Array(await subtle.exportKey('spki', pair.publicKey));
  const priv = new Uint8Array(await subtle.exportKey('pkcs8', pair.privateKey));
  return { publicKey: bytesToB64(pub), privateKey: bytesToB64(priv) };
}
export async function rsaEncrypt(text: string, publicKeyB64: string): Promise<TextResult> {
  const data = enc.encode(text);
  if (data.length > RSA_MAX_BYTES) return fail(`RSA faqat qisqa matnni shifrlaydi (${RSA_MAX_BYTES} baytgacha). Uzun matn uchun AES ishlating.`);
  const keyBytes = b64ToBytes(publicKeyB64);
  if (!keyBytes) return fail('Ochiq kalit formati noto‘g‘ri.');
  try {
    const key = await globalThis.crypto.subtle.importKey('spki', keyBytes, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['encrypt']);
    return ok(bytesToB64(new Uint8Array(await globalThis.crypto.subtle.encrypt({ name: 'RSA-OAEP' }, key, data))));
  } catch {
    return fail('Ochiq kalitni o‘qib bo‘lmadi.');
  }
}
export async function rsaDecrypt(b64: string, privateKeyB64: string): Promise<TextResult> {
  const keyBytes = b64ToBytes(privateKeyB64);
  const ct = b64ToBytes(b64);
  if (!keyBytes) return fail('Maxfiy kalit formati noto‘g‘ri.');
  if (!ct) return fail('Shifrmatn formati noto‘g‘ri.');
  try {
    const key = await globalThis.crypto.subtle.importKey('pkcs8', keyBytes, { name: 'RSA-OAEP', hash: 'SHA-256' }, false, ['decrypt']);
    return toText(new Uint8Array(await globalThis.crypto.subtle.decrypt({ name: 'RSA-OAEP' }, key, ct)));
  } catch {
    return fail('Deshifrlab bo‘lmadi: kalit shifrmatnga mos emas.');
  }
}

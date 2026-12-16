import { caesar, vigenere } from './cryptoMath';
import { byDiff } from './difficulty';
import type { Difficulty } from './difficulty';
import { pickN } from './games';
import { shuffle } from './shuffle';

/** Javoblarni solishtirish: kichik/katta harf, bo‘shliq va tinish belgilari e’tiborsiz. */
export const normalizeAnswer = (s: string): string => s.toLowerCase().replace(/[^a-z0-9]/g, '');

export const CRACK_PHRASES: readonly string[] = [
  'strong passwords stop most attacks',
  'never share your one time code',
  'update software to fix known holes',
  'phishing emails create false urgency',
  'backup your files before an incident',
  'use two factor login everywhere',
  'a firewall filters network traffic',
  'trust nothing verify everything',
];
export const VIGENERE_KEYS: readonly string[] = ['KEY', 'LOCK', 'HASH', 'SALT', 'BYTE', 'PORT', 'NODE', 'AES'];

export interface CrackPuzzle {
  kind: 'caesar' | 'vigenere';
  plain: string;
  cipher: string;
  /** Caesar uchun siljish; Vijiner uchun kalit */
  shift: number;
  key: string;
  /** Qiyin darajada kalit nomzodlari (to‘g‘risi ham ichida) */
  keyChoices: string[];
}

export function makeCrackPuzzle(d: Difficulty, rng: () => number = Math.random): CrackPuzzle {
  const plain = CRACK_PHRASES[Math.floor(rng() * CRACK_PHRASES.length)] ?? CRACK_PHRASES[0]!;
  if (d === 'hard') {
    const key = VIGENERE_KEYS[Math.floor(rng() * VIGENERE_KEYS.length)] ?? 'KEY';
    const keyChoices = shuffle([key, ...pickN(VIGENERE_KEYS.filter((k) => k !== key), 3, rng)], rng);
    return { kind: 'vigenere', plain, cipher: vigenere(plain, key), shift: 0, key, keyChoices };
  }
  const shift = 1 + Math.floor(rng() * 25);
  return { kind: 'caesar', plain, cipher: caesar(plain, shift), shift, key: '', keyChoices: [] };
}
export const crackRounds = (d: Difficulty): number => byDiff(d, 3, 4, 5);

/** Parol quruvchi: umumiy parollar va juda oddiy andozalar rad etiladi. */
const COMMON = ['password', 'parol', '123456', 'qwerty', 'admin', 'letmein', 'welcome', 'uzbekistan', 'iloveyou'];
export function isCommonPassword(pw: string): boolean {
  const low = pw.toLowerCase();
  return COMMON.some((c) => low.includes(c));
}
export const passwordTargets = (d: Difficulty): number[] => byDiff(d, [30, 40, 50], [45, 60, 75], [60, 80, 100]);

export type PasswordCheck = { ok: true } | { ok: false; reason: string };
export function checkPasswordTarget(pw: string, bits: number, target: number): PasswordCheck {
  if (isCommonPassword(pw)) return { ok: false, reason: 'Bu so‘z keng tarqalgan parollar ro‘yxatiga o‘xshaydi: hujumchi birinchi bo‘lib shuni sinaydi.' };
  if (/^(.)\1+$/.test(pw)) return { ok: false, reason: 'Bir xil belgini takrorlash kuchsiz.' };
  if (bits < target) return { ok: false, reason: `Hozir ${Math.round(bits)} bit, kerak: ${target} bit. Uzunroq qiling yoki belgilar turini qo‘shing.` };
  return { ok: true };
}

import { sanitizeText } from './text';

export const YONALISHLAR = [
  'Kiberxavfsizlik',
  'Dasturiy injiniring',
  'Telekommunikatsiya',
  'Sun’iy intellekt',
  'Boshqa yo‘nalish',
] as const;
export const KURSLAR = ['1', '2', '3', '4'] as const;

export interface RegisterInput {
  familiya: string;
  ism: string;
  sharif: string;
  yonalish: string;
  kurs: string;
  login: string;
  password: string;
}
export interface LoginInput {
  login: string;
  password: string;
}
export type FieldErrors<T> = Partial<Record<keyof T, string>>;

const NAME_RE = /^[\p{L}\p{M}'’‘ʻʼ. -]+$/u;
const LOGIN_RE = /^[a-z0-9_.-]+$/;

/** Familiya, ism, sharifdan to‘liq F.I.O (saqlanadigan ko‘rinish). */
export function composeFio(input: Pick<RegisterInput, 'familiya' | 'ism' | 'sharif'>): string {
  return [input.familiya, input.ism, input.sharif].map((s) => sanitizeText(s, 40)).filter(Boolean).join(' ');
}

/** "Familiya Ism Sharif" tartibidan ismni oladi (bitta so‘z bo‘lsa — o‘sha so‘z). */
export function givenName(fio: string): string {
  const parts = fio.trim().split(/\s+/);
  return parts[1] ?? parts[0] ?? '';
}

export function normalizeLogin(login: string): string {
  return sanitizeText(login, 40).toLowerCase();
}

export function validateRegister(input: RegisterInput): FieldErrors<RegisterInput> {
  const errors: FieldErrors<RegisterInput> = {};
  const checkName = (key: 'familiya' | 'ism' | 'sharif', label: string, required: boolean) => {
    const v = sanitizeText(input[key], 40);
    if (!v) {
      if (required) errors[key] = `${label}ni kiriting.`;
    } else if (v.length < 2) errors[key] = `${label} kamida 2 belgidan iborat bo‘lishi kerak.`;
    else if (!NAME_RE.test(v)) errors[key] = `${label} faqat harflardan iborat bo‘lishi kerak.`;
  };
  checkName('familiya', 'Familiya', true);
  checkName('ism', 'Ism', true);
  checkName('sharif', 'Otasining ismi', false);

  const login = normalizeLogin(input.login);
  if (login.length < 3 || login.length > 24) errors.login = 'Login 3–24 belgi bo‘lishi kerak.';
  else if (!LOGIN_RE.test(login)) errors.login = 'Login faqat lotin harflari, raqam, nuqta, chiziq va pastki chiziqdan iborat bo‘lsin.';

  if (input.password.length < 8) errors.password = 'Parol kamida 8 belgidan iborat bo‘lishi kerak.';
  else if (!/[A-Za-z]/.test(input.password) || !/\d/.test(input.password)) {
    errors.password = 'Parolda kamida bitta harf va bitta raqam bo‘lishi kerak.';
  }

  if (!(YONALISHLAR as readonly string[]).includes(input.yonalish)) errors.yonalish = 'Yo‘nalishni tanlang.';
  if (!(KURSLAR as readonly string[]).includes(input.kurs)) errors.kurs = 'Kursni tanlang.';
  return errors;
}

export function validateLogin(input: LoginInput): FieldErrors<LoginInput> {
  const errors: FieldErrors<LoginInput> = {};
  if (!normalizeLogin(input.login)) errors.login = 'Loginni kiriting.';
  if (!input.password) errors.password = 'Parolni kiriting.';
  return errors;
}

export function firstError<T>(errors: FieldErrors<T>): { field: keyof T; message: string } | null {
  for (const key of Object.keys(errors) as (keyof T)[]) {
    const message = errors[key];
    if (message) return { field: key, message };
  }
  return null;
}

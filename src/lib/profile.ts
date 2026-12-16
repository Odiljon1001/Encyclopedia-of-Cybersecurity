import { XP_LAB, XP_READ } from '@/data/levels';
import { hashPassword, verifyPassword } from './passwordHash';
import { getLevel } from './xp';
import type { KV } from './storage';
import { composeFio, firstError, normalizeLogin, validateLogin, validateRegister } from './validation';
import type { LoginInput, RegisterInput } from './validation';
import type { Level, Profile, PublicProfile, Result } from '@/types';

export const USERS_KEY = 'enc.users.v1';
export const SESSION_KEY = 'enc.session.v1';

function isStringArray(v: unknown): v is string[] {
  return Array.isArray(v) && v.every((x) => typeof x === 'string');
}

function isProfile(v: unknown): v is Profile {
  if (typeof v !== 'object' || v === null) return false;
  const p = v as Record<string, unknown>;
  return (
    typeof p.login === 'string' &&
    typeof p.fio === 'string' &&
    typeof p.yonalish === 'string' &&
    typeof p.kurs === 'string' &&
    typeof p.salt === 'string' &&
    typeof p.hash === 'string' &&
    typeof p.xp === 'number' &&
    isStringArray(p.read) &&
    isStringArray(p.labs) &&
    typeof p.createdAt === 'string'
  );
}

export function loadUsers(kv: KV): Profile[] {
  const raw = kv.get(USERS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isProfile) : [];
  } catch {
    return [];
  }
}

function saveUsers(kv: KV, users: Profile[]): boolean {
  return kv.set(USERS_KEY, JSON.stringify(users));
}

export function toPublic(p: Profile): PublicProfile {
  const { salt: _salt, hash: _hash, ...rest } = p;
  void _salt;
  void _hash;
  return rest;
}

export function getSession(kv: KV): PublicProfile | null {
  const login = kv.get(SESSION_KEY);
  if (!login) return null;
  const user = loadUsers(kv).find((u) => u.login === login);
  return user ? toPublic(user) : null;
}

export function endSession(kv: KV): void {
  kv.remove(SESSION_KEY);
}

export async function registerAccount(kv: KV, input: RegisterInput): Promise<Result<PublicProfile>> {
  const err = firstError(validateRegister(input));
  if (err) return { ok: false, error: err.message, field: String(err.field) };

  const login = normalizeLogin(input.login);
  const users = loadUsers(kv);
  if (users.some((u) => u.login === login)) {
    return { ok: false, error: 'Bu login band. Boshqasini tanlang.', field: 'login' };
  }
  const { salt, hash } = await hashPassword(input.password);
  const profile: Profile = {
    login,
    fio: composeFio(input),
    yonalish: input.yonalish,
    kurs: input.kurs,
    salt,
    hash,
    xp: 0,
    read: [],
    labs: [],
    createdAt: new Date().toISOString(),
  };
  if (!saveUsers(kv, [...users, profile])) {
    return { ok: false, error: 'Saqlab bo‘lmadi: brauzer xotirasi o‘chirilgan yoki to‘la.' };
  }
  kv.set(SESSION_KEY, login);
  return { ok: true, value: toPublic(profile) };
}

export async function loginAccount(kv: KV, input: LoginInput): Promise<Result<PublicProfile>> {
  const err = firstError(validateLogin(input));
  if (err) return { ok: false, error: err.message, field: String(err.field) };

  const login = normalizeLogin(input.login);
  const user = loadUsers(kv).find((u) => u.login === login);
  // Login yoki parol xatoligini ajratib ko‘rsatmaymiz (foydalanuvchilarni aniqlashga yo‘l qo‘ymaslik uchun)
  const valid = user ? await verifyPassword(input.password, user.salt, user.hash) : false;
  if (!user || !valid) {
    return { ok: false, error: 'Login yoki parol noto‘g‘ri. Qayta urinib ko‘ring.', field: 'password' };
  }
  kv.set(SESSION_KEY, user.login);
  return { ok: true, value: toPublic(user) };
}

export interface ProgressChange {
  profile: PublicProfile;
  gained: number;
  levelUp: Level | null;
}

function updateUser(kv: KV, login: string, mutate: (p: Profile) => number): ProgressChange | null {
  const users = loadUsers(kv);
  const idx = users.findIndex((u) => u.login === login);
  const current = users[idx];
  if (!current) return null;
  const before = getLevel(current.xp).lvl;
  const next: Profile = { ...current, read: [...current.read], labs: [...current.labs] };
  const gained = mutate(next);
  next.xp = Math.max(0, current.xp + gained);
  users[idx] = next;
  saveUsers(kv, users);
  const after = getLevel(next.xp);
  return { profile: toPublic(next), gained, levelUp: gained > 0 && after.lvl > before ? after : null };
}

/** Mavzuni o‘qilgan deb belgilaydi: +XP_READ. Belgini olib tashlash shu XP ni qaytarib oladi (XP "fermerlik" bo‘lmasligi uchun). */
export function markRead(kv: KV, login: string, entryId: string): ProgressChange | null {
  return updateUser(kv, login, (p) => {
    if (p.read.includes(entryId)) return 0;
    p.read.push(entryId);
    return XP_READ;
  });
}

export function unmarkRead(kv: KV, login: string, entryId: string): ProgressChange | null {
  return updateUser(kv, login, (p) => {
    if (!p.read.includes(entryId)) return 0;
    p.read = p.read.filter((id) => id !== entryId);
    return -XP_READ;
  });
}

/** Mashq to‘g‘ri bajarilganda. XP faqat birinchi marta beriladi. */
export function completeLab(kv: KV, login: string, labId: string): ProgressChange | null {
  return updateUser(kv, login, (p) => {
    if (p.labs.includes(labId)) return 0;
    p.labs.push(labId);
    return XP_LAB;
  });
}

/** Importdan: mavjud progress bilan birlashtiradi (hech narsa o‘chirilmaydi); XP qayta hisoblanadi. */
export function mergeProgress(kv: KV, login: string, read: readonly string[], labs: readonly string[]): ProgressChange | null {
  const users = loadUsers(kv);
  const idx = users.findIndex((u) => u.login === login);
  const current = users[idx];
  if (!current) return null;
  const before = getLevel(current.xp).lvl;
  const next: Profile = {
    ...current,
    read: [...new Set([...current.read, ...read])],
    labs: [...new Set([...current.labs, ...labs])],
  };
  next.xp = Math.max(current.xp, next.read.length * XP_READ + next.labs.length * XP_LAB);
  users[idx] = next;
  saveUsers(kv, users);
  const after = getLevel(next.xp);
  return { profile: toPublic(next), gained: next.xp - current.xp, levelUp: after.lvl > before ? after : null };
}

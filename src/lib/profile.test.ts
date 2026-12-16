// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { completeLab, getSession, loadUsers, loginAccount, markRead, mergeProgress, registerAccount, unmarkRead, USERS_KEY, endSession } from './profile';
import { memoryKV } from './storage';
import { LEVELS, XP_LAB, XP_READ } from '@/data/levels';

const input = { familiya: 'Aliyev', ism: 'Vali', sharif: '', yonalish: 'Kiberxavfsizlik', kurs: '2', login: 'Vali01', password: 'Secret123' };

async function setup() {
  const kv = memoryKV();
  const res = await registerAccount(kv, input);
  if (!res.ok) throw new Error(res.error);
  return { kv, user: res.value };
}

describe('registerAccount / loginAccount', () => {
  it('ro‘yxatdan o‘tkazadi, sessiya ochadi va parolni ochiq saqlamaydi', async () => {
    const { kv, user } = await setup();
    expect(user.login).toBe('vali01');
    expect(getSession(kv)?.login).toBe('vali01');
    expect(user).not.toHaveProperty('hash');
    expect(kv.get(USERS_KEY)).not.toContain('Secret123');
  });
  it('band loginni rad etadi', async () => {
    const { kv } = await setup();
    const again = await registerAccount(kv, input);
    expect(again).toMatchObject({ ok: false, field: 'login' });
  });
  it('validatsiya xatosini qaytaradi', async () => {
    const res = await registerAccount(memoryKV(), { ...input, password: '1' });
    expect(res).toMatchObject({ ok: false, field: 'password' });
  });
  it('kirish: to‘g‘ri va noto‘g‘ri parol', async () => {
    const { kv } = await setup();
    endSession(kv);
    expect(getSession(kv)).toBeNull();
    expect((await loginAccount(kv, { login: 'VALI01', password: 'Secret123' })).ok).toBe(true);
    const bad = await loginAccount(kv, { login: 'vali01', password: 'wrongpass1' });
    const none = await loginAccount(kv, { login: 'nobody', password: 'Secret123' });
    expect(bad.ok).toBe(false);
    expect(none.ok).toBe(false);
    // foydalanuvchi mavjudligini oshkor qilmaydi
    expect(bad).toEqual(none);
  });
  it('buzilgan saqlangan ma’lumotni e’tiborsiz qoldiradi', () => {
    const kv = memoryKV({ [USERS_KEY]: '{not json' });
    expect(loadUsers(kv)).toEqual([]);
    const kv2 = memoryKV({ [USERS_KEY]: JSON.stringify([{ login: 1 }]) });
    expect(loadUsers(kv2)).toEqual([]);
  });
});

describe('progress', () => {
  it('XP bir mavzu uchun faqat bir marta hisoblanadi', async () => {
    const { kv } = await setup();
    expect(markRead(kv, 'vali01', 'a')?.gained).toBe(XP_READ);
    expect(markRead(kv, 'vali01', 'a')?.gained).toBe(0);
    expect(getSession(kv)?.xp).toBe(XP_READ);
  });
  it('belgini olib tashlash XP ni qaytarib oladi: qayta belgilab XP yig‘ib bo‘lmaydi', async () => {
    const { kv } = await setup();
    markRead(kv, 'vali01', 'a');
    expect(unmarkRead(kv, 'vali01', 'a')?.profile).toMatchObject({ read: [], xp: 0 });
    expect(unmarkRead(kv, 'vali01', 'a')?.profile.xp).toBe(0);
    markRead(kv, 'vali01', 'a');
    markRead(kv, 'vali01', 'a');
    expect(getSession(kv)?.xp).toBe(XP_READ);
  });
  it('mashq XP si va daraja o‘sishi', async () => {
    const { kv } = await setup();
    const res = completeLab(kv, 'vali01', 'lab-password');
    expect(res?.gained).toBe(XP_LAB);
    expect(res?.levelUp).toBeNull();
    expect(completeLab(kv, 'vali01', 'lab-password')?.gained).toBe(0);
    // Keyingi daraja uchun yetarlicha mashq bajarilganda daraja oshadi
    const need = Math.ceil(LEVELS[1]!.xp / XP_LAB);
    let up = null;
    for (let i = 0; i < need; i++) up = completeLab(kv, 'vali01', `lab-extra-${i}`)?.levelUp ?? up;
    expect(up?.lvl).toBe(2);
  });
  it('mavjud bo‘lmagan foydalanuvchi uchun null', () => {
    expect(markRead(memoryKV(), 'nobody', 'a')).toBeNull();
  });
});

describe('mergeProgress', () => {
  it('birlashtiradi, XP ni qayta hisoblaydi va kamaytirmaydi', async () => {
    const { kv } = await setup();
    markRead(kv, 'vali01', 'x1');
    const ch = mergeProgress(kv, 'vali01', ['x1', 'x2'], ['L1']);
    expect([...(ch?.profile.read ?? [])].sort()).toEqual(['x1', 'x2']);
    expect(ch?.profile.xp).toBe(2 * XP_READ + XP_LAB);
    const again = mergeProgress(kv, 'vali01', ['x1'], []);
    expect(again?.profile.xp).toBe(2 * XP_READ + XP_LAB);
  });
});

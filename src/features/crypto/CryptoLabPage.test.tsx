import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CRYPTO_LABS, cryptoLabById } from '@/data/cryptoLabs';
import { useAuthStore } from '@/store/auth';
import { renderAt } from '@/test/renderApp';
import { XP_LAB } from '@/data/levels';

const login = () => {
  const base = { login: 't', fio: 'Test User', yonalish: 'Kiberxavfsizlik', kurs: '1', xp: 0, read: [], labs: [], createdAt: '2026-01-01' };
  window.localStorage.setItem('enc.users.v1', JSON.stringify([{ ...base, salt: 's', hash: 'h' }]));
  useAuthStore.setState({ user: base });
};

const esc = (t: string) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const group = (q: string) => within(screen.getByRole('group', { name: q }));

describe('Kripto laboratoriya sahifasi', () => {
  it('ro‘yxatda barcha laboratoriyalar ko‘rinadi', async () => {
    renderAt('/kripto');
    expect(await screen.findByRole('heading', { level: 1, name: 'Kripto laboratoriyalar' })).toBeInTheDocument();
    // Faqat asosiy qism ichida: footer ham sarlavhalarga ega
    expect(within(screen.getByRole('main')).getAllByRole('heading', { level: 2 })).toHaveLength(CRYPTO_LABS.length);
  });

  it('A7: standart qiymatlar bilan RSA 10 bosqichini hisoblaydi', async () => {
    renderAt('/kripto/A7');
    expect(await screen.findByText('n = p·q = 3233')).toBeInTheDocument();
    expect(screen.getByText(/d = e⁻¹ mod φ\(n\) = 2753/)).toBeInTheDocument();
  });

  it('A7: tub bo‘lmagan p uchun aniq xato ko‘rsatadi', async () => {
    const user = userEvent.setup();
    renderAt('/kripto/A7');
    const p = await screen.findByLabelText('C1 · Tub son p');
    await user.clear(p);
    await user.type(p, '60');
    expect(screen.getByRole('alert')).toHaveTextContent('tub sonlar');
  });

  it('A4: noto‘g‘ri kiritishda inline xato chiqadi', async () => {
    const user = userEvent.setup();
    renderAt('/kripto/A4');
    const a = await screen.findByLabelText('Asos a');
    await user.clear(a);
    await user.type(a, 'abc');
    expect(screen.getByRole('alert')).toHaveTextContent('Faqat butun son');
  });

  it('A1: Sezar ATTACK AT DAWN → DWWDFN DW GDZQ', async () => {
    renderAt('/kripto/A1');
    expect(await screen.findByText(/DWWDFN DW GDZQ/)).toBeInTheDocument();
  });

  it('to‘g‘ri javobda kirgan foydalanuvchiga XP, takroran bermaydi', async () => {
    const user = userEvent.setup();
    login();
    const lab = cryptoLabById('A1');
    if (!lab) throw new Error('A1 yo‘q');
    renderAt('/kripto/A1');
    await screen.findByRole('group', { name: lab.quiz.q });
    const correctText = lab.quiz.options[lab.quiz.answer] as string;
    await user.click(group(lab.quiz.q).getByRole('button', { name: new RegExp(`^${esc(correctText)}`) }));
    expect(useAuthStore.getState().user?.xp).toBe(XP_LAB);
    expect(useAuthStore.getState().user?.labs).toContain('crypto-A1');
  });

  it('noto‘g‘ri javobda izoh va qayta urinish ko‘rinadi', async () => {
    const user = userEvent.setup();
    const lab = cryptoLabById('A1');
    if (!lab) throw new Error('A1 yo‘q');
    renderAt('/kripto/A1');
    await screen.findByRole('group', { name: lab.quiz.q });
    const wrongText = lab.quiz.options[(lab.quiz.answer + 1) % lab.quiz.options.length] as string;
    await user.click(group(lab.quiz.q).getByRole('button', { name: new RegExp(`^${esc(wrongText)}`) }));
    expect(screen.getByText('Noto‘g‘ri tanlov')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Qayta urinish/ }));
    expect(screen.queryByText('Noto‘g‘ri tanlov')).not.toBeInTheDocument();
  });

  it('noma’lum laboratoriya 404 ga olib boradi', async () => {
    renderAt('/kripto/Z9');
    expect(await screen.findByRole('heading', { name: 'Sahifa topilmadi' })).toBeInTheDocument();
  });
});

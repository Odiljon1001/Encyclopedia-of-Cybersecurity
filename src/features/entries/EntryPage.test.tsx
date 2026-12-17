import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { entriesOf } from '@/data/content';
import { useAuthStore } from '@/store/auth';
import { renderAt } from '@/test/renderApp';
import { XP_READ } from '@/data/levels';

const first = () => {
  const e = entriesOf('fund')[0];
  if (!e) throw new Error('ma’lumot yo‘q');
  return e;
};

describe('Mavzu sahifasi', () => {
  it('sarlavha, breadcrumb va keyingi mavzuga havolani ko‘rsatadi', async () => {
    const e = first();
    renderAt(`/mavzu/${e.id}`);
    expect(await screen.findByRole('heading', { level: 1, name: e.n })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Joylashuv' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Mavzular orasida' })).toBeInTheDocument();
  });

    it('mehmonga profil yaratishni taklif qiladi', async () => {
    renderAt(`/mavzu/${first().id}`);
    const links = await screen.findAllByRole('link', { name: /ro‘yxatdan o‘tish/i });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toBeInTheDocument();
  });
  

  it('kirgan foydalanuvchi uchun belgilash XP beradi, qaytarish XP ni qaytarib oladi', async () => {
    const user = userEvent.setup();
    const e = first();
    useAuthStore.setState({
      user: { login: 't', fio: 'Test User', yonalish: 'Kiberxavfsizlik', kurs: '1', xp: 0, read: [], labs: [], createdAt: '2026-01-01' },
    });
    // saqlangan hisob bo‘lmasa ham, toggleRead faqat store holati bilan ishlamaydi: foydalanuvchini saqlab qo‘yamiz
    window.localStorage.setItem(
      'enc.users.v1',
      JSON.stringify([{ login: 't', fio: 'Test User', yonalish: 'Kiberxavfsizlik', kurs: '1', salt: 's', hash: 'h', xp: 0, read: [], labs: [], createdAt: '2026-01-01' }]),
    );
    renderAt(`/mavzu/${e.id}`);
    await user.click(await screen.findByRole('button', { name: 'O‘qildi deb belgilash' }));
    expect(useAuthStore.getState().user?.xp).toBe(XP_READ);
    await user.click(await screen.findByRole('button', { name: 'Belgini olib tashlash' }));
    expect(useAuthStore.getState().user?.xp).toBe(0);
    await user.click(await screen.findByRole('button', { name: 'O‘qildi deb belgilash' }));
    expect(useAuthStore.getState().user?.xp).toBe(XP_READ);
  });

  it('noma’lum mavzu 404 ga olib boradi', async () => {
    renderAt('/mavzu/yoq-id');
    expect(await screen.findByRole('heading', { name: 'Sahifa topilmadi' })).toBeInTheDocument();
  });
});

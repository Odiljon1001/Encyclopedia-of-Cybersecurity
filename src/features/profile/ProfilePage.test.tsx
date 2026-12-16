import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { useAuthStore } from '@/store/auth';
import { renderAt } from '@/test/renderApp';

describe('Profil sahifasi', () => {
  it('bo‘sh forma yuborilganda inline xatolarni ko‘rsatadi', async () => {
    const user = userEvent.setup();
    renderAt('/profil');
    await user.click(await screen.findByRole('button', { name: 'Kirish' }));
    const alerts = await screen.findAllByRole('alert');
    expect(alerts.map((a) => a.textContent)).toEqual(['Loginni kiriting.', 'Parolni kiriting.']);
  });

  it('noto‘g‘ri parol umumiy xabar beradi', async () => {
    const user = userEvent.setup();
    renderAt('/profil');
    await user.type(await screen.findByLabelText('Login'), 'nobody');
    await user.type(screen.getByLabelText('Parol'), 'Secret123');
    await user.click(screen.getByRole('button', { name: 'Kirish' }));
    expect(await screen.findByText(/Login yoki parol noto‘g‘ri/)).toBeInTheDocument();
  });

  it('ro‘yxatdan o‘tish, chiqish tasdiqi va qayta kirish', async () => {
    const user = userEvent.setup();
    renderAt('/profil');
    await user.click(await screen.findByRole('tab', { name: 'Ro‘yxatdan o‘tish' }));

    await user.click(screen.getByRole('button', { name: 'Profil yaratish' }));
    expect((await screen.findAllByRole('alert')).length).toBeGreaterThanOrEqual(4);

    await user.type(screen.getByLabelText(/Familiya/), 'Aliyev');
    await user.type(screen.getByLabelText(/^Ism/), 'Vali');
    await user.selectOptions(screen.getByLabelText('Yo‘nalish'), 'Kiberxavfsizlik');
    await user.selectOptions(screen.getByLabelText('Kurs'), '2');
    await user.type(screen.getByLabelText('Login'), 'vali01');
    await user.type(screen.getByLabelText('Parol'), 'Secret123');
    await user.click(screen.getByRole('button', { name: 'Profil yaratish' }));

    expect(await screen.findByRole('heading', { level: 1, name: 'Aliyev Vali' })).toBeInTheDocument();
    expect(useAuthStore.getState().user?.login).toBe('vali01');

    await user.click(screen.getByRole('button', { name: 'Chiqish' }));
    const dialog = await screen.findByRole('dialog');
    expect(dialog).toHaveTextContent('Profildan chiqasizmi?');
    await user.click(screen.getAllByRole('button', { name: 'Chiqish' }).at(-1) as HTMLElement);
    await waitFor(() => expect(useAuthStore.getState().user).toBeNull());

    await user.type(await screen.findByLabelText('Login'), 'vali01');
    await user.type(screen.getByLabelText('Parol'), 'Secret123');
    await user.click(screen.getByRole('button', { name: 'Kirish' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Aliyev Vali' })).toBeInTheDocument();
  });
});

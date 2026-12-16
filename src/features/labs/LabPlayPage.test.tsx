import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { labs } from '@/data/content';
import { useAuthStore } from '@/store/auth';
import { renderAt } from '@/test/renderApp';
import { XP_LAB } from '@/data/levels';

const lab = labs[0];
if (!lab) throw new Error('mashq yo‘q');
const optionButtons = () => within(screen.getByRole('group', { name: lab.q })).getAllByRole('button');

describe('Mashq sahifasi', () => {
  it('noto‘g‘ri javobda izoh va qayta urinishni ko‘rsatadi', async () => {
    const user = userEvent.setup();
    renderAt(`/amaliyot/${lab.id}`);
    const wrong = lab.opts.findIndex((_, i) => i !== lab.ans);
    await screen.findByRole('group', { name: lab.q });
    await user.click(optionButtons()[wrong] as HTMLElement);
    expect(screen.getByText('Noto‘g‘ri tanlov')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Qayta urinish/ }));
    expect(screen.queryByText('Noto‘g‘ri tanlov')).not.toBeInTheDocument();
  });

  it('to‘g‘ri javobda kirgan foydalanuvchiga XP beradi (faqat bir marta)', async () => {
    const user = userEvent.setup();
    window.localStorage.setItem(
      'enc.users.v1',
      JSON.stringify([{ login: 't', fio: 'Test User', yonalish: 'Kiberxavfsizlik', kurs: '1', salt: 's', hash: 'h', xp: 0, read: [], labs: [], createdAt: '2026-01-01' }]),
    );
    useAuthStore.setState({
      user: { login: 't', fio: 'Test User', yonalish: 'Kiberxavfsizlik', kurs: '1', xp: 0, read: [], labs: [], createdAt: '2026-01-01' },
    });
    renderAt(`/amaliyot/${lab.id}`);
    await screen.findByRole('group', { name: lab.q });
    await user.click(optionButtons()[lab.ans] as HTMLElement);
    expect(useAuthStore.getState().user?.xp).toBe(XP_LAB);
    expect(useAuthStore.getState().user?.labs).toContain(lab.id);
  });

  it('variantlar javobdan keyin bloklanadi', async () => {
    const user = userEvent.setup();
    renderAt(`/amaliyot/${lab.id}`);
    await screen.findByRole('group', { name: lab.q });
    await user.click(optionButtons()[lab.ans] as HTMLElement);
    for (const b of optionButtons()) expect(b).toBeDisabled();
  });
});

import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { CTF_CHALLENGES } from '@/data/ctf';
import { renderAt } from '@/test/renderApp';

describe('CTF arena', () => {
  it('barcha vazifalar ro‘yxatda, toifa bo‘yicha filtrlanadi', async () => {
    const user = userEvent.setup();
    renderAt('/ctf');
    const list = await screen.findByRole('list', { name: 'Vazifalar' });
    expect(within(list).getAllByRole('link')).toHaveLength(CTF_CHALLENGES.length);
    await user.click(screen.getByRole('button', { name: 'Kripto' }));
    const crypto = CTF_CHALLENGES.filter((c) => c.category === 'Crypto').length;
    expect(within(screen.getByRole('list', { name: 'Vazifalar' })).getAllByRole('link')).toHaveLength(crypto);
  });

  it('vazifa sahifasi: maslahat birin-ketin ochiladi, terminal fayllar bilan ishlaydi', async () => {
    const user = userEvent.setup();
    renderAt('/ctf/auth-bruteforce');
    expect(await screen.findByRole('heading', { level: 1, name: /Kim parolni/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Maslahat \(0\// }));
    expect(screen.getByRole('button', { name: /Maslahat \(1\// })).toBeInTheDocument();
    const input = screen.getByRole('textbox', { name: 'Buyruq kiriting' });
    await user.type(input, 'ls{Enter}');
    expect(within(screen.getByRole('log', { name: 'Terminal chiqishi' })).getAllByText('auth.log').length).toBeGreaterThan(0);
  });

  it('noma’lum vazifa ro‘yxatga qaytaradi', async () => {
    renderAt('/ctf/yoq');
    expect(await screen.findByRole('heading', { level: 1, name: 'CTF arena' })).toBeInTheDocument();
  });
});

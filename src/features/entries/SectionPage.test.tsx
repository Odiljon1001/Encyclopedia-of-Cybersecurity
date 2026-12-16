import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { entriesOf } from '@/data/content';
import { renderAt } from '@/test/renderApp';

describe('Bo‘lim sahifasi', () => {
  it('mavzular ro‘yxatini va sonini ko‘rsatadi', async () => {
    renderAt('/bolim/hujumlar');
    expect(await screen.findByRole('heading', { level: 1, name: 'Hujumlar' })).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent(`${entriesOf('atk').length} ta hujum`);
  });

  it('bitta harf bo‘yicha qidiradi', async () => {
    const user = userEvent.setup();
    renderAt('/bolim/hujumlar');
    const input = await screen.findByRole('searchbox', { name: 'Qidirish' });
    await user.type(input, 'e');
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThan(0);
    for (const h of screen.getAllByRole('heading', { level: 3 })) {
      expect(h.textContent ?? '').toMatch(/(^|[^a-z0-9])e/i);
    }
  });

  it('natija bo‘lmasa bo‘sh holat va tozalash tugmasini ko‘rsatadi', async () => {
    const user = userEvent.setup();
    renderAt('/bolim/hujumlar');
    await user.type(await screen.findByRole('searchbox', { name: 'Qidirish' }), 'zzzzqqq');
    expect(screen.getByText('Hech narsa topilmadi')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Filtrlarni tozalash' }));
    expect(screen.queryByText('Hech narsa topilmadi')).not.toBeInTheDocument();
  });

  it('noma’lum bo‘lim 404 ga olib boradi', async () => {
    renderAt('/bolim/yoq');
    expect(await screen.findByRole('heading', { name: 'Sahifa topilmadi' })).toBeInTheDocument();
  });
});

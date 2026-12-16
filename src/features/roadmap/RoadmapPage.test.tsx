import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { CAREERS, PLAN } from '@/data/roadmap';
import { renderAt } from '@/test/renderApp';

describe('Noldan boshlash sahifasi', () => {
  it('barcha bo‘limlar, kasblar va reja ko‘rinadi', async () => {
    renderAt('/yol-xaritasi');
    expect(await screen.findByRole('heading', { level: 1, name: 'Kiberxavfsizlik: noldan boshlash' })).toBeInTheDocument();
    expect(within(screen.getByRole('list', { name: 'Kasblar' })).getAllByRole('listitem').length).toBeGreaterThanOrEqual(CAREERS.length);
    expect(within(screen.getByRole('list', { name: 'Haftalik reja' })).getAllByRole('listitem').length).toBeGreaterThanOrEqual(PLAN.length);
    expect(screen.getByRole('heading', { level: 2, name: /Qonun va axloq/ })).toBeInTheDocument();
  });

  it('tashqi havolalar yangi oynada va noopener bilan ochiladi', async () => {
    renderAt('/yol-xaritasi');
    const list = await screen.findByRole('list', { name: 'Tashqi resurslar' });
    for (const a of within(list).getAllByRole('link')) {
      expect(a).toHaveAttribute('target', '_blank');
      expect(a.getAttribute('rel')).toContain('noopener');
    }
  });

  it('bo‘lim tugmalari sahifani 404 ga olib bormaydi, bo‘limga aylantiradi', async () => {
    const user = userEvent.setup();
    const scroll = vi.fn();
    Element.prototype.scrollIntoView = scroll;
    renderAt('/yol-xaritasi');
    const nav = await screen.findByRole('navigation', { name: 'Sahifa bo‘limlari' });
    await user.click(within(nav).getByRole('button', { name: 'Kasblar' }));
    expect(scroll).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('heading', { level: 1, name: 'Kiberxavfsizlik: noldan boshlash' })).toBeInTheDocument();
    expect(screen.queryByText('Sahifa topilmadi')).toBeNull();
  });
});

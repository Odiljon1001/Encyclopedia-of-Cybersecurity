import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { useAuthStore } from '@/store/auth';
import { renderAt } from '@/test/renderApp';

describe('Bosh sahifa', () => {
  it('kuchli tomonlar bloki va 7 ta bo‘lim ko‘rinadi', async () => {
    renderAt('/');
    expect(await screen.findByRole('heading', { level: 2, name: 'Nima uchun shu platforma' })).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /Simulyatorni ochish/ })).toHaveAttribute('href', '/osi?tab=inkapsulyatsiya');
    expect(within(screen.getByRole('main')).getAllByRole('link', { name: /Protokollar/ }).length).toBeGreaterThan(0);
    expect(screen.getAllByRole('heading', { level: 3 }).length).toBeGreaterThanOrEqual(7);
  });
});

describe('Bosh sahifa: dashboard', () => {
  it('statistika haqiqiy ma’lumotdan, mehmonga shaxsiy statistika yo‘q', async () => {
    const { entries, glossary } = await import('@/data/content');
    const { TOTAL_PRACTICE } = await import('@/data/practice');
    renderAt('/');
    const hero = await screen.findByRole('region', { name: 'Kirish' });
    expect(within(hero).getByText('Mavzu').nextSibling).toHaveTextContent(String(entries.length));
    expect(within(hero).getByText('Atama').nextSibling).toHaveTextContent(String(glossary.length));
    expect(within(hero).getByText('Amaliy mashq').nextSibling).toHaveTextContent(String(TOTAL_PRACTICE));
    expect(screen.queryByRole('region', { name: 'Sizning progressingiz' })).toBeNull();
    expect(within(hero).getByRole('link', { name: 'Noldan boshlash' })).toHaveAttribute('href', '/yol-xaritasi');
    expect(within(hero).getByRole('button', { name: /Tasodifiy mavzu/ })).toBeInTheDocument();
  });

  it('kirgan foydalanuvchi: progress, daraja, XP va bo‘lim progressi haqiqiy ma’lumotdan', async () => {
    const { entries, entriesOf } = await import('@/data/content');
    const { TOTAL_PRACTICE } = await import('@/data/practice');
    const firstSection = (await import('@/data/sections')).SECTIONS[0];
    if (!firstSection) throw new Error('bo‘lim yo‘q');
    const ids = entriesOf(firstSection.id).slice(0, 2).map((e) => e.id);
    useAuthStore.setState({
      user: { login: 't', fio: 'Aliyev Vali Karim', yonalish: 'Kiberxavfsizlik', kurs: '1', xp: 10, read: ids, labs: [], createdAt: '2026-01-01' },
    });
    renderAt('/');
    const panel = await screen.findByRole('region', { name: 'Sizning progressingiz' });
    expect(within(panel).getByText(/Salom, Vali!/)).toBeInTheDocument();
    expect(within(panel).getByText(`${ids.length}/${entries.length}`)).toBeInTheDocument();
    expect(within(panel).getByText(`0/${TOTAL_PRACTICE}`)).toBeInTheDocument();
    expect(within(panel).getByRole('progressbar', { name: 'Daraja progressi' })).toBeInTheDocument();
    const bar = screen.getByRole('progressbar', { name: `${firstSection.title}: o‘qish progressi` });
    expect(bar).toHaveAttribute('aria-valuenow', String(ids.length));
  });
});

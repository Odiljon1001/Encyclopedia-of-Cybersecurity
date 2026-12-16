import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { TRACKS } from '@/data/paths';
import { renderAt } from '@/test/renderApp';

describe('O‘quv yo‘llari', () => {
  it('ro‘yxatda barcha yo‘llar bor va birini ochish mumkin', async () => {
    const user = userEvent.setup();
    renderAt('/yollar');
    const list = await screen.findByRole('list', { name: 'Yo‘llar' });
    expect(within(list).getAllByRole('link')).toHaveLength(TRACKS.length);
    await user.click(within(list).getByRole('link', { name: /Kriptograf/ }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Kriptograf' })).toBeInTheDocument();
  });

  it('mavzu sahifasida ?track bo‘lsa qadam paneli ko‘rinadi', async () => {
    renderAt('/mavzu/fund-threat?track=soc');
    const nav = await screen.findByRole('navigation', { name: 'O‘quv yo‘li' });
    expect(within(nav).getByText(/Qadam 1\//)).toBeInTheDocument();
  });

  it('noma’lum yo‘l ro‘yxatga qaytaradi', async () => {
    renderAt('/yollar/yoq');
    expect(await screen.findByRole('heading', { level: 1, name: 'O‘quv yo‘llari' })).toBeInTheDocument();
  });
});

describe('O‘qish rejimlari', () => {
  it('«Shablon bo‘yicha»: tartibsiz modul ochilsa yumshoq oyna chiqadi, «Baribir ochish» o‘tkazadi', async () => {
    const user = userEvent.setup();
    renderAt('/yollar/soc');
    await user.click(await screen.findByRole('button', { name: 'Shablon bo‘yicha' }));
    expect(screen.getByRole('region', { name: 'Tavsiya etilgan keyingi qadam' })).toBeInTheDocument();
    expect(screen.queryByText(/Avval tavsiya: Modul/)).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /SIEM/ }));
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/kirish ochiq/)).toBeInTheDocument();
    await user.click(within(dialog).getByRole('button', { name: 'Baribir ochish' }));
    expect(await screen.findByRole('navigation', { name: 'O‘quv yo‘li' })).toBeInTheDocument();
  });

  it('«Erkin o‘qish»: oynasiz ochiladi, kartada «Avval tavsiya» belgisi bor', async () => {
    const user = userEvent.setup();
    renderAt('/yollar/soc');
    await user.click(await screen.findByRole('button', { name: 'Erkin o‘qish' }));
    expect(screen.getAllByText(/Avval tavsiya: Modul/).length).toBeGreaterThan(0);
    expect(screen.queryByRole('region', { name: 'Tavsiya etilgan keyingi qadam' })).not.toBeInTheDocument();
    await user.click(screen.getByRole('link', { name: /SIEM/ }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(await screen.findByRole('navigation', { name: 'O‘quv yo‘li' })).toBeInTheDocument();
  });

  it('rejimni almashtirish progressni o‘zgartirmaydi (hisob bir xil)', async () => {
    const user = userEvent.setup();
    renderAt('/yollar/soc');
    const before = (await screen.findByText(/qadam · \d+%/)).textContent;
    await user.click(screen.getByRole('button', { name: 'Erkin o‘qish' }));
    await user.click(screen.getByRole('button', { name: 'Shablon bo‘yicha' }));
    expect(screen.getByText(/qadam · \d+%/).textContent).toBe(before);
  });
});

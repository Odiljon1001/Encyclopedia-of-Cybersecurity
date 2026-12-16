import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { network } from '@/data/network';
import { useAuthStore } from '@/store/auth';
import { renderAt } from '@/test/renderApp';
import { XP_LAB } from '@/data/levels';

const base = { login: 't', fio: 'Test User', yonalish: 'Kiberxavfsizlik', kurs: '1', xp: 0, read: [], labs: [], createdAt: '2026-01-01' };
const login = () => {
  window.localStorage.setItem('enc.users.v1', JSON.stringify([{ ...base, salt: 's', hash: 'h' }]));
  useAuthStore.setState({ user: base });
};

describe('OSI va TCP/IP simulyatori', () => {
  it('standart bo‘lim: qatlamlar va TCP/IP moslik jadvali', async () => {
    renderAt('/osi');
    expect(await screen.findByRole('heading', { level: 1, name: 'OSI va TCP/IP simulyatori' })).toBeInTheDocument();
    expect(screen.getByRole('table', { name: 'TCP/IP qatlamlari va OSI bilan moslik' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Qatlamlar' })).toHaveAttribute('aria-selected', 'true');
  });

  it('protokol nomi «Protokollar» bo‘limiga havola bo‘ladi', async () => {
    renderAt('/osi');
    const links = await screen.findAllByRole('link', { name: 'HTTP' });
    expect(links[0]).toHaveAttribute('href', '/mavzu/proto-http');
  });

  it('inkapsulyatsiya: bosqichlar bo‘ylab yuradi va qatlamlar ko‘payadi', async () => {
    const user = userEvent.setup();
    renderAt('/osi?tab=inkapsulyatsiya');
    expect(await screen.findByText(`1-bosqich / 5 · ${network.encapsulationSteps[0]?.pdu}`)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Oldingi/ })).toBeDisabled();
    await user.click(screen.getByRole('button', { name: /Keyingi/ }));
    expect(screen.getByText(/^2-bosqich \/ 5/)).toBeInTheDocument();
    expect(within(screen.getByRole('region', { name: 'Paket tuzilishi' })).getByText('TCP Header')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Dekapsulyatsiya (qabul qilish)' }));
    expect(screen.getByText(/^1-bosqich \/ 5/)).toBeInTheDocument();
  });

  it('sarlavhalar: tanlangan sarlavha maydonlari almashadi', async () => {
    const user = userEvent.setup();
    renderAt('/osi?tab=sarlavhalar');
    expect(await screen.findByText('Destination MAC (6 bayt)')).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: /IPv4/ }));
    expect(screen.getByText('TTL — Time to Live (8 bit)')).toBeInTheDocument();
  });

  it('NAT: 2-bosqichda manba IP o‘zgargani belgilanadi', async () => {
    const user = userEvent.setup();
    renderAt('/osi?tab=nat');
    await screen.findByRole('heading', { level: 2, name: /1-bosqich/ });
    expect(screen.queryByText('o‘zgardi')).not.toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: '2-bosqich' }));
    expect(screen.getAllByText('o‘zgardi').length).toBeGreaterThanOrEqual(3);
  });

  it('ARP: bosqichlar va xavfsizlik bo‘limi ko‘rinadi', async () => {
    const user = userEvent.setup();
    renderAt('/osi?tab=arp');
    await screen.findByRole('heading', { level: 2, name: /1-bosqich/ });
    await user.click(screen.getByRole('button', { name: '2-bosqich' }));
    expect(screen.getByRole('heading', { level: 2, name: /ARP Request/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 3, name: 'Himoya: DAI' })).toBeInTheDocument();
  });

  it('test: hammasiga to‘g‘ri javob berilsa, XP beriladi (bir marta)', async () => {
    const user = userEvent.setup();
    login();
    renderAt('/osi?tab=test');
    for (let i = 0; i < network.quizQuestions.length; i++) {
      const legend = await screen.findByRole('group');
      const q = network.quizQuestions.find((x) => legend.textContent?.startsWith(x.q));
      if (!q) throw new Error('savol topilmadi');
      const correct = q.options[q.answer] as string;
      const buttons = within(legend).getAllByRole('button');
      const btn = buttons.find((b) => b.textContent?.includes(correct));
      if (!btn) throw new Error('to‘g‘ri variant topilmadi');
      await user.click(btn);
      await user.click(screen.getByRole('button', { name: i === 9 ? 'Natijani ko‘rish' : 'Keyingi savol' }));
    }
    expect(await screen.findByText('10/10')).toBeInTheDocument();
    expect(useAuthStore.getState().user?.xp).toBe(XP_LAB);
    expect(useAuthStore.getState().user?.labs).toContain('osi-quiz');
  });

  it('test: past natijada XP berilmaydi', async () => {
    const user = userEvent.setup();
    login();
    renderAt('/osi?tab=test');
    for (let i = 0; i < 10; i++) {
      const legend = await screen.findByRole('group');
      const q = network.quizQuestions.find((x) => legend.textContent?.startsWith(x.q));
      if (!q) throw new Error('savol topilmadi');
      const wrong = q.options[(q.answer + 1) % q.options.length] as string;
      const btn = within(legend).getAllByRole('button').find((b) => b.textContent?.includes(wrong));
      if (!btn) throw new Error('variant topilmadi');
      await user.click(btn);
      await user.click(screen.getByRole('button', { name: i === 9 ? 'Natijani ko‘rish' : 'Keyingi savol' }));
    }
    expect(await screen.findByText('0/10')).toBeInTheDocument();
    expect(useAuthStore.getState().user?.xp).toBe(0);
  });
});

describe('Portlar yorlig‘i', () => {
  it('diapazonlar va qidiruv ishlaydi; port yo‘q protokollarga «port —» chiqmaydi', async () => {
    const user = userEvent.setup();
    renderAt('/osi?tab=portlar');
    expect(await screen.findByText('0–1023')).toBeInTheDocument();
    expect(screen.getByText('65 536 ta port')).toBeInTheDocument();
    await user.type(screen.getByRole('searchbox', { name: 'Portni qidirish' }), 'rdp');
    const list = screen.getByRole('list', { name: 'Portlar ro‘yxati' });
    expect(within(list).getByText('3389')).toBeInTheDocument();
    expect(within(list).queryByText('443')).not.toBeInTheDocument();
  });

  it('qatlamlar: port yo‘q protokol «port ishlatmaydi» deb yoziladi', async () => {
    const user = userEvent.setup();
    renderAt('/osi');
    await user.click(await screen.findByRole('button', { name: /Presentation/ }));
    expect((await screen.findAllByText('port ishlatmaydi')).length).toBeGreaterThan(0);
    expect(screen.queryByText(/port —/)).not.toBeInTheDocument();
  });
});

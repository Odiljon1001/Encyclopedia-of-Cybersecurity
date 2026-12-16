import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { entries } from '@/data/content';
import { renderAt } from '@/test/renderApp';

describe('AdminPage', () => {
  beforeEach(() => localStorage.clear());

  it('ogohlantirish ko‘rinadi va qoralama bo‘sh', async () => {
    renderAt('/admin');
    expect(await screen.findByRole('heading', { level: 1, name: 'Kontent muharriri' })).toBeInTheDocument();
    expect(screen.getByText('Qoralama bo‘sh.')).toBeInTheDocument();
  });

  it('mavzu tahriri qoralamaga tushadi va saqlanadi', async () => {
    const user = userEvent.setup();
    renderAt('/admin');
    await user.selectOptions(await screen.findByLabelText(/^Mavzu/), entries[0].id);
    const nomi = screen.getByLabelText('Nomi', { selector: 'textarea' });
    await user.type(nomi, ' X');
    expect(screen.getByText(/Tahrir:/)).toBeInTheDocument();
    expect(JSON.parse(localStorage.getItem('enc.admin.draft.v1') ?? '{}').edit[entries[0].id].n).toBe(`${entries[0].n} X`);
  });

  it('yangi mavzu: bo‘sh forma inline xato beradi', async () => {
    const user = userEvent.setup();
    renderAt('/admin');
    await user.click(await screen.findByRole('button', { name: /Qoralamaga qo‘shish/ }));
    expect(await screen.findByText(/ID: faqat/)).toBeInTheDocument();
  });

  it('yangi mavzu to‘g‘ri qo‘shiladi', async () => {
    const user = userEvent.setup();
    renderAt('/admin');
    await user.type(await screen.findByLabelText(/^ID/), 'test-mavzu');
    await user.type(screen.getAllByLabelText('Nomi').at(-1) as HTMLElement, 'Test');
    await user.type(screen.getByLabelText('Qisqa tavsif', { selector: 'input' }), 'Tavsif');
    await user.click(screen.getByRole('button', { name: /Qoralamaga qo‘shish/ }));
    expect(await screen.findByText(/Yangi:/)).toBeInTheDocument();
  });
});

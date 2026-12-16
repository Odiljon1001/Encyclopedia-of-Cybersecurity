import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { scenarios } from '@/data/scenarios';
import { renderAt } from '@/test/renderApp';

describe('IncidentPlayPage', () => {
  beforeEach(() => localStorage.clear());

  it('ro‘yxatda barcha stsenariylar bor', async () => {
    renderAt('/hodisa');
    expect(await screen.findByRole('heading', { name: /Hodisaga javob/ })).toBeInTheDocument();
    expect(screen.getAllByRole('link', { name: /S\d\d/ }).length).toBeGreaterThanOrEqual(scenarios.length);
  });

  it('javobdan keyin barcha variantlar uchun izoh ko‘rinadi', async () => {
    const s = scenarios[0];
    renderAt(`/hodisa/${s.id}`);
    const user = userEvent.setup();
    const group = await screen.findByRole('group', { name: /Birinchi navbatda/ });
    await user.click(within(group).getAllByRole('button')[0]);
    await waitFor(() => expect(screen.getAllByText(/To‘g‘ri: |Nega emas: /)).toHaveLength(s.options.length));
  });

  it('noma’lum id 404 ga yo‘naltiradi', async () => {
    renderAt('/hodisa/NOPE');
    expect(await screen.findByRole('heading', { level: 1 })).toBeInTheDocument();
  });
});

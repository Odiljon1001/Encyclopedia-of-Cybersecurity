import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderAt } from '@/test/renderApp';

describe('CommandPalette', () => {
  it('Ctrl+K ochadi, topadi va Enter bilan o‘tadi', async () => {
    renderAt('/');
    const user = userEvent.setup();
    await screen.findByRole('main');
    await user.keyboard('{Control>}k{/Control}');
    const box = await screen.findByRole('combobox', { name: 'Qidiruv so‘rovi' });
    await user.type(box, 'osi');
    expect((await screen.findAllByRole('option')).length).toBeGreaterThan(0);
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('combobox')).not.toBeInTheDocument();
  });

  it('natija bo‘lmasa 0 ta natija deydi', async () => {
    renderAt('/');
    const user = userEvent.setup();
    await user.click(await screen.findByRole('button', { name: /Qidiruv/ }));
    await user.type(await screen.findByRole('combobox'), 'qqqqzzzz');
    expect(await screen.findByText('0 ta natija')).toBeInTheDocument();
  });
});

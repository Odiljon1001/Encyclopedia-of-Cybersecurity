import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { renderAt } from '@/test/renderApp';

describe('Testlar sahifasi', () => {
  it('7 ta mavzu ko‘rsatiladi, tanlangach savol chiqadi', async () => {
    const user = userEvent.setup();
    renderAt('/test');
    const list = await screen.findByRole('list', { name: 'Test mavzulari' });
    expect(within(list).getAllByRole('button')).toHaveLength(7);
    await user.click(within(list).getByRole('button', { name: /Firewall/ }));
    expect(await screen.findByText(/^Savol 1 \/ 10/)).toBeInTheDocument();
    // Faqat savol variantlari (sarlavhadagi ovoz tugmasi ham aria-pressed ga ega)
    const options = within(screen.getByRole('group')).getAllByRole('button');
    await user.click(options[0] as HTMLElement);
    expect(screen.getByRole('button', { name: /Keyingi/ })).toBeInTheDocument();
  });
});

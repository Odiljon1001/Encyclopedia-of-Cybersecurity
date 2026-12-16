import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { ConfirmDialog } from './ConfirmDialog';

describe('ConfirmDialog', () => {
  it('tasdiqlaganda onConfirm chaqiriladi va yopiladi', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    const onOpenChange = vi.fn();
    render(<ConfirmDialog open onOpenChange={onOpenChange} title="Sarlavha" description="Tavsif" confirmLabel="Ha" onConfirm={onConfirm} />);
    expect(screen.getByRole('dialog', { name: 'Sarlavha' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Ha' }));
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
  it('bekor qilganda onConfirm chaqirilmaydi', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ConfirmDialog open onOpenChange={() => undefined} title="T" description="D" confirmLabel="Ha" onConfirm={onConfirm} />);
    await user.click(screen.getByRole('button', { name: 'Bekor qilish' }));
    expect(onConfirm).not.toHaveBeenCalled();
  });
});

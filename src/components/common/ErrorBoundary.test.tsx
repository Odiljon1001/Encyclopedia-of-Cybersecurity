import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ErrorBoundary } from './ErrorBoundary';

function Boom(): never {
  throw new Error('sinov xatosi');
}

describe('ErrorBoundary', () => {
  it('xatoni ushlab, foydalanuvchiga tushunarli xabar ko‘rsatadi', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Kutilmagan xatolik');
    spy.mockRestore();
  });
  it('xatosiz bolalarni ko‘rsatadi', () => {
    render(
      <ErrorBoundary>
        <p>salom</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('salom')).toBeInTheDocument();
  });
});

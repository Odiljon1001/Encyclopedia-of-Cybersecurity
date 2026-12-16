import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { renderAt } from '@/test/renderApp';

describe('CertificatePage', () => {
  beforeEach(() => localStorage.clear());
  it('kirmagan foydalanuvchiga profil so‘raydi', async () => {
    renderAt('/sertifikat');
    expect(await screen.findByText('Varaqa uchun profil kerak')).toBeInTheDocument();
  });
});

import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { filterGlossary } from '@/lib/glossary';
import { renderAt } from '@/test/renderApp';

describe('filterGlossary', () => {
  const list = [
    { a: 'Phishing', d: 'Aldov orqali ma’lumot olish' },
    { a: 'Firewall', d: 'Trafik filtri' },
    { a: 'Salt', d: 'Xeshga qo‘shiladigan tasodifiy qiymat' },
  ];
  it('alifbo tartibida', () => expect(filterGlossary(list, '').map((x) => x.a)).toEqual(['Firewall', 'Phishing', 'Salt']));
  it('harf bo‘yicha', () => expect(filterGlossary(list, 'p').map((x) => x.a)).toEqual(['Phishing']));
  it('tavsif ichidan', () => expect(filterGlossary(list, 'trafik').map((x) => x.a)).toEqual(['Firewall']));
});

describe('Lug‘at sahifasi', () => {
  it('qidiruv natijani toraytiradi va bo‘sh holatni ko‘rsatadi', async () => {
    const user = userEvent.setup();
    renderAt('/lugat');
    const input = await screen.findByRole('searchbox', { name: 'Atamani qidirish' });
    await user.type(input, 'zzzzqqq');
    expect(screen.getByText('Atama topilmadi')).toBeInTheDocument();
  });
});

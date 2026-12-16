import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { renderAt } from '@/test/renderApp';

describe('O‘yinlar va boshlang‘ich yo‘l', () => {
  it('o‘yinlar sahifasida 7 ta o‘yin bor', async () => {
    renderAt('/oyin');
    expect(await screen.findByRole('heading', { level: 1, name: 'O‘yinlar' })).toBeInTheDocument();
    expect(within(screen.getByRole('main')).getAllByRole('heading', { level: 2 })).toHaveLength(7);
  });
  it('fishing o‘yini ochiladi', async () => {
    renderAt('/oyin/fishing');
    expect(await screen.findByRole('button', { name: 'Fishing' })).toBeInTheDocument();
  });
  it('yangi o‘yinlar ochiladi', async () => {
    for (const [path, name] of [['/oyin/shifr', 'Shifrni buz'], ['/oyin/parol', 'Parol quruvchi'], ['/oyin/zaiflik', 'Zaiflikni top'], ['/oyin/firewall', 'Firewall navbatchisi']] as const) {
      const { unmount } = renderAt(path);
      expect(await screen.findByRole('heading', { level: 1, name })).toBeInTheDocument();
      expect(screen.getByRole('radiogroup', { name: 'Qiyinlik darajasi' })).toBeInTheDocument();
      unmount();
    }
  });
  it('boshlang‘ich yo‘l sahifasi ochiladi', async () => {
    renderAt('/boshlash');
    expect(await screen.findByRole('heading', { level: 1, name: 'Boshlang‘ich yo‘l' })).toBeInTheDocument();
  });
});

describe('Yangiliklar', () => {
  it('sahifa ochiladi va yozuvlar ko‘rinadi', async () => {
    renderAt('/yangiliklar');
    expect(await screen.findByRole('heading', { level: 1, name: /Yangiliklar/ })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').length).toBeGreaterThan(0);
  });
});

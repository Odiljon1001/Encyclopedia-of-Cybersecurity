import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { NAV_GROUPS } from './nav';
import { Sidebar } from './Sidebar';
import { SIDEBAR_KEY, initialCollapsed, useSidebarStore } from '@/store/sidebar';
import { browserKV } from '@/lib/storage';
import { renderAt } from '@/test/renderApp';

const original = window.matchMedia;
const setDesktop = (matches: boolean) => {
  window.matchMedia = ((query: string) =>
    ({
      matches,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList) as typeof window.matchMedia;
};

const at = (path: string) => {
  const router = createMemoryRouter([{ path: '*', element: <Sidebar /> }], { initialEntries: [path] });
  return render(<RouterProvider router={router} />);
};

beforeEach(() => useSidebarStore.setState({ collapsed: false }));
afterEach(() => {
  window.matchMedia = original;
});

describe('Sidebar', () => {
  it('barcha havolalar NAV_GROUPS dan olinadi va faol sahifa belgilanadi', () => {
    at('/lugat');
    const nav = screen.getByRole('navigation', { name: 'Yon panel' });
    const total = 1 + NAV_GROUPS.reduce((n, g) => n + g.items.length, 0);
    expect(within(nav).getAllByRole('link')).toHaveLength(total);
    expect(within(nav).getByRole('link', { name: 'Lug‘at' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Bosh sahifa' })).not.toHaveAttribute('aria-current');
  });

  it('yig‘ish: matn yashirinadi, nomlar aria-label da qoladi va holat eslab qolinadi', async () => {
    const user = userEvent.setup();
    at('/');
    const toggle = screen.getByRole('button', { name: 'Yon panelni yig‘ish' });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await user.click(toggle);
    expect(browserKV.get(SIDEBAR_KEY)).toBe('collapsed');
    expect(screen.getByRole('button', { name: 'Yon panelni yoyish' })).toHaveAttribute('aria-expanded', 'false');
    const nav = screen.getByRole('navigation', { name: 'Yon panel' });
    const osi = within(nav).getByRole('link', { name: 'OSI va TCP/IP' });
    expect(osi).toHaveAttribute('href', '/osi');
    expect(osi).toHaveAttribute('title', 'OSI va TCP/IP');
    expect(screen.queryByRole('heading', { name: 'Amaliyot' })).toBeNull();
  });
});

describe('initialCollapsed', () => {
  it('saqlangan tanlov ustun; bo‘lmasa 1280px dan tor ekranda yig‘iladi', () => {
    expect(initialCollapsed(null, 1100)).toBe(true);
    expect(initialCollapsed(null, 1280)).toBe(false);
    expect(initialCollapsed('open', 1100)).toBe(false);
    expect(initialCollapsed('collapsed', 1920)).toBe(true);
  });
});

describe('AppShell: desktop va mobil', () => {
  it('desktopda doimiy panel bor, burger tugmasi yo‘q', async () => {
    setDesktop(true);
    renderAt('/yol-xaritasi');
    expect(await screen.findByRole('navigation', { name: 'Yon panel' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Menyuni ochish/ })).toBeNull();
  });

  it('kichik ekranda panel yo‘q, burger va pastki navigatsiya bor', async () => {
    setDesktop(false);
    renderAt('/yol-xaritasi');
    expect(await screen.findByRole('button', { name: /Menyuni ochish/ })).toBeInTheDocument();
    expect(screen.queryByRole('navigation', { name: 'Yon panel' })).toBeNull();
    expect(screen.getByRole('navigation', { name: 'Mobil navigatsiya' })).toBeInTheDocument();
  });
});

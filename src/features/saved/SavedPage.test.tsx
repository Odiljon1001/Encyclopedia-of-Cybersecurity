import { screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { entries } from '@/data/content';
import { useBookmarks } from '@/store/bookmarks';
import { renderAt } from '@/test/renderApp';

describe('SavedPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useBookmarks.setState({ ids: [] });
  });
  it('bo‘sh holat', async () => {
    renderAt('/saqlangan');
    expect(await screen.findByText('Hali hech narsa saqlanmagan')).toBeInTheDocument();
  });
  it('saqlangan mavzuni ko‘rsatadi, yo‘q id ni o‘tkazib yuboradi', async () => {
    const e = entries[0];
    useBookmarks.setState({ ids: [e.id, 'yoq-id'] });
    renderAt('/saqlangan');
    expect(await screen.findByRole('button', { name: new RegExp(`${e.n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} ni saqlanganlardan`) })).toBeInTheDocument();
  });
  it('toggle: qo‘shadi va olib tashlaydi', () => {
    expect(useBookmarks.getState().toggle('a')).toBe(true);
    expect(useBookmarks.getState().toggle('a')).toBe(false);
  });
});

import { render, screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { describe, expect, it } from 'vitest';
import { TRACKS } from '@/data/paths';
import { ReturnToTrackBar } from './ReturnToTrackBar';

const at = (path: string) => {
  const router = createMemoryRouter([{ path: '*', element: <ReturnToTrackBar /> }], { initialEntries: [path] });
  return render(<RouterProvider router={router} />);
};

describe('ReturnToTrackBar', () => {
  it('?track= bor amaliyot sahifasida yo‘lga qaytish havolasini ko‘rsatadi', () => {
    const t = TRACKS[0];
    at(`/amaliyot/x?track=${t.id}`);
    expect(screen.getByRole('link', { name: new RegExp(t.title) })).toHaveAttribute('href', `/yollar/${t.id}`);
  });
  it('noma’lum track yoki mavzu sahifasida hech narsa chiqarmaydi', () => {
    at('/amaliyot/x?track=yoq');
    expect(screen.queryByRole('link')).toBeNull();
  });
  it('mavzu sahifasida TrackStepper bor, panel chiqmaydi', () => {
    at(`/mavzu/a?track=${TRACKS[0].id}`);
    expect(screen.queryByRole('link')).toBeNull();
  });
});

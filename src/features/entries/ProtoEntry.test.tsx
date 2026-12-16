import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { entriesOf } from '@/data/content';
import { renderAt } from '@/test/renderApp';

describe('Protokol mavzusi', () => {
  it('«Oddiy tilda» bloki ko‘rsatiladi', async () => {
    renderAt('/mavzu/proto-tcp');
    expect(await screen.findByRole('heading', { level: 2, name: 'Oddiy tilda' })).toBeInTheDocument();
  });
  it('bo‘lim sahifasi ochiladi', async () => {
    renderAt('/bolim/protokollar');
    // Suspense yuklanish holati ham role="status" ga ega: haqiqiy matn chiqquncha kutamiz
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(`${entriesOf('proto').length} ta protokol`));
  });
});

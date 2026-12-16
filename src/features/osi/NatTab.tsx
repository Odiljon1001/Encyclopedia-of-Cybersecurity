import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { network } from '@/data/network';
import type { NatHop } from '@/data/network';
import { cn } from '@/lib/utils';

const ROWS: { key: keyof NatHop; label: string }[] = [
  { key: 'srcMac', label: 'Source MAC' },
  { key: 'dstMac', label: 'Destination MAC' },
  { key: 'srcIpPort', label: 'Source IP : Port' },
  { key: 'dstIpPort', label: 'Destination IP : Port' },
  { key: 'ttl', label: 'TTL' },
];

/** Izoh qavsini (masalan, «(NAT)») solishtirishda hisobga olmaymiz. */
const core = (s: string): string => s.replace(/\s*\(.*\)\s*$/, '');

export function NatTab() {
  const hops = network.natHops;
  const [i, setI] = useState(0);
  const hop = hops[i];
  const prev = i > 0 ? hops[i - 1] : undefined;
  if (!hop) return null;
  return (
    <div>
      <p className="max-w-2xl text-muted">Kompyuterdan veb-serverga yo‘lda MAC-manzillar har routerda yangilanadi, IP-manzil esa faqat NAT/PAT nuqtasida almashadi. O‘zgargan maydonlar belgilanadi.</p>
      <ol className="my-4 flex gap-2" aria-label="Bosqichlar">
        {hops.map((h, idx) => (
          <li key={h.hop} className="flex-1">
            <button
              type="button"
              onClick={() => setI(idx)}
              aria-current={idx === i ? 'step' : undefined}
              className={cn('min-h-11 w-full rounded-md border text-sm font-medium', idx === i ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-surface hover:bg-surface-2')}
            >
              {h.hop}-bosqich
            </button>
          </li>
        ))}
      </ol>
      <section className="card space-y-3 p-4" aria-live="polite">
        <h2 className="text-lg font-semibold">{hop.title}</h2>
        <p className="text-sm leading-relaxed">{hop.desc}</p>
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">Paket maydonlari {hop.hop}-bosqichda</caption>
          <tbody>
            {ROWS.map((r) => {
              const changed = prev !== undefined && core(String(prev[r.key])) !== core(String(hop[r.key]));
              return (
                <tr key={r.key} className="border-b border-line last:border-0">
                  <th scope="row" className="w-2/5 py-2 pr-3 font-medium">{r.label}</th>
                  <td className={cn('break-words py-2 font-mono text-xs sm:text-sm', changed && 'rounded bg-warn-soft px-2 text-warn')}>
                    {hop[r.key]}
                    {changed ? <span className="ml-2 font-sans text-xs font-semibold">o‘zgardi</span> : null}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        <p className="rounded-md bg-accent-soft p-3 text-sm">{hop.natNote}</p>
      </section>
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0}>
          <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Oldingi
        </Button>
        <Button onClick={() => setI((v) => Math.min(hops.length - 1, v + 1))} disabled={i === hops.length - 1}>
          Keyingi <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

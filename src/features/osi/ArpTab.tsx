import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/Button';
import { ARP_SECURITY, network } from '@/data/network';
import { cn } from '@/lib/utils';

export function ArpTab() {
  const steps = network.arpSteps;
  const [i, setI] = useState(0);
  const step = steps[i];
  if (!step) return null;
  const rows: [string, string][] = [
    ['Rejim', step.mode],
    ['Source MAC', step.srcMac],
    ['Destination MAC', step.dstMac],
    ['Opcode', step.opcode],
    ['ARP kesh', step.cacheState],
  ];
  return (
    <div>
      <p className="max-w-2xl text-muted">Kompyuter routerning MAC-manzilini bilmasa, ARP orqali so‘raydi. Bosqichlarni ketma-ket ko‘ring.</p>
      <ol className="my-4 grid grid-cols-4 gap-2" aria-label="ARP bosqichlari">
        {steps.map((s, idx) => (
          <li key={s.step}>
            <button
              type="button"
              onClick={() => setI(idx)}
              aria-current={idx === i ? 'step' : undefined}
              aria-label={`${s.step}-bosqich`}
              className={cn('min-h-11 w-full rounded-md border text-sm font-medium', idx === i ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-surface hover:bg-surface-2')}
            >
              {s.step}
            </button>
          </li>
        ))}
      </ol>
      <section className="card space-y-3 p-4" aria-live="polite">
        <h2 className="text-lg font-semibold">{step.title}</h2>
        <p className="text-sm leading-relaxed">{step.desc}</p>
        <dl className="divide-y divide-line text-sm">
          {rows.map(([k, v]) => (
            <div key={k} className="grid gap-1 py-2 sm:grid-cols-[10rem_1fr]">
              <dt className="font-medium">{k}</dt>
              <dd className="break-words font-mono text-xs sm:text-sm">{v}</dd>
            </div>
          ))}
        </dl>
      </section>
      <div className="mt-4 flex gap-2">
        <Button variant="secondary" onClick={() => setI((v) => Math.max(0, v - 1))} disabled={i === 0}>
          <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Oldingi
        </Button>
        <Button onClick={() => setI((v) => Math.min(steps.length - 1, v + 1))} disabled={i === steps.length - 1}>
          Keyingi <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </Button>
      </div>
      <h2 className="mb-2 mt-8 text-lg font-semibold">ARP va xavfsizlik</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {ARP_SECURITY.map((a) => (
          <li key={a.title} className="card p-4">
            <h3 className="font-semibold">{a.title}</h3>
            <p className="mt-1 text-sm text-muted">{a.text}</p>
          </li>
        ))}
      </ul>
    </div>
  );
}

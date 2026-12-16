import { useState } from 'react';
import { HEADER_ORDER, network } from '@/data/network';
import type { HeaderKey } from '@/data/network';
import { cn } from '@/lib/utils';

export function HeadersTab() {
  const [key, setKey] = useState<HeaderKey>('ethernet');
  const block = network.headerDetails[key];
  return (
    <div>
      <p className="max-w-2xl text-muted">So‘rov <code className="font-mono text-sm">GET https://example.uz/index.html</code> paketining har bir sarlavhasini tanlab, maydonlar ma’nosini ko‘ring.</p>
      <div role="tablist" aria-label="Sarlavhalar" className="my-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {HEADER_ORDER.map((h) => (
          <button
            key={h.key}
            role="tab"
            type="button"
            id={`hdr-tab-${h.key}`}
            aria-selected={key === h.key}
            aria-controls="hdr-panel"
            onClick={() => setKey(h.key)}
            className={cn('min-h-12 rounded-md border px-3 text-sm font-medium', key === h.key ? 'border-accent bg-accent-soft text-accent' : 'border-line bg-surface hover:bg-surface-2')}
          >
            {h.label}
            <span className="block text-xs font-normal text-muted">{h.key === 'payload' ? '5 bayt + yuklama' : `${h.bytes} bayt`}</span>
          </button>
        ))}
      </div>
      <section id="hdr-panel" role="tabpanel" aria-labelledby={`hdr-tab-${key}`} className="card p-4">
        <h2 className="text-lg font-semibold">{block.title}</h2>
        <p className="text-xs text-muted">{block.layer}</p>
        <dl className="mt-3 divide-y divide-line">
          {block.fields.map((f) => (
            <div key={f.name} className="grid gap-1 py-3 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] sm:gap-4">
              <div>
                <dt className="text-sm font-medium">{f.name}</dt>
                <dd className="mt-0.5 break-words font-mono text-sm text-accent">{f.value}</dd>
              </div>
              <dd className="text-sm text-muted">{f.desc}</dd>
            </div>
          ))}
        </dl>
      </section>
    </div>
  );
}

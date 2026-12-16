import { useMemo, useState } from 'react';
import { PORTS, PORT_GROUPS, PORT_RANGES, RISK_LABEL } from '@/data/ports';
import type { PortGroup, PortRisk } from '@/data/ports';
import { cn } from '@/lib/utils';

const RISK_CLASS: Record<PortRisk, string> = {
  ok: 'border-green-500/50 text-green-600 dark:text-green-400',
  care: 'border-amber-500/60 text-amber-600 dark:text-amber-400',
  danger: 'border-red-500/60 text-red-600 dark:text-red-400',
};

export function PortsTab() {
  const [group, setGroup] = useState<PortGroup | null>(null);
  const [q, setQ] = useState('');
  const list = useMemo(() => {
    const s = q.trim().toLowerCase();
    return PORTS.filter((p) => (!group || p.group === group) && (!s || `${p.port} ${p.name} ${p.use}`.toLowerCase().includes(s)));
  }, [group, q]);

  return (
    <div>
      <p className="max-w-2xl text-muted">
        Port — kompyuterdagi «eshik raqami»: IP-manzil qurilmani, port esa shu qurilmadagi aniq xizmatni (veb, pochta, SSH…) ko‘rsatadi. Har bir IP-manzilda <strong className="text-fg">65 536 ta port</strong> bor (0 dan 65535 gacha). Port faqat TCP va UDP bilan ishlaydi.
      </p>

      <ul className="my-4 grid gap-2 sm:grid-cols-3" aria-label="Port diapazonlari">
        {PORT_RANGES.map((r) => (
          <li key={r.range} className="card p-3">
            <p className="font-mono text-sm text-accent">{r.range}</p>
            <p className="text-sm font-medium">{r.name}</p>
            <p className="mt-1 text-xs text-muted">{r.desc}</p>
          </li>
        ))}
      </ul>

      <h2 className="text-lg font-semibold">Ko‘p uchraydigan portlar ({PORTS.length} ta)</h2>
      <p className="text-sm text-muted">Bu to‘liq ro‘yxat emas: eng muhim va hujumlarda tez-tez nishon bo‘ladigan portlar.</p>

      <div className="my-3 flex flex-wrap gap-2" role="group" aria-label="Guruh bo‘yicha filtr">
        <button type="button" aria-pressed={group === null} onClick={() => setGroup(null)} className={cn('min-h-11 rounded-full border px-3 text-sm', group === null ? 'border-accent bg-accent-soft font-medium text-accent' : 'border-line bg-surface text-muted hover:text-fg')}>
          Hammasi
        </button>
        {PORT_GROUPS.map((g) => (
          <button key={g} type="button" aria-pressed={group === g} onClick={() => setGroup(g)} className={cn('min-h-11 rounded-full border px-3 text-sm', group === g ? 'border-accent bg-accent-soft font-medium text-accent' : 'border-line bg-surface text-muted hover:text-fg')}>
            {g}
          </button>
        ))}
      </div>

      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        aria-label="Portni qidirish"
        placeholder="Port raqami yoki nomi: 443, SSH, MySQL…"
        className="mb-3 min-h-11 w-full rounded-md border border-line bg-surface px-3 text-sm"
      />

      <ul className="space-y-2" aria-label="Portlar ro‘yxati">
        {list.map((p) => (
          <li key={`${p.port}-${p.name}`} className="card p-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="rounded-md bg-surface-2 px-2 py-0.5 font-mono text-sm font-semibold text-accent">{p.port}</span>
              <span className="font-medium">{p.name}</span>
              <span className="text-xs text-muted">{p.proto}</span>
              <span className={cn('ml-auto rounded-full border px-2 py-0.5 text-xs', RISK_CLASS[p.risk])}>{RISK_LABEL[p.risk]}</span>
            </div>
            <p className="mt-1 text-sm">{p.use}</p>
            <p className="mt-1 text-sm text-muted">{p.note}</p>
          </li>
        ))}
        {list.length === 0 ? <li className="text-sm text-muted">Hech narsa topilmadi.</li> : null}
      </ul>
      <p className="mt-3 text-xs text-muted">Faqat o‘z tarmog‘ingizda yoki ruxsat olingan joyda tekshiring: begona tizimlarni skanerlash qonunga zid bo‘lishi mumkin.</p>
    </div>
  );
}

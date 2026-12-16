import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { osiLayers, entryById } from '@/data/content';
import { network, PROTOCOL_LINKS } from '@/data/network';
import { cn } from '@/lib/utils';

type Direction = 'send' | 'receive';

const chipLink =
  'inline-flex min-h-8 items-center rounded-md bg-accent-soft px-2.5 text-xs font-medium text-accent hover:underline';

function ProtocolChip({ name }: { name: string }) {
  const id = PROTOCOL_LINKS[name];
  if (id && entryById.has(id)) {
    return (
      <Link to={`/mavzu/${id}`} className={chipLink} title="Oddiy tilda tushuntirish">
        {name}
      </Link>
    );
  }
  // «HTTP/HTTPS» kabi juft nomlar: har bir qismi alohida havola bo‘ladi
  const parts = name.split('/');
  if (parts.length > 1 && parts.every((p) => PROTOCOL_LINKS[p] && entryById.has(PROTOCOL_LINKS[p]))) {
    return (
      <span className="inline-flex items-center gap-1">
        {parts.map((p, i) => (
          <span key={p} className="inline-flex items-center gap-1">
            {i > 0 ? <span aria-hidden="true" className="text-muted">/</span> : null}
            <Link to={`/mavzu/${PROTOCOL_LINKS[p]}`} className={chipLink} title="Oddiy tilda tushuntirish">
              {p}
            </Link>
          </span>
        ))}
      </span>
    );
  }
  return <span className="inline-flex min-h-8 items-center rounded-md bg-surface-2 px-2.5 text-xs text-muted">{name}</span>;
}

export function LayersTab() {
  const reduce = useReducedMotion();
  const layers = [...osiLayers].sort((a, b) => b.l - a.l);
  const [selected, setSelected] = useState<number>(7);
  const [direction, setDirection] = useState<Direction>('send');
  const current = layers.find((l) => l.l === selected) ?? layers[0];

  return (
    <div>
      <p className="max-w-2xl text-muted">
        Ma’lumot yuborilganda yuqori qatlamdan pastga o‘tadi va har qatlam o‘z sarlavhasini qo‘shadi (inkapsulyatsiya); qabul qilishda teskari tartibda ochiladi.
      </p>
      <div className="my-4 flex flex-wrap gap-2" role="group" aria-label="Yo‘nalish">
        <Button variant={direction === 'send' ? 'primary' : 'secondary'} aria-pressed={direction === 'send'} onClick={() => setDirection('send')}>
          <ArrowDown aria-hidden="true" className="h-4 w-4" /> Yuborish
        </Button>
        <Button variant={direction === 'receive' ? 'primary' : 'secondary'} aria-pressed={direction === 'receive'} onClick={() => setDirection('receive')}>
          <ArrowUp aria-hidden="true" className="h-4 w-4" /> Qabul qilish
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)]">
        <ol className="space-y-2" aria-label="OSI qatlamlari">
          {(direction === 'send' ? layers : [...layers].reverse()).map((l, i) => (
            <li key={l.l}>
              <motion.button
                type="button"
                onClick={() => setSelected(l.l)}
                aria-pressed={selected === l.l}
                initial={reduce ? false : { opacity: 0, x: direction === 'send' ? -12 : 12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: reduce ? 0 : i * 0.06 }}
                key={`${direction}-${l.l}`}
                className={cn('flex min-h-14 w-full items-center gap-3 rounded-lg border bg-surface p-3 text-left', selected === l.l ? 'border-accent shadow-card' : 'border-line hover:bg-surface-2')}
              >
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md font-bold text-white" style={{ backgroundColor: l.color }} aria-hidden="true">
                  {l.l}
                </span>
                <span className="min-w-0">
                  <span className="block font-medium">{l.name}</span>
                  <span className="block text-xs text-muted">PDU: {l.pduName}</span>
                </span>
              </motion.button>
            </li>
          ))}
        </ol>

        <AnimatePresence mode="wait">
          {current ? (
            <motion.section
              key={current.l}
              aria-live="polite"
              initial={reduce ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reduce ? { opacity: 0 } : { opacity: 0, y: -8 }}
              className="card space-y-3 p-4"
            >
              <h2 className="text-lg font-semibold">{current.l}-qatlam · {current.name}</h2>
              <p>{current.desc}</p>
              <dl className="space-y-2 text-sm">
                <div><dt className="font-medium">Vazifasi</dt><dd className="text-muted">{current.task}</dd></div>
                <div><dt className="font-medium">Misol</dt><dd className="text-muted">{current.example}</dd></div>
                <div><dt className="font-medium">{direction === 'send' ? 'Qo‘shadigani' : 'Olib tashlaydigani'}</dt><dd className="text-muted">{current.adds}</dd></div>
              </dl>
              {current.protocols.length > 0 ? (
                <div>
                  <h3 className="mb-1 text-sm font-medium">Protokollar</h3>
                  <ul className="space-y-1 text-sm">
                    {current.protocols.map((p) => (
                      <li key={p.name} className="rounded-md bg-surface-2 px-3 py-2">
                        <ProtocolChip name={p.name} />
                        <span className="ml-2 text-muted">{/^\d/.test(p.port) ? `port ${p.port}` : 'port ishlatmaydi'}</span>
                        <span className="mt-1 block text-muted">{p.desc}</span>
                      </li>
                    ))}
                  </ul>
                  <p className="mt-2 text-xs text-muted">Ko‘k nomlar «Protokollar» bo‘limidagi oddiy tildagi tushuntirishga olib boradi. «Port ishlatmaydi» — bu format yoki quyi qatlam protokoli; portlar faqat TCP/UDP orqali ishlaydigan xizmatlarga tegishli. Barcha portlar — «Portlar» yorlig‘ida.</p>
                </div>
              ) : null}
            </motion.section>
          ) : null}
        </AnimatePresence>
      </div>

      <h2 className="mb-2 mt-8 text-lg font-semibold">TCP/IP modeli bilan moslik</h2>
      <div className="overflow-x-auto">
        <table className="card w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">TCP/IP qatlamlari va OSI bilan moslik</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="p-3">TCP/IP qatlami</th>
              <th scope="col" className="p-3">OSI moslik</th>
              <th scope="col" className="p-3">PDU</th>
              <th scope="col" className="p-3">Protokollar</th>
            </tr>
          </thead>
          <tbody>
            {network.tcpipLayers.map((t) => (
              <tr key={t.num} className="border-b border-line last:border-0 align-top">
                <th scope="row" className="p-3 font-medium">{t.num}. {t.name}</th>
                <td className="p-3 text-muted">{t.osiMap}</td>
                <td className="p-3 text-muted">{t.pdu}</td>
                <td className="p-3">
                  <span className="flex flex-wrap gap-1">{t.protocols.map((p) => <ProtocolChip key={p} name={p} />)}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2 className="mb-2 mt-8 text-lg font-semibold">OSI va TCP/IP farqlari</h2>
      <div className="overflow-x-auto">
        <table className="card w-full min-w-[34rem] border-collapse text-left text-sm">
          <caption className="sr-only">OSI va TCP/IP modellarini taqqoslash</caption>
          <thead>
            <tr className="border-b border-line">
              <th scope="col" className="p-3">Mezon</th>
              <th scope="col" className="p-3">OSI</th>
              <th scope="col" className="p-3">TCP/IP</th>
            </tr>
          </thead>
          <tbody>
            {network.modelComparison.map((c) => (
              <tr key={c.criteria} className="border-b border-line last:border-0 align-top">
                <th scope="row" className="p-3 font-medium">{c.criteria}</th>
                <td className="p-3 text-muted">{c.osi}</td>
                <td className="p-3 text-muted">{c.tcpip}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

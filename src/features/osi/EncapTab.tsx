import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { network } from '@/data/network';
import { cn } from '@/lib/utils';

type Mode = 'encap' | 'decap';

function blockTone(label: string): string {
  if (/Header/i.test(label)) return 'border-accent bg-accent-soft';
  if (/Trailer|FCS/i.test(label)) return 'border-warn bg-warn-soft';
  if (/signal/i.test(label)) return 'border-line bg-surface-2 font-mono';
  return 'border-good bg-good-soft';
}

export function EncapTab() {
  const reduce = useReducedMotion();
  const steps = network.encapsulationSteps;
  const [mode, setMode] = useState<Mode>('encap');
  const [pos, setPos] = useState(0); // 0..steps.length-1 — joriy yo‘nalishdagi tartib
  const [auto, setAuto] = useState(false);

  const last = steps.length - 1;
  const step = steps[mode === 'encap' ? pos : last - pos];

  useEffect(() => {
    if (!auto) return;
    if (pos >= last) {
      setAuto(false);
      return;
    }
    const t = window.setTimeout(() => setPos((p) => Math.min(p + 1, last)), 1800);
    return () => window.clearTimeout(t);
  }, [auto, pos, last]);

  const switchMode = (m: Mode) => {
    setMode(m);
    setPos(0);
    setAuto(false);
  };

  if (!step) return null;
  // Inkapsulyatsiyada qatlamlar qo‘shilgani sari ko‘payadi; dekapsulyatsiyada yechilgani sari kamayadi.
  const shown = mode === 'encap' ? step.layers : (steps[last - pos - 1]?.layers ?? ['Veb-sahifa brauzerda ko‘rsatildi']);

  return (
    <div>
      <p className="max-w-2xl text-muted">Brauzer <code className="font-mono text-sm">https://example.uz/index.html</code> ni so‘raganda ma’lumot qatlamlar bo‘ylab qanday o‘ralishini (yoki ochilishini) bosqichma-bosqich ko‘ring.</p>
      <div className="my-4 flex flex-wrap gap-2" role="group" aria-label="Jarayon turi">
        <Button variant={mode === 'encap' ? 'primary' : 'secondary'} aria-pressed={mode === 'encap'} onClick={() => switchMode('encap')}>
          Inkapsulyatsiya (yuborish)
        </Button>
        <Button variant={mode === 'decap' ? 'primary' : 'secondary'} aria-pressed={mode === 'decap'} onClick={() => switchMode('decap')}>
          Dekapsulyatsiya (qabul qilish)
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="card space-y-3 p-4" aria-live="polite">
          <p className="text-xs font-medium text-muted">
            {pos + 1}-bosqich / {steps.length} · {step.pdu}
          </p>
          <h2 className="text-lg font-semibold">{mode === 'encap' ? step.encapTitle : step.decapTitle}</h2>
          <p className="text-sm leading-relaxed">{mode === 'encap' ? step.encapDesc : step.decapDesc}</p>
          <dl className="grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-md bg-surface-2 p-2"><dt className="text-muted">OSI</dt><dd className="font-medium">{step.osi}</dd></div>
            <div className="rounded-md bg-surface-2 p-2"><dt className="text-muted">TCP/IP</dt><dd className="font-medium">{step.tcpip}</dd></div>
          </dl>
        </section>

        <section className="card flex min-h-56 flex-col justify-center gap-1.5 p-4" aria-label="Paket tuzilishi">
          <AnimatePresence mode="popLayout" initial={false}>
            {shown.map((label) => (
              <motion.div
                key={`${mode}-${label}`}
                layout={!reduce}
                initial={reduce ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={reduce ? { opacity: 0 } : { opacity: 0, scale: 0.9 }}
                className={cn('rounded-md border-2 px-3 py-2 text-center text-sm font-medium', blockTone(label))}
              >
                {label}
              </motion.div>
            ))}
          </AnimatePresence>
        </section>
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button variant="secondary" onClick={() => { setAuto(false); setPos((p) => Math.max(0, p - 1)); }} disabled={pos === 0}>
          <ChevronLeft aria-hidden="true" className="h-4 w-4" /> Oldingi
        </Button>
        <Button onClick={() => { setAuto(false); setPos((p) => Math.min(last, p + 1)); }} disabled={pos === last}>
          Keyingi <ChevronRight aria-hidden="true" className="h-4 w-4" />
        </Button>
        <Button variant="secondary" onClick={() => { if (pos >= last) setPos(0); setAuto((a) => !a); }} aria-pressed={auto}>
          {auto ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
          {auto ? 'To‘xtatish' : 'Avto-ijro'}
        </Button>
        <Button variant="ghost" onClick={() => { setAuto(false); setPos(0); }}>
          <RotateCcw aria-hidden="true" className="h-4 w-4" /> Boshidan
        </Button>
      </div>
    </div>
  );
}

import { motion, useReducedMotion } from 'framer-motion';
import { Icon } from '@/components/common/icons';
import { simFor } from '@/data/labSim';
import type { SimNode } from '@/data/labSim';
import { cn } from '@/lib/utils';

export type LabState = 'question' | 'ok' | 'bad';

function Node({ node, tone }: { node: SimNode; tone: string }) {
  return (
    <div className="flex w-20 flex-col items-center gap-1.5 text-center sm:w-24">
      <span className={cn('flex h-12 w-12 items-center justify-center rounded-full border-2 bg-surface sm:h-14 sm:w-14', tone)}>
        <Icon name={node.icon} className="h-6 w-6" />
      </span>
      <span className="text-xs font-medium leading-tight">{node.label}</span>
    </div>
  );
}

/** Mashq sahnasi: paket hujumchidan nishonga qarab harakatlanadi; natijaga qarab to‘xtaydi yoki yetib boradi. */
export function LabScene({ sim, state }: { sim: string; state: LabState }) {
  const cfg = simFor(sim);
  const reduce = useReducedMotion();
  const targetTone = state === 'ok' ? 'border-good text-good' : state === 'bad' ? 'border-bad text-bad' : 'border-line text-fg';
  const midTone = state === 'ok' ? 'border-good text-good' : 'border-line text-fg';
  const packetColor = state === 'ok' ? 'bg-good' : state === 'bad' ? 'bg-bad' : 'bg-warn';
  const endX = state === 'ok' ? '50%' : '100%';

  const targetText = state === 'ok' ? cfg.tok : state === 'bad' ? cfg.tbad : cfg.tq;
  const status = state === 'ok' ? cfg.sok : state === 'bad' ? cfg.sbad : cfg.sq;

  return (
    <figure className="card overflow-hidden p-4" aria-label="Mashq sahnasi">
      <div className="relative flex items-start justify-between px-1">
        <Node node={cfg.a} tone="border-line text-fg" />
        <Node node={cfg.m} tone={midTone} />
        <Node node={cfg.t} tone={targetTone} />
        <div aria-hidden="true" className="absolute left-12 right-12 top-6 h-0.5 bg-line sm:top-7">
          <motion.span
            key={state}
            className={cn('absolute -top-1.5 h-3.5 w-3.5 rounded-full', packetColor)}
            style={{ marginLeft: -7 }}
            initial={{ left: '0%' }}
            animate={
              reduce
                ? { left: endX }
                : state === 'question'
                  ? { left: ['0%', '50%', '0%'] }
                  : { left: endX }
            }
            transition={
              reduce
                ? { duration: 0 }
                : state === 'question'
                  ? { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }
                  : { duration: 0.9, ease: 'easeOut' }
            }
          />
        </div>
      </div>
      <figcaption className="mt-4 space-y-2 text-center">
        <p className={cn('rounded-md px-3 py-2 font-mono text-xs sm:text-sm', state === 'ok' ? 'bg-good-soft text-good' : state === 'bad' ? 'bg-bad-soft text-bad' : 'bg-surface-2 text-fg')}>
          {targetText}
        </p>
        <p role="status" aria-live="polite" className="text-sm text-muted">
          {status}
        </p>
      </figcaption>
    </figure>
  );
}

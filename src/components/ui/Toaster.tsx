import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useEffect } from 'react';
import { useToastStore } from '@/store/toast';
import type { ToastItem } from '@/store/toast';
import { cn } from '@/lib/utils';

const STYLE = {
  success: { cls: 'border-good/40 bg-good-soft text-good', Icon: CheckCircle2 },
  error: { cls: 'border-bad/40 bg-bad-soft text-bad', Icon: AlertCircle },
  info: { cls: 'border-line bg-surface text-fg', Icon: Info },
} as const;

function ToastView({ item }: { item: ToastItem }) {
  const dismiss = useToastStore((s) => s.dismiss);
  const reduce = useReducedMotion();
  useEffect(() => {
    const t = window.setTimeout(() => dismiss(item.id), item.kind === 'error' ? 7000 : 4000);
    return () => window.clearTimeout(t);
  }, [item.id, item.kind, dismiss]);
  const { cls, Icon } = STYLE[item.kind];
  return (
    <motion.li
      layout={!reduce}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduce ? { opacity: 0 } : { opacity: 0, x: 24 }}
      className={cn('pointer-events-auto flex items-start gap-3 rounded-lg border p-3 shadow-pop', cls)}
    >
      <Icon aria-hidden="true" className="mt-0.5 h-5 w-5 shrink-0" />
      <p className="flex-1 text-sm font-medium">{item.message}</p>
      <button
        type="button"
        aria-label="Xabarni yopish"
        onClick={() => dismiss(item.id)}
        className="-m-2 flex h-11 w-11 shrink-0 items-center justify-center rounded-md hover:bg-black/5"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </motion.li>
  );
}

export function Toaster() {
  const items = useToastStore((s) => s.items);
  return (
    <div
      role="region"
      aria-label="Bildirishnomalar"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-[60] flex justify-center px-4 md:justify-end lg:bottom-6"
    >
      <ul className="w-full max-w-sm space-y-2">
        <AnimatePresence initial={false}>
          {items.map((t) => (
            <ToastView key={t.id} item={t} />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

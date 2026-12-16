import { usePrefsStore } from '@/store/prefs';
import { cn } from '@/lib/utils';
import type { LearningMode } from '@/lib/studentPrefs';

const OPTIONS: readonly { id: LearningMode; label: string; hint: string }[] = [
  { id: 'guided', label: 'Shablon bo‘yicha', hint: 'Tavsiya etilgan ketma-ketlik; tartibsiz ochsangiz yumshoq ogohlantirish chiqadi.' },
  { id: 'open', label: 'Erkin o‘qish', hint: 'Istalgan moduldan boshlang; ogohlantirishlarsiz.' },
];

/** Ikki rejim orasida bir zumda almashadi; progress va XP o‘zgarmaydi. */
export function LearningModeToggle() {
  const mode = usePrefsStore((s) => s.prefs.learningMode);
  const update = usePrefsStore((s) => s.update);
  return (
    <div role="group" aria-label="O‘qish rejimi" className="my-3">
      <div className="grid grid-cols-2 gap-1 rounded-md border border-line bg-surface-2 p-1">
        {OPTIONS.map((o) => (
          <button key={o.id} type="button" aria-pressed={mode === o.id} onClick={() => update({ learningMode: o.id })} className={cn('min-h-11 rounded px-3 text-sm', mode === o.id ? 'bg-accent font-medium text-accent-fg' : 'text-muted hover:text-fg')}>
            {o.label}
          </button>
        ))}
      </div>
      <p className="mt-1 text-xs text-muted">{OPTIONS.find((o) => o.id === mode)?.hint}</p>
    </div>
  );
}

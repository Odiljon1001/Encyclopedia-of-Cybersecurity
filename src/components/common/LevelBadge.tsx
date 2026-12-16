import { LevelIcon } from './icons';
import { getLevel, getNextLevel, levelProgress } from '@/lib/xp';

export function LevelBadge({ xp }: { xp: number }) {
  const lvl = getLevel(xp);
  const next = getNextLevel(xp);
  const pct = levelProgress(xp);
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-3">
        <span className="flex h-11 w-11 items-center justify-center rounded-full bg-accent-soft text-accent">
          <LevelIcon lvl={lvl.lvl} className="h-6 w-6" />
        </span>
        <div>
          <p className="text-sm font-semibold">
            {lvl.lvl}-daraja · {lvl.name}
          </p>
          <p className="text-xs text-muted">{xp} XP</p>
        </div>
      </div>
      <div
        role="progressbar"
        aria-label="Daraja progressi"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2 overflow-hidden rounded-full bg-surface-2"
      >
        <div className="h-full rounded-full bg-accent transition-[width] duration-500" style={{ width: `${pct}%` }} />
      </div>
      <p className="text-xs text-muted">{next ? `Keyingi daraja uchun yana ${next.xp - xp} XP` : 'Eng yuqori darajaga erishdingiz'}</p>
    </div>
  );
}

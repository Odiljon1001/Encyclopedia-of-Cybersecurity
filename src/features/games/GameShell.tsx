import type { ReactNode } from 'react';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { PracticeNav } from '@/components/common/PracticeNav';
import { Button } from '@/components/ui/Button';
import { DIFF_LABEL, DIFF_ORDER } from '@/lib/difficulty';
import type { DiffMode } from '@/lib/difficulty';
import { getBest } from '@/lib/games';
import { cn } from '@/lib/utils';
import type { DifficultyState } from './useDifficulty';
import { browserKV } from '@/lib/storage';

const MODES: readonly DiffMode[] = ['auto', ...DIFF_ORDER];

export function DifficultyPicker({ diff }: { diff: DifficultyState }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-2 text-sm">
      <span className="text-muted">Qiyinlik:</span>
      <div role="radiogroup" aria-label="Qiyinlik darajasi" className="inline-flex rounded-md border border-line p-1">
        {MODES.map((m) => (
          <button
            key={m}
            type="button"
            role="radio"
            aria-checked={diff.mode === m}
            onClick={() => diff.setMode(m)}
            className={cn('min-h-9 rounded px-3', diff.mode === m ? 'bg-accent font-medium text-accent-fg' : 'hover:bg-surface-2')}
          >
            {m === 'auto' ? 'Avto' : DIFF_LABEL[m]}
          </button>
        ))}
      </div>
      <span className="text-muted">Hozir: <strong className="text-fg">{DIFF_LABEL[diff.level]}</strong>{diff.mode === 'auto' ? ' (daraja bo‘yicha)' : ''}</span>
    </div>
  );
}

export function GameShell({ section, title, intro, diff, children }: { section: string; title: string; intro: string; diff?: DifficultyState; children: ReactNode }) {
  return (
    <div data-section={section} className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'O‘yinlar', to: '/oyin' }, { label: title }]} />
      <PracticeNav />
      <h1 className="text-2xl font-bold">{title}</h1>
      <p className="mt-1 text-muted">{intro}</p>
      {diff ? <DifficultyPicker diff={diff} /> : null}
      <div className="mt-5">{children}</div>
    </div>
  );
}

export function GameResult({ gameId, percentage, detail, onRestart }: { gameId: string; percentage: number; detail: string; onRestart: () => void }) {
  const ok = percentage >= 70;
  return (
    <div role="status" className={`card card-accent p-6 text-center ${ok ? 'bg-good-soft' : 'bg-warn-soft'}`}>
      <p className="text-4xl font-extrabold text-accent">{percentage}%</p>
      <p className="mt-1 font-semibold">{ok ? 'Zo‘r natija!' : 'Yana urinib ko‘ring'}</p>
      <p className="mt-1 text-sm text-muted">{detail}</p>
      <p className="mt-1 text-sm text-muted">Eng yaxshi natija: {getBest(browserKV, gameId)}</p>
      <Button className="mt-4" onClick={onRestart}>
        Qayta o‘ynash
      </Button>
    </div>
  );
}

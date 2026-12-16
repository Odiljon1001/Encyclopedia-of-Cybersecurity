import { Lightbulb, RotateCcw } from 'lucide-react';
import { useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { LabScene } from './LabScene';
import type { LabState } from './LabScene';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { labs } from '@/data/content';
import { XP_LAB } from '@/data/levels';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { toast } from '@/store/toast';

export default function LabPlayPage() {
  const { id } = useParams();
  const lab = labs.find((l) => l.id === id);
  const user = useAuthStore((s) => s.user);
  const finishLab = useAuthStore((s) => s.finishLab);
  const [picked, setPicked] = useState<number | null>(null);
  const [hint, setHint] = useState(false);
  useDocumentTitle(lab?.t);

  if (!lab) return <Navigate to="/404" replace />;

  const answered = picked !== null;
  const correct = picked === lab.ans;
  const state: LabState = !answered ? 'question' : correct ? 'ok' : 'bad';
  const idx = labs.findIndex((l) => l.id === lab.id);
  const nextLab = labs[idx + 1];

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    if (i === lab.ans) {
      if (user) {
        const gained = finishLab(lab.id);
        toast.success(gained > 0 ? `To‘g‘ri! +${gained} XP` : 'To‘g‘ri! Bu mashq avval bajarilgan.');
      } else {
        toast.success('To‘g‘ri! XP saqlash uchun profilga kiring.');
      }
    } else {
      toast.error('Bu javob to‘g‘ri emas. Izohni o‘qing va qayta urining.');
    }
  };
  const retry = () => {
    setPicked(null);
    setHint(false);
  };

  return (
    <div data-section="fw" className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Amaliyot', to: '/amaliyot' }, { label: lab.t }]} />
      <h1 className="text-2xl font-bold">{lab.t}</h1>
      <p className="mt-2 text-muted">{lab.scene}</p>

      <div className="my-5">
        <LabScene sim={lab.sim} state={state} />
      </div>

      <fieldset className="space-y-2">
        <legend className="mb-2 text-lg font-semibold">{lab.q}</legend>
        {lab.opts.map((o, i) => {
          const isPicked = picked === i;
          const isAnswer = answered && i === lab.ans;
          return (
            <button
              key={o}
              type="button"
              disabled={answered}
              onClick={() => choose(i)}
              aria-pressed={isPicked}
              className={cn(
                'flex min-h-12 w-full items-center gap-3 rounded-lg border p-3 text-left text-sm sm:text-base',
                !answered && 'border-line bg-surface hover:border-accent hover:bg-accent-soft',
                isAnswer && 'border-good bg-good-soft',
                answered && isPicked && !correct && 'border-bad bg-bad-soft',
                answered && !isPicked && !isAnswer && 'border-line bg-surface opacity-70',
              )}
            >
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="flex-1">{o}</span>
              {isAnswer ? <span className="text-xs font-semibold text-good">To‘g‘ri</span> : null}
              {answered && isPicked && !correct ? <span className="text-xs font-semibold text-bad">Noto‘g‘ri</span> : null}
            </button>
          );
        })}
      </fieldset>

      {lab.hint && !answered ? (
        <div className="mt-3">
          {hint ? (
            <p className="rounded-md bg-warn-soft p-3 text-sm text-warn">{lab.hint}</p>
          ) : (
            <Button variant="ghost" onClick={() => setHint(true)}>
              <Lightbulb aria-hidden="true" className="h-4 w-4" /> Maslahat
            </Button>
          )}
        </div>
      ) : null}

      {answered ? (
        <section aria-live="polite" className="card mt-5 space-y-3 p-4">
          <h2 className="font-semibold">{correct ? `To‘g‘ri javob${user ? `! (+${XP_LAB} XP birinchi marta)` : '!'}` : 'Noto‘g‘ri tanlov'}</h2>
          <ul className="space-y-2 text-sm">
            {lab.opts.map((o, i) => (
              <li key={o}>
                <strong>{String.fromCharCode(65 + i)}.</strong> <span className="text-muted">{lab.why[i]}</span>
              </li>
            ))}
          </ul>
          <p className="rounded-md bg-accent-soft p-3 text-sm">{lab.exp}</p>
          <div className="flex flex-wrap gap-2">
            {!correct ? (
              <Button onClick={retry}>
                <RotateCcw aria-hidden="true" className="h-4 w-4" /> Qayta urinish
              </Button>
            ) : null}
            {nextLab ? (
              <Link to={`/amaliyot/${nextLab.id}`} onClick={retry} className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 text-sm font-medium hover:bg-surface-2">
                Keyingi mashq
              </Link>
            ) : (
              <Link to="/amaliyot" className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 text-sm font-medium hover:bg-surface-2">
                Barcha mashqlar
              </Link>
            )}
          </div>
        </section>
      ) : null}
    </div>
  );
}

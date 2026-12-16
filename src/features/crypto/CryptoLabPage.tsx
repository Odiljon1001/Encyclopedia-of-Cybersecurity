import { ArrowLeft, ArrowRight, RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { CALCULATORS } from './calculators/registry';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { CRYPTO_LABS, cryptoLabById, cryptoProgressId } from '@/data/cryptoLabs';
import { XP_LAB } from '@/data/levels';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { shuffle } from '@/lib/shuffle';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { toast } from '@/store/toast';

export default function CryptoLabPage() {
  const { id } = useParams();
  const lab = cryptoLabById(id);
  const user = useAuthStore((s) => s.user);
  const finishLab = useAuthStore((s) => s.finishLab);
  const [picked, setPicked] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  useDocumentTitle(lab?.title);

  // Variantlar har safar (va har urinishda) aralashadi: to‘g‘ri javob doim bir joyda emas.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const options = useMemo(() => (lab ? shuffle(lab.quiz.options.map((text, i) => ({ text, correct: i === lab.quiz.answer }))) : []), [lab?.id, round]);

  if (!lab) return <Navigate to="/404" replace />;

  const Calc = CALCULATORS[lab.id];
  const idx = CRYPTO_LABS.findIndex((l) => l.id === lab.id);
  const prev = CRYPTO_LABS[idx - 1];
  const next = CRYPTO_LABS[idx + 1];
  const answered = picked !== null;
  const correct = answered && options[picked]?.correct === true;

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    if (options[i]?.correct) {
      if (user) {
        const gained = finishLab(cryptoProgressId(lab.id));
        toast.success(gained > 0 ? `To‘g‘ri! +${gained} XP` : 'To‘g‘ri! Bu laboratoriya avval bajarilgan.');
      } else toast.success('To‘g‘ri! XP saqlash uchun profilga kiring.');
    } else toast.error('Bu javob to‘g‘ri emas. Izohni o‘qing va qayta urining.');
  };
  const retry = () => {
    setPicked(null);
    setRound((r) => r + 1);
  };

  return (
    <div data-section="crypt" className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Kripto laboratoriyalar', to: '/kripto' }, { label: lab.id }]} />
      <h1 className="text-2xl font-bold">{lab.title}</h1>
      <p className="mt-2 leading-relaxed text-muted">{lab.theory}</p>
      <p className="mt-3 overflow-x-auto rounded-md bg-accent-soft p-3 font-mono text-sm" aria-label="Formula">
        {lab.formula}
      </p>
      {lab.note ? <p className="mt-3 rounded-md bg-warn-soft p-3 text-sm text-warn">{lab.note}</p> : null}

      {Calc ? (
        <section aria-label="Kalkulyator" className="card mt-5 p-4">
          <h2 className="mb-3 font-semibold">Amaliyot</h2>
          <Calc />
        </section>
      ) : null}

      <section aria-labelledby="quiz-q" className="mt-6">
        <fieldset className="space-y-2">
          <legend id="quiz-q" className="mb-2 text-lg font-semibold">
            {lab.quiz.q}
          </legend>
          {options.map((o, i) => {
            const isPicked = picked === i;
            return (
              <button
                key={`${round}-${o.text}`}
                type="button"
                disabled={answered}
                aria-pressed={isPicked}
                onClick={() => choose(i)}
                className={cn(
                  'flex min-h-12 w-full items-center gap-3 rounded-lg border p-3 text-left text-sm sm:text-base',
                  !answered && 'border-line bg-surface hover:border-accent hover:bg-accent-soft',
                  answered && o.correct && 'border-good bg-good-soft',
                  answered && isPicked && !o.correct && 'border-bad bg-bad-soft',
                  answered && !isPicked && !o.correct && 'border-line bg-surface opacity-70',
                )}
              >
                <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">
                  {String.fromCharCode(65 + i)}
                </span>
                <span className="flex-1">{o.text}</span>
                {answered && o.correct ? <span className="text-xs font-semibold text-good">To‘g‘ri</span> : null}
                {answered && isPicked && !o.correct ? <span className="text-xs font-semibold text-bad">Noto‘g‘ri</span> : null}
              </button>
            );
          })}
        </fieldset>
        {answered ? (
          <div aria-live="polite" className="card mt-4 space-y-3 p-4">
            <h2 className="font-semibold">{correct ? `To‘g‘ri javob${user ? ` (+${XP_LAB} XP birinchi marta)` : ''}` : 'Noto‘g‘ri tanlov'}</h2>
            <p className="rounded-md bg-accent-soft p-3 text-sm">{lab.quiz.why}</p>
            {!correct ? (
              <Button onClick={retry}>
                <RotateCcw aria-hidden="true" className="h-4 w-4" /> Qayta urinish
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>

      <nav aria-label="Laboratoriyalar orasida" className="mt-8 grid gap-3 sm:grid-cols-2">
        {prev ? (
          <Link to={`/kripto/${prev.id}`} onClick={retry} className="card flex min-h-14 items-center gap-2 p-3 hover:shadow-pop">
            <ArrowLeft aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
            <span className="min-w-0"><span className="block text-xs text-muted">Oldingi</span><span className="block truncate font-medium">{prev.id} · {prev.title}</span></span>
          </Link>
        ) : <span />}
        {next ? (
          <Link to={`/kripto/${next.id}`} onClick={retry} className="card flex min-h-14 items-center justify-end gap-2 p-3 text-right hover:shadow-pop">
            <span className="min-w-0"><span className="block text-xs text-muted">Keyingi</span><span className="block truncate font-medium">{next.id} · {next.title}</span></span>
            <ArrowRight aria-hidden="true" className="h-4 w-4 shrink-0 text-muted" />
          </Link>
        ) : null}
      </nav>
    </div>
  );
}

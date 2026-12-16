import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { XP_LAB } from '@/data/levels';
import { VFS_SCENARIOS } from '@/data/vfsScenarios';
import { LogTerminal } from './LogTerminal';
import { scenarioById, scenarioProgressId, scenarios } from '@/data/scenarios';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { shuffle } from '@/lib/shuffle';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { useStreakStore } from '@/store/streak';
import { toast } from '@/store/toast';

export default function IncidentPlayPage() {
  const { id } = useParams();
  const scenario = scenarioById(id);
  const user = useAuthStore((s) => s.user);
  const finishLab = useAuthStore((s) => s.finishLab);
  const answerStreak = useStreakStore((s) => s.answer);
  const [picked, setPicked] = useState<number | null>(null);
  const [round, setRound] = useState(0);
  useDocumentTitle(scenario?.title);

  // Variantlar har safar aralashadi: to‘g‘ri javob doim bir joyda emas.
  const options = useMemo(
    () => (scenario ? shuffle(scenario.options.map((text, i) => ({ text, why: scenario.why[i] ?? '', correct: i === scenario.correct }))) : []),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [scenario?.id, round],
  );

  if (!scenario) return <Navigate to="/404" replace />;

  const vfs = VFS_SCENARIOS[scenario.id];
  const answered = picked !== null;
  const correct = answered && options[picked]?.correct === true;
  const idx = scenarios.findIndex((s) => s.id === scenario.id);
  const next = scenarios[idx + 1];

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    answerStreak(options[i]?.correct === true);
    if (options[i]?.correct) {
      if (user) {
        const gained = finishLab(scenarioProgressId(scenario.id));
        toast.success(gained > 0 ? `To‘g‘ri! +${gained} XP` : 'To‘g‘ri! Bu stsenariy avval bajarilgan.');
      } else toast.success('To‘g‘ri! XP saqlash uchun profilga kiring.');
    } else toast.error('Bu eng yaxshi harakat emas. Izohni o‘qing.');
  };
  const retry = () => {
    setPicked(null);
    setRound((r) => r + 1);
  };

  return (
    <div data-section="atk" className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Hodisalar', to: '/hodisa' }, { label: scenario.id }]} />
      <h1 className="text-2xl font-bold">{scenario.title}</h1>
      <p className="mt-3 rounded-lg border border-warn/40 bg-warn-soft p-4 leading-relaxed text-warn">
        <strong>Ogohlantirish: </strong>
        {scenario.brief}
      </p>

      {vfs ? (
        <details className="card mt-5 p-4">
          <summary className="min-h-11 cursor-pointer font-semibold">Loglarni o‘zingiz tekshiring (terminal)</summary>
          <p className="mb-3 mt-1 text-sm text-muted">Ixtiyoriy: javob berishdan oldin dalillarni toping. Bu mashq uchun XP bermaydi, lekin to‘g‘ri qarorga yordam beradi.</p>
          <LogTerminal env={vfs} />
        </details>
      ) : null}

      <fieldset className="mt-5 space-y-2">
        <legend className="mb-2 text-lg font-semibold">Birinchi navbatda qanday harakat qilasiz?</legend>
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
                'flex min-h-12 w-full items-start gap-3 rounded-lg border p-3 text-left text-sm sm:text-base',
                !answered && 'border-line bg-surface hover:border-accent hover:bg-accent-soft',
                answered && o.correct && 'border-good bg-good-soft',
                answered && isPicked && !o.correct && 'border-bad bg-bad-soft',
                answered && !isPicked && !o.correct && 'border-line bg-surface',
              )}
            >
              <span aria-hidden="true" className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">
                {String.fromCharCode(65 + i)}
              </span>
              <span className="flex-1">
                {o.text}
                {answered ? <span className={cn('mt-2 block text-sm', o.correct ? 'text-good' : 'text-muted')}>{o.correct ? 'To‘g‘ri: ' : 'Nega emas: '}{o.why}</span> : null}
              </span>
            </button>
          );
        })}
      </fieldset>

      {answered ? (
        <div aria-live="polite" className="card mt-4 space-y-3 p-4">
          <h2 className="font-semibold">{correct ? `To‘g‘ri javob${user ? ` (+${XP_LAB} XP birinchi marta)` : ''}` : 'Noto‘g‘ri tanlov'}</h2>
          <div className="flex flex-wrap gap-2">
            {!correct ? (
              <Button onClick={retry}>
                <RotateCcw aria-hidden="true" className="h-4 w-4" /> Qayta urinish
              </Button>
            ) : null}
            {next ? (
              <Link to={`/hodisa/${next.id}`} onClick={retry} className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 text-sm font-medium hover:bg-surface-2">
                Keyingi stsenariy
              </Link>
            ) : (
              <Link to="/hodisa" className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 text-sm font-medium hover:bg-surface-2">
                Barcha stsenariylar
              </Link>
            )}
          </div>
        </div>
      ) : null}
    </div>
  );
}

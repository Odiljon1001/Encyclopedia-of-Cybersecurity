import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useBlocker, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { entriesOf } from '@/data/content';
import { network } from '@/data/network';
import { PORTS } from '@/data/ports';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { QUIZ_TOPICS, fromAttacks, fromNet, fromPorts, fromQa, pickQuestions } from '@/lib/quiz';
import type { QuizQuestion, QuizTopicId } from '@/lib/quiz';
import { cn } from '@/lib/utils';
import { useStreakStore } from '@/store/streak';

const PASS_PERCENT = 70;

function poolFor(id: QuizTopicId): QuizQuestion[] {
  switch (id) {
    case 'protokollar':
      return fromQa(entriesOf('proto'));
    case 'firewall':
      return fromQa(entriesOf('fw'));
    case 'kripto':
      return fromQa(entriesOf('crypt'));
    case 'hujumlar':
      return fromAttacks(entriesOf('atk'));
    case 'asboblar':
      return fromQa(entriesOf('tl'));
    case 'standartlar':
      return fromQa(entriesOf('std'));
    case 'osi':
      return [...fromNet(network.quizQuestions), ...fromPorts(PORTS)];
  }
}

const isTopic = (v: string | null): v is QuizTopicId => QUIZ_TOPICS.some((t) => t.id === v);

interface QuizRunProps {
  makeQuestions: () => QuizQuestion[];
  onExit: () => void;
  exitLabel?: string;
  /** Test tugaganda (foiz bilan) bir marta chaqiriladi */
  onFinish?: (percent: number) => void;
  /** Natija ekranida qo‘shimcha izoh */
  resultNote?: (percent: number) => ReactNode;
}

export function QuizRun({ makeQuestions, onExit, exitLabel = 'Boshqa mavzu', onFinish, resultNote }: QuizRunProps) {
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);
  const [points, setPoints] = useState(0);
  const answerStreak = useStreakStore((s) => s.answer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const questions = useMemo(makeQuestions, [round]);
  // Tugallanmagan testdan chiqishda tasdiq so‘raymiz (progress yo‘qolmasin)
  const inProgress = !done && (index > 0 || picked !== null);
  const blocker = useBlocker(inProgress);
  const q = questions[index];
  const total = questions.length;
  if (!q) return null;
  const answered = picked !== null;
  const percent = Math.round((score / total) * 100);

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    const out = answerStreak(i === q.answer);
    if (i === q.answer) setScore((s) => s + 1);
    setPoints((p) => p + out.points);
  };
  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1);
      setPicked(null);
    } else {
      setDone(true);
      onFinish?.(Math.round((score / total) * 100));
    }
  };
  const restart = () => {
    setRound((r) => r + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setPoints(0);
    setDone(false);
  };

  const leaveDialog = (
    <ConfirmDialog
      open={blocker.state === 'blocked'}
      onOpenChange={(o) => { if (!o && blocker.state === 'blocked') blocker.reset(); }}
      title="Testni tark etasizmi?"
      description="Test tugallanmagan. Chiqsangiz, joriy natija saqlanmaydi."
      confirmLabel="Chiqish"
      danger
      onConfirm={() => { if (blocker.state === 'blocked') blocker.proceed(); }}
    />
  );

  if (done) {
    return (
      <section className="card mx-auto max-w-xl space-y-3 p-6 text-center" aria-live="polite">
        <h2 className="text-xl font-bold">{percent >= PASS_PERCENT ? 'Ajoyib natija' : 'Yana urinib ko‘ring'}</h2>
        <p className="text-4xl font-bold text-accent">{score}/{total}</p>
        <p className="text-muted">{percent}% · ochko: {points}</p>
        {resultNote?.(percent)}
        <div className="flex flex-wrap justify-center gap-2">
          <Button onClick={restart}>
            <RotateCcw aria-hidden="true" className="h-4 w-4" /> Yangi savollar
          </Button>
          <Button variant="secondary" onClick={onExit}>{exitLabel}</Button>
        </div>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      {leaveDialog}
      <p className="text-sm text-muted">Savol {index + 1} / {total} · to‘g‘ri: {score} · ochko: {points}</p>
      <div role="progressbar" aria-label="Test progressi" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + (answered ? 1 : 0)} className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${((index + (answered ? 1 : 0)) / total) * 100}%` }} />
      </div>
      <fieldset className="mt-4 space-y-2">
        <legend className="mb-2 whitespace-pre-line text-lg font-semibold">{q.q}</legend>
        {q.options.map((text, i) => (
          <button
            key={`${round}-${index}-${i}`}
            type="button"
            disabled={answered}
            aria-pressed={picked === i}
            onClick={() => choose(i)}
            className={cn(
              'flex min-h-12 w-full items-center gap-3 rounded-lg border p-3 text-left text-sm sm:text-base',
              !answered && 'border-line bg-surface hover:border-accent hover:bg-accent-soft',
              answered && i === q.answer && 'border-good bg-good-soft',
              answered && picked === i && i !== q.answer && 'border-bad bg-bad-soft',
              answered && picked !== i && i !== q.answer && 'border-line bg-surface opacity-70',
            )}
          >
            <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">{String.fromCharCode(65 + i)}</span>
            <span className="flex-1">{text}</span>
            {answered && i === q.answer ? <span className="text-xs font-semibold text-good">To‘g‘ri</span> : null}
            {answered && picked === i && i !== q.answer ? <span className="text-xs font-semibold text-bad">Noto‘g‘ri</span> : null}
          </button>
        ))}
      </fieldset>
      {answered ? (
        <div className="mt-3 space-y-2" aria-live="polite">
          {q.explanation ? <p className="text-sm text-muted">{q.explanation}</p> : null}
          {q.entryId ? <Link to={`/mavzu/${q.entryId}`} className="text-sm text-accent underline">Mavzuni o‘qish</Link> : null}
          <div>
            <Button onClick={next}>{index + 1 < total ? 'Keyingi' : 'Natijani ko‘rish'}</Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Run({ topic, onExit }: { topic: QuizTopicId; onExit: () => void }) {
  return <QuizRun makeQuestions={() => pickQuestions(poolFor(topic))} onExit={onExit} />;
}

export default function QuizPage() {
  useDocumentTitle('Testlar');
  const [params, setParams] = useSearchParams();
  const raw = params.get('mavzu');
  const topic = isTopic(raw) ? raw : null;

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Testlar</h1>
      <p className="mt-1 text-muted">Mavzuni tanlang: har safar 10 ta tasodifiy savol beriladi.</p>
      {topic ? (
        <div className="mt-4">
          <Run key={topic} topic={topic} onExit={() => setParams({}, { replace: true })} />
        </div>
      ) : (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2" aria-label="Test mavzulari">
          {QUIZ_TOPICS.map((t) => (
            <li key={t.id}>
              <button type="button" onClick={() => setParams({ mavzu: t.id })} className="card card-accent block min-h-20 w-full p-4 text-left hover:border-accent">
                <span className="block font-semibold">{t.label}</span>
                <span className="block text-sm text-muted">{t.blurb}</span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

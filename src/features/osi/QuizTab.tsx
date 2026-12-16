import { RotateCcw } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { OSI_PASS_PERCENT, OSI_QUIZ_ID } from '@/data/practice';
import { network } from '@/data/network';
import { shuffle } from '@/lib/shuffle';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { useStreakStore } from '@/store/streak';
import { toast } from '@/store/toast';

interface Option {
  text: string;
  correct: boolean;
}

export function QuizTab() {
  const answerStreak = useStreakStore((s) => s.answer);
  const user = useAuthStore((s) => s.user);
  const finishLab = useAuthStore((s) => s.finishLab);
  const [round, setRound] = useState(0);
  const [index, setIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState(false);

  // Savollar va variantlar har bir urinishda aralashadi
  const questions = useMemo(
    () => shuffle(network.quizQuestions).map((q) => ({ ...q, options: shuffle<Option>(q.options.map((text, i) => ({ text, correct: i === q.answer }))) })),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [round],
  );
  const total = questions.length;
  const q = questions[index];
  if (!q) return null;

  const percent = Math.round((score / total) * 100);
  const passed = percent >= OSI_PASS_PERCENT;

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    const ok = q.options[i]?.correct === true;
    answerStreak(ok);
    if (ok) setScore((s) => s + 1);
  };
  const next = () => {
    if (index + 1 < total) {
      setIndex(index + 1);
      setPicked(null);
      return;
    }
    setDone(true);
    const finalScore = score; // oxirgi savol allaqachon hisoblangan
    if (Math.round((finalScore / total) * 100) >= OSI_PASS_PERCENT) {
      if (user) {
        const gained = finishLab(OSI_QUIZ_ID);
        toast.success(gained > 0 ? `Test topshirildi! +${gained} XP` : 'Test topshirildi (XP avval berilgan).');
      } else toast.success('Test topshirildi! XP saqlash uchun profilga kiring.');
    } else toast.error(`Natija ${percent}%. O‘tish uchun kamida ${OSI_PASS_PERCENT}% kerak.`);
  };
  const restart = () => {
    setRound((r) => r + 1);
    setIndex(0);
    setPicked(null);
    setScore(0);
    setDone(false);
  };

  if (done) {
    return (
      <section className="card mx-auto max-w-xl space-y-3 p-6 text-center" aria-live="polite">
        <h2 className="text-xl font-bold">{passed ? 'Test topshirildi' : 'Yana urinib ko‘ring'}</h2>
        <p className="text-4xl font-bold text-accent">{score}/{total}</p>
        <p className="text-muted">{percent}% · o‘tish chegarasi {OSI_PASS_PERCENT}%</p>
        <Button onClick={restart}>
          <RotateCcw aria-hidden="true" className="h-4 w-4" /> Qayta topshirish
        </Button>
      </section>
    );
  }

  return (
    <div className="mx-auto max-w-2xl">
      <p className="text-sm text-muted">Savol {index + 1} / {total} · to‘g‘ri: {score}</p>
      <div role="progressbar" aria-label="Test progressi" aria-valuemin={0} aria-valuemax={total} aria-valuenow={index + (picked !== null ? 1 : 0)} className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent transition-[width]" style={{ width: `${((index + (picked !== null ? 1 : 0)) / total) * 100}%` }} />
      </div>
      <fieldset className="mt-4 space-y-2">
        <legend className="mb-2 text-lg font-semibold">{q.q}</legend>
        {q.options.map((o, i) => {
          const isPicked = picked === i;
          const answered = picked !== null;
          return (
            <button
              key={`${round}-${index}-${o.text}`}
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
              <span aria-hidden="true" className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-surface-2 text-xs font-bold">{String.fromCharCode(65 + i)}</span>
              <span className="flex-1">{o.text}</span>
              {answered && o.correct ? <span className="text-xs font-semibold text-good">To‘g‘ri</span> : null}
              {answered && isPicked && !o.correct ? <span className="text-xs font-semibold text-bad">Noto‘g‘ri</span> : null}
            </button>
          );
        })}
      </fieldset>
      {picked !== null ? (
        <div aria-live="polite" className="card mt-4 space-y-3 p-4">
          <p className="rounded-md bg-accent-soft p-3 text-sm">{q.explanation}</p>
          <Button onClick={next}>{index + 1 < total ? 'Keyingi savol' : 'Natijani ko‘rish'}</Button>
        </div>
      ) : null}
    </div>
  );
}

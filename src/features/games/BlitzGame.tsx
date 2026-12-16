import { useEffect, useMemo, useState } from 'react';
import { GAME_BLITZ_ID } from '@/data/games';
import { glossary } from '@/data/content';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { byDiff } from '@/lib/difficulty';
import { buildChoices, nextStreak, pickN, shortTerms } from '@/lib/games';
import { cn } from '@/lib/utils';
import { GameResult, GameShell } from './GameShell';
import { useDifficulty } from './useDifficulty';
import type { DifficultyState } from './useDifficulty';
import { useGameFinish } from './useGameFinish';

export default function BlitzGame() {
  const diff = useDifficulty();
  return <BlitzRound key={diff.level} diff={diff} />;
}

function BlitzRound({ diff }: { diff: DifficultyState }) {
  const QUESTIONS = byDiff(diff.level, 8, 10, 12);
  const SECONDS = byDiff(diff.level, 20, 15, 10);
  useDocumentTitle('Tezkor viktorina');
  const finish = useGameFinish(GAME_BLITZ_ID);
  const [round, setRound] = useState(0);
  const pool = useMemo(() => shortTerms(glossary), []);
  const qs = useMemo(
    () => pickN(pool, QUESTIONS).map((g) => ({ def: g.d, answer: g.a, options: buildChoices(g.a, pool.map((p) => p.a)) })),
    [pool, round], // eslint-disable-line react-hooks/exhaustive-deps
  );
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [timedOut, setTimedOut] = useState(false);
  const [left, setLeft] = useState(SECONDS);
  const [correct, setCorrect] = useState(0);
  const [streak, setStreak] = useState(0);
  const [bestStreak, setBestStreak] = useState(0);
  const [result, setResult] = useState<number | null>(null);

  const q = qs[i];
  const answered = picked !== null || timedOut;

  useEffect(() => {
    if (result !== null || answered) return;
    const id = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [result, answered, i]);

  useEffect(() => {
    if (left <= 0 && !answered && result === null) {
      setTimedOut(true);
      setStreak(0);
    }
  }, [left, answered, result]);

  const restart = () => {
    setRound((r) => r + 1);
    setI(0);
    setPicked(null);
    setTimedOut(false);
    setLeft(SECONDS);
    setCorrect(0);
    setStreak(0);
    setBestStreak(0);
    setResult(null);
  };
  const choose = (opt: string) => {
    if (!q || answered) return;
    const ok = opt === q.answer;
    setPicked(opt);
    if (ok) setCorrect((c) => c + 1);
    const ns = nextStreak(streak, ok);
    setStreak(ns);
    setBestStreak((b) => Math.max(b, ns));
  };
  const next = () => {
    if (i + 1 >= qs.length) setResult(finish(correct, qs.length));
    else {
      setI(i + 1);
      setPicked(null);
      setTimedOut(false);
      setLeft(SECONDS);
    }
  };

  return (
    <GameShell section="crypt" title="Tezkor viktorina" diff={diff} intro={`Ta’rifga mos atamani ${SECONDS} soniyada toping. Ketma-ket to‘g‘ri javoblar seriyasini oshiring.`}>
      {result !== null ? (
        <GameResult gameId={GAME_BLITZ_ID} percentage={result} detail={`${correct} / ${qs.length} to‘g‘ri · eng uzun seriya: ${bestStreak}`} onRestart={restart} />
      ) : q ? (
        <div>
          <div className="mb-2 flex items-center justify-between text-sm">
            <span className="text-muted">Savol {i + 1} / {qs.length}</span>
            <span className="font-semibold text-accent">Seriya: {streak}</span>
            <span className={cn('rounded-full px-3 py-1 font-mono font-bold', left <= 5 ? 'bg-bad-soft text-bad' : 'bg-accent-soft text-accent')} role="timer">{Math.max(0, left)} s</span>
          </div>
          <div className="h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden="true">
            <div className="h-full bg-accent transition-all duration-1000 ease-linear" style={{ width: `${(Math.max(0, left) / SECONDS) * 100}%` }} />
          </div>
          <p className="card card-accent mt-4 p-4 text-lg leading-relaxed">{q.def}</p>
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {q.options.map((o) => (
              <button
                key={o}
                type="button"
                disabled={answered}
                onClick={() => choose(o)}
                className={cn('min-h-12 rounded-lg border p-3 text-left font-semibold', !answered && 'border-line bg-surface hover:border-accent hover:bg-accent-soft', answered && o === q.answer && 'border-good bg-good-soft', answered && o === picked && o !== q.answer && 'border-bad bg-bad-soft', answered && o !== q.answer && o !== picked && 'border-line bg-surface')}
              >
                {o}
              </button>
            ))}
          </div>
          {answered ? (
            <div role="status" className="mt-4">
              <p className="font-semibold">{timedOut ? `Vaqt tugadi. To‘g‘ri javob: ${q.answer}` : picked === q.answer ? 'To‘g‘ri!' : `Noto‘g‘ri. To‘g‘ri javob: ${q.answer}`}</p>
              <button type="button" onClick={next} className="mt-3 inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">
                {i + 1 >= qs.length ? 'Natijani ko‘rish' : 'Keyingisi'}
              </button>
            </div>
          ) : null}
        </div>
      ) : (
        <p>Savollar topilmadi.</p>
      )}
    </GameShell>
  );
}

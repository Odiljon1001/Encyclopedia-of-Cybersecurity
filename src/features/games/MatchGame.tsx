import { useMemo, useState } from 'react';
import { GAME_MATCH_ID } from '@/data/games';
import { glossary } from '@/data/content';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { byDiff } from '@/lib/difficulty';
import { pickN, shortTerms } from '@/lib/games';
import { shuffle } from '@/lib/shuffle';
import { cn } from '@/lib/utils';
import { GameResult, GameShell } from './GameShell';
import { useDifficulty } from './useDifficulty';
import type { DifficultyState } from './useDifficulty';
import { useGameFinish } from './useGameFinish';

export default function MatchGame() {
  const diff = useDifficulty();
  return <MatchRound key={diff.level} diff={diff} />;
}

function MatchRound({ diff }: { diff: DifficultyState }) {
  const PAIRS = byDiff(diff.level, 4, 6, 8);
  useDocumentTitle('Juftlikni top');
  const finish = useGameFinish(GAME_MATCH_ID);
  const [round, setRound] = useState(0);
  const terms = useMemo(() => pickN(shortTerms(glossary), PAIRS), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const defs = useMemo(() => shuffle(terms), [terms]);
  const [term, setTerm] = useState<string | null>(null);
  const [done, setDone] = useState<string[]>([]);
  const [wrong, setWrong] = useState(0);
  const [result, setResult] = useState<number | null>(null);

  const restart = () => {
    setRound((r) => r + 1);
    setTerm(null);
    setDone([]);
    setWrong(0);
    setResult(null);
  };
  const pickDef = (a: string) => {
    if (!term || done.includes(a)) return;
    if (term === a) {
      const nd = [...done, a];
      setDone(nd);
      setTerm(null);
      if (nd.length === terms.length) {
        // Foiz: har xato juftlik uchun 1 ta jarima, kamida 0.
        const good = Math.max(0, terms.length - wrong);
        setResult(finish(good, terms.length, Math.max(0, 100 - wrong * 10)));
      }
    } else {
      setWrong((w) => w + 1);
      setTerm(null);
    }
  };

  return (
    <GameShell section="proto" title="Juftlikni top" diff={diff} intro="Avval atamani, keyin unga mos ta’rifni bosing. Xato bosish natijani pasaytiradi.">
      {result !== null ? (
        <GameResult gameId={GAME_MATCH_ID} percentage={result} detail={`Xatolar: ${wrong}`} onRestart={restart} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          <ul className="space-y-2" aria-label="Atamalar">
            {terms.map((t) => (
              <li key={t.a}>
                <button
                  type="button"
                  disabled={done.includes(t.a)}
                  aria-pressed={term === t.a}
                  onClick={() => setTerm(t.a)}
                  className={cn('min-h-11 w-full rounded-lg border p-3 text-left font-semibold', done.includes(t.a) ? 'border-good bg-good-soft text-good' : term === t.a ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-surface hover:border-accent')}
                >
                  {t.a}
                </button>
              </li>
            ))}
          </ul>
          <ul className="space-y-2" aria-label="Ta’riflar">
            {defs.map((t) => (
              <li key={t.a}>
                <button
                  type="button"
                  disabled={done.includes(t.a) || !term}
                  onClick={() => pickDef(t.a)}
                  className={cn('min-h-11 w-full rounded-lg border p-3 text-left text-sm', done.includes(t.a) ? 'border-good bg-good-soft' : 'border-line bg-surface hover:border-accent hover:bg-accent-soft')}
                >
                  {t.d}
                </button>
              </li>
            ))}
          </ul>
          <p className="text-sm text-muted sm:col-span-2" aria-live="polite">
            Topildi: {done.length} / {terms.length} · Xatolar: {wrong}
          </p>
        </div>
      )}
    </GameShell>
  );
}

import { useMemo, useState } from 'react';
import { GAME_VULN_ID, VULN_ITEMS } from '@/data/games';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { byDiff } from '@/lib/difficulty';
import { pickN } from '@/lib/games';
import { cn } from '@/lib/utils';
import { GameResult, GameShell } from './GameShell';
import { useDifficulty } from './useDifficulty';
import type { DifficultyState } from './useDifficulty';
import { useGameFinish } from './useGameFinish';

export default function VulnGame() {
  const diff = useDifficulty();
  return <VulnRound key={diff.level} diff={diff} />;
}

function VulnRound({ diff }: { diff: DifficultyState }) {
  useDocumentTitle('Zaiflikni top');
  const finish = useGameFinish(GAME_VULN_ID);
  const [round, setRound] = useState(0);
  const items = useMemo(() => {
    const pool = byDiff(diff.level, VULN_ITEMS.filter((v) => v.level <= 2), VULN_ITEMS, VULN_ITEMS);
    return pickN(pool, byDiff(diff.level, 5, 6, 8));
  }, [diff.level, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [correct, setCorrect] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const item = items[i];

  const restart = () => {
    setRound((r) => r + 1);
    setI(0);
    setPicked(null);
    setCorrect(0);
    setResult(null);
  };
  const choose = (n: number) => {
    if (!item || picked !== null) return;
    setPicked(n);
    if (n === item.bad) setCorrect((c) => c + 1);
  };
  const next = () => {
    if (i + 1 >= items.length) setResult(finish(correct, items.length));
    else {
      setI(i + 1);
      setPicked(null);
    }
  };

  return (
    <GameShell section="atk" title="Zaiflikni top" diff={diff} intro="Qisqa kod parchasida xavfli qatorni bosing. Keyin zaiflik turi va to‘g‘ri yechim ko‘rsatiladi. Qiyin darajada kodlar murakkabroq.">
      {result !== null ? (
        <GameResult gameId={GAME_VULN_ID} percentage={result} detail={`${correct} / ${items.length} to‘g‘ri`} onRestart={restart} />
      ) : item ? (
        <div>
          <p className="mb-2 text-sm text-muted" aria-live="polite">Kod {i + 1} / {items.length} · {item.lang}</p>
          <ol className="card card-accent divide-y divide-line overflow-hidden font-mono text-sm">
            {item.lines.map((l, n) => (
              <li key={n}>
                <button
                  type="button"
                  disabled={picked !== null}
                  onClick={() => choose(n)}
                  aria-label={`${n + 1}-qator: ${l}`}
                  className={cn(
                    'flex min-h-11 w-full items-start gap-3 px-3 py-2 text-left',
                    picked === null && 'hover:bg-accent-soft',
                    picked !== null && n === item.bad && 'bg-good-soft',
                    picked === n && n !== item.bad && 'bg-bad-soft',
                  )}
                >
                  <span aria-hidden="true" className="w-4 shrink-0 text-muted">{n + 1}</span>
                  <code className="whitespace-pre-wrap break-all">{l}</code>
                </button>
              </li>
            ))}
          </ol>
          {picked !== null ? (
            <div role="status" className={cn('mt-4 rounded-lg border p-4', picked === item.bad ? 'border-good bg-good-soft' : 'border-bad bg-bad-soft')}>
              <p className="font-semibold">{picked === item.bad ? 'To‘g‘ri!' : `Noto‘g‘ri. Zaif qator: ${item.bad + 1}.`} Zaiflik: {item.kind}.</p>
              <p className="mt-1 text-sm">{item.why}</p>
              <p className="mt-1 text-sm"><strong>Yechim: </strong>{item.fix}</p>
              <Button className="mt-3" onClick={next}>{i + 1 >= items.length ? 'Natijani ko‘rish' : 'Keyingisi'}</Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </GameShell>
  );
}

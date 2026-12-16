import { useEffect, useMemo, useState } from 'react';
import { FW_PACKETS, FW_RULES, GAME_FW_ID } from '@/data/games';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { byDiff } from '@/lib/difficulty';
import { pickN } from '@/lib/games';
import { cn } from '@/lib/utils';
import { GameResult, GameShell } from './GameShell';
import { useDifficulty } from './useDifficulty';
import type { DifficultyState } from './useDifficulty';
import { useGameFinish } from './useGameFinish';

export default function FirewallGame() {
  const diff = useDifficulty();
  return <FirewallRound key={diff.level} diff={diff} />;
}

function FirewallRound({ diff }: { diff: DifficultyState }) {
  useDocumentTitle('Firewall navbatchisi');
  const finish = useGameFinish(GAME_FW_ID);
  const seconds = byDiff(diff.level, 0, 0, 8);
  const [round, setRound] = useState(0);
  const packets = useMemo(() => {
    const pool = byDiff(diff.level, FW_PACKETS.filter((p) => p.level === 1), FW_PACKETS.filter((p) => p.level <= 2), FW_PACKETS);
    return pickN(pool, byDiff(diff.level, 6, 8, 10));
  }, [diff.level, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<boolean | 'timeout' | null>(null);
  const [left, setLeft] = useState(seconds);
  const [correct, setCorrect] = useState(0);
  const [result, setResult] = useState<number | null>(null);
  const pk = packets[i];

  useEffect(() => {
    if (!seconds || answer !== null || result !== null) return;
    const id = window.setInterval(() => setLeft((s) => s - 1), 1000);
    return () => window.clearInterval(id);
  }, [seconds, answer, result, i]);
  useEffect(() => {
    if (seconds && left <= 0 && answer === null && result === null) setAnswer('timeout');
  }, [seconds, left, answer, result]);

  const restart = () => {
    setRound((r) => r + 1);
    setI(0);
    setAnswer(null);
    setLeft(seconds);
    setCorrect(0);
    setResult(null);
  };
  const choose = (allow: boolean) => {
    if (!pk || answer !== null) return;
    setAnswer(allow);
    if (allow === pk.allow) setCorrect((c) => c + 1);
  };
  const next = () => {
    if (i + 1 >= packets.length) setResult(finish(correct, packets.length));
    else {
      setI(i + 1);
      setAnswer(null);
      setLeft(seconds);
    }
  };
  const ok = pk !== undefined && answer === pk.allow;

  return (
    <GameShell section="fw" title="Firewall navbatchisi" diff={diff} intro={`Qoidalarga qarab har paketga qaror qiling: o‘tkazish yoki bloklash.${seconds ? ` Har qaror uchun ${seconds} soniya.` : ''}`}>
      <div className="card mb-4 p-4">
        <h2 className="text-sm font-semibold">Firewall qoidalari</h2>
        <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
          {FW_RULES.map((r) => <li key={r}>{r}</li>)}
        </ol>
      </div>
      {result !== null ? (
        <GameResult gameId={GAME_FW_ID} percentage={result} detail={`${correct} / ${packets.length} to‘g‘ri qaror`} onRestart={restart} />
      ) : pk ? (
        <div>
          <div className="mb-2 flex items-center justify-between text-sm text-muted">
            <span aria-live="polite">Paket {i + 1} / {packets.length}</span>
            {seconds ? <span role="timer" className={cn('rounded-full px-3 py-1 font-mono font-bold', left <= 3 ? 'bg-bad-soft text-bad' : 'bg-accent-soft text-accent')}>{Math.max(0, left)} s</span> : null}
          </div>
          <p className="card card-accent p-4 font-mono text-base">{pk.text}</p>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button className="bg-good text-accent-fg" disabled={answer !== null} onClick={() => choose(true)}>O‘tkazish</Button>
            <Button variant="danger" disabled={answer !== null} onClick={() => choose(false)}>Bloklash</Button>
          </div>
          {answer !== null ? (
            <div role="status" className={cn('mt-4 rounded-lg border p-4', ok ? 'border-good bg-good-soft' : 'border-bad bg-bad-soft')}>
              <p className="font-semibold">{answer === 'timeout' ? 'Vaqt tugadi.' : ok ? 'To‘g‘ri!' : 'Noto‘g‘ri.'} To‘g‘ri qaror: {pk.allow ? 'o‘tkazish' : 'bloklash'}.</p>
              <p className="mt-1 text-sm">{pk.why}</p>
              <Button className="mt-3" onClick={next}>{i + 1 >= packets.length ? 'Natijani ko‘rish' : 'Keyingisi'}</Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </GameShell>
  );
}

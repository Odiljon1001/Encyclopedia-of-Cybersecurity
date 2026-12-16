import { useState } from 'react';
import { GAME_PASS_ID } from '@/data/games';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { passwordEntropy } from '@/lib/cryptoMath';
import { checkPasswordTarget, passwordTargets } from '@/lib/gameLogic';
import { cn } from '@/lib/utils';
import { GameResult, GameShell } from './GameShell';
import { useDifficulty } from './useDifficulty';
import type { DifficultyState } from './useDifficulty';
import { useGameFinish } from './useGameFinish';

export default function PasswordGame() {
  const diff = useDifficulty();
  return <PasswordRound key={diff.level} diff={diff} />;
}

function PasswordRound({ diff }: { diff: DifficultyState }) {
  useDocumentTitle('Parol quruvchi');
  const finish = useGameFinish(GAME_PASS_ID);
  const targets = passwordTargets(diff.level);
  const [stage, setStage] = useState(0);
  const [pw, setPw] = useState('');
  const [fails, setFails] = useState(0);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [result, setResult] = useState<number | null>(null);

  const target = targets[stage] ?? 0;
  const bits = passwordEntropy(pw).bits;
  const pct = Math.min(100, Math.round((bits / target) * 100));

  const restart = () => {
    setStage(0);
    setPw('');
    setFails(0);
    setMsg(null);
    setResult(null);
  };
  const submit = () => {
    const c = checkPasswordTarget(pw, bits, target);
    if (!c.ok) {
      setFails((f) => f + 1);
      setMsg({ ok: false, text: c.reason });
      return;
    }
    if (stage + 1 >= targets.length) {
      // Har xato urinish 10 ball ayiradi; o‘tish chegarasi 70%.
      const score = Math.max(0, 100 - (fails) * 10);
      setResult(finish(score, 100, score));
    } else {
      setStage(stage + 1);
      setPw('');
      setMsg({ ok: true, text: 'Qabul qilindi! Keyingi bosqich qiyinroq.' });
    }
  };

  return (
    <GameShell section="tl" title="Parol quruvchi" diff={diff} intro="Har bosqichda parol kuchi (entropiya) maqsadga yetishi kerak. Keng tarqalgan so‘zlar va takrorlar qabul qilinmaydi. O‘yin uchun yozing: haqiqiy parolingizni kiritmang.">
      {result !== null ? (
        <GameResult gameId={GAME_PASS_ID} percentage={result} detail={`Xato urinishlar: ${fails}`} onRestart={restart} />
      ) : (
        <div>
          <p className="text-sm text-muted" aria-live="polite">Bosqich {stage + 1} / {targets.length} · Maqsad: kamida <strong className="text-fg">{target} bit</strong></p>
          <div className="mt-3 space-y-1.5">
            <label htmlFor="pw-game" className="block text-sm font-medium">Parol</label>
            <input id="pw-game" type="text" autoComplete="off" spellCheck={false} maxLength={64} value={pw} onChange={(e) => { setPw(e.target.value); setMsg(null); }} className="min-h-11 w-full rounded-md border border-line bg-surface px-3 font-mono text-base sm:text-sm" />
          </div>
          <div className="mt-3" aria-hidden="true">
            <div className="h-3 overflow-hidden rounded-full bg-surface-2">
              <div className={cn('h-full transition-all', pct >= 100 ? 'bg-good' : pct >= 60 ? 'bg-warn' : 'bg-bad')} style={{ width: `${pct}%` }} />
            </div>
          </div>
          <p className="mt-2 text-sm" aria-live="polite">Entropiya: <strong>{Math.round(bits)} bit</strong> / {target} · uzunlik {pw.length}</p>
          <Button className="mt-3" onClick={submit} disabled={!pw}>Tasdiqlash</Button>
          {msg ? <p role="status" className={cn('mt-3 rounded-md p-3 text-sm', msg.ok ? 'bg-good-soft text-good' : 'bg-bad-soft text-bad')}>{msg.text}</p> : null}
          <p className="mt-4 text-xs text-muted">Maslahat: bir nechta tasodifiy so‘zdan iborat uzun ibora («tulpor-qalam-5-bulut») qisqa murakkab paroldan yaxshiroq.</p>
        </div>
      )}
    </GameShell>
  );
}

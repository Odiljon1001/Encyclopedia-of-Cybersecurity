import { useMemo, useState } from 'react';
import { PHISH_ITEMS, GAME_PHISH_ID } from '@/data/games';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { byDiff } from '@/lib/difficulty';
import { pickN } from '@/lib/games';
import { cn } from '@/lib/utils';
import { GameResult, GameShell } from './GameShell';
import { useDifficulty } from './useDifficulty';
import type { DifficultyState } from './useDifficulty';
import { useGameFinish } from './useGameFinish';

export default function PhishGame() {
  const diff = useDifficulty();
  return <PhishRound key={diff.level} diff={diff} />;
}

function PhishRound({ diff }: { diff: DifficultyState }) {
  const ROUND = byDiff(diff.level, 6, 8, 10);
  useDocumentTitle('Fishingni top');
  const finish = useGameFinish(GAME_PHISH_ID);
  const [round, setRound] = useState(0);
  const items = useMemo(() => pickN(PHISH_ITEMS, ROUND), [round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [answer, setAnswer] = useState<boolean | null>(null);
  const [correct, setCorrect] = useState(0);
  const [result, setResult] = useState<number | null>(null);

  const item = items[i];
  const restart = () => {
    setRound((r) => r + 1);
    setI(0);
    setAnswer(null);
    setCorrect(0);
    setResult(null);
  };
  const choose = (says: boolean) => {
    if (!item || answer !== null) return;
    setAnswer(says);
    if (says === item.phishing) setCorrect((c) => c + 1);
  };
  const next = () => {
    if (i + 1 >= items.length) {
      setResult(finish(correct, items.length));
    } else {
      setI(i + 1);
      setAnswer(null);
    }
  };

  return (
    <GameShell section="atk" title="Fishingni top" diff={diff} intro="Xabarni o‘qing va qaror qiling: bu fishingmi yoki xavfsizmi? Har javobdan keyin belgilar tushuntiriladi. Barcha xabarlar o‘quv uchun to‘qilgan.">
      {result !== null ? (
        <GameResult gameId={GAME_PHISH_ID} percentage={result} detail={`${correct} / ${items.length} to‘g‘ri`} onRestart={restart} />
      ) : item ? (
        <div>
          <p className="mb-2 text-sm text-muted" aria-live="polite">
            Savol {i + 1} / {items.length}
          </p>
          <article className="card card-accent p-4">
            <p className="text-sm text-muted">Kimdan: <span className="font-mono text-fg">{item.from}</span></p>
            <p className="mt-1 font-semibold">{item.subject}</p>
            <p className="mt-2 leading-relaxed">{item.body}</p>
          </article>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button variant="danger" disabled={answer !== null} onClick={() => choose(true)}>
              Fishing
            </Button>
            <Button className="bg-good text-accent-fg" disabled={answer !== null} onClick={() => choose(false)}>
              Xavfsiz
            </Button>
          </div>
          {answer !== null ? (
            <div role="status" className={cn('mt-4 rounded-lg border p-4', answer === item.phishing ? 'border-good bg-good-soft' : 'border-bad bg-bad-soft')}>
              <p className="font-semibold">{answer === item.phishing ? 'To‘g‘ri!' : 'Noto‘g‘ri.'} Bu xabar: {item.phishing ? 'fishing' : 'xavfsiz'}.</p>
              <p className="mt-1 text-sm">{item.why}</p>
              <Button className="mt-3" onClick={next}>
                {i + 1 >= items.length ? 'Natijani ko‘rish' : 'Keyingisi'}
              </Button>
            </div>
          ) : null}
        </div>
      ) : null}
    </GameShell>
  );
}

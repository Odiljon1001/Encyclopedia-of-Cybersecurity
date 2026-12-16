import { useMemo, useState } from 'react';
import { GAME_CRACK_ID } from '@/data/games';
import { Button } from '@/components/ui/Button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { caesar, vigenere } from '@/lib/cryptoMath';
import { byDiff } from '@/lib/difficulty';
import { crackRounds, makeCrackPuzzle, normalizeAnswer } from '@/lib/gameLogic';
import { cn } from '@/lib/utils';
import { GameResult, GameShell } from './GameShell';
import { useDifficulty } from './useDifficulty';
import type { DifficultyState } from './useDifficulty';
import { useGameFinish } from './useGameFinish';

/** Qiyinroq darajada matn 5 harfli bloklarga bo‘linadi: so‘z chegaralari yo‘qoladi. */
const blocks = (s: string): string => (normalizeAnswer(s).toUpperCase().match(/.{1,5}/g) ?? []).join(' ');

export default function CrackGame() {
  const diff = useDifficulty();
  return <CrackRound key={diff.level} diff={diff} />;
}

function CrackRound({ diff }: { diff: DifficultyState }) {
  useDocumentTitle('Shifrni buz');
  const finish = useGameFinish(GAME_CRACK_ID);
  const total = crackRounds(diff.level);
  const [round, setRound] = useState(0);
  const puzzles = useMemo(() => Array.from({ length: total }, () => makeCrackPuzzle(diff.level)), [total, round]); // eslint-disable-line react-hooks/exhaustive-deps
  const [i, setI] = useState(0);
  const [guess, setGuess] = useState(0);
  const [key, setKey] = useState('');
  const [wrongHere, setWrongHere] = useState(0);
  const [clean, setClean] = useState(0);
  const [solved, setSolved] = useState(false);
  const [result, setResult] = useState<number | null>(null);

  const p = puzzles[i];
  const preview = !p ? '' : p.kind === 'caesar' ? caesar(p.cipher, -guess) : key ? vigenere(p.cipher, key, true) : '';
  const shownCipher = p ? (diff.level === 'easy' ? p.cipher : blocks(p.cipher)) : '';
  const shownPreview = diff.level === 'easy' ? preview : blocks(preview);

  const restart = () => {
    setRound((r) => r + 1);
    setI(0);
    setGuess(0);
    setKey('');
    setWrongHere(0);
    setClean(0);
    setSolved(false);
    setResult(null);
  };
  const confirm = () => {
    if (!p || solved) return;
    if (preview && normalizeAnswer(preview) === normalizeAnswer(p.plain)) {
      setSolved(true);
      if (wrongHere === 0) setClean((c) => c + 1);
    } else setWrongHere((w) => w + 1);
  };
  const next = () => {
    if (i + 1 >= puzzles.length) setResult(finish(clean, puzzles.length));
    else {
      setI(i + 1);
      setGuess(0);
      setKey('');
      setWrongHere(0);
      setSolved(false);
    }
  };

  return (
    <GameShell
      section="crypt"
      title="Shifrni buz"
      diff={diff}
      intro={byDiff(diff.level, 'Sezar shifrini toping: siljishni o‘zgartirib, matn o‘qiladigan bo‘lguncha suring.', 'Sezar shifri, lekin matn bloklarga bo‘lingan: so‘z chegaralari ko‘rinmaydi.', 'Vijiner shifri: to‘g‘ri kalitni nomzodlardan toping. Xato urinish ball kamaytiradi.')}
    >
      {result !== null ? (
        <GameResult gameId={GAME_CRACK_ID} percentage={result} detail={`${clean} / ${puzzles.length} ta topishmoq xatosiz ochildi`} onRestart={restart} />
      ) : p ? (
        <div>
          <p className="mb-2 text-sm text-muted" aria-live="polite">Topishmoq {i + 1} / {puzzles.length} · Xato urinishlar: {wrongHere}</p>
          <p className="card card-accent p-4 font-mono text-lg tracking-wide" aria-label="Shifrmatn">{shownCipher}</p>
          {p.kind === 'caesar' ? (
            <div className="mt-4">
              <label htmlFor="crack-shift" className="block text-sm font-medium">Siljish: {guess}</label>
              <input id="crack-shift" type="range" min={0} max={25} value={guess} disabled={solved} onChange={(e) => setGuess(Number(e.target.value))} className="mt-2 w-full" />
            </div>
          ) : (
            <fieldset className="mt-4">
              <legend className="mb-2 text-sm font-medium">Kalit nomzodlari (bittasi to‘g‘ri)</legend>
              <div className="flex flex-wrap gap-2">
                {p.keyChoices.map((k) => (
                  <button key={k} type="button" disabled={solved} aria-pressed={key === k} onClick={() => setKey(k)} className={cn('min-h-11 rounded-md border px-4 font-mono', key === k ? 'border-accent bg-accent text-accent-fg' : 'border-line bg-surface hover:border-accent')}>
                    {k}
                  </button>
                ))}
              </div>
            </fieldset>
          )}
          <p className="mt-4 rounded-md border border-line bg-surface-2 p-3 font-mono" aria-label="Sinov natijasi" aria-live="polite">{shownPreview || '—'}</p>
          {solved ? (
            <div role="status" className="mt-4 rounded-lg border border-good bg-good-soft p-4">
              <p className="font-semibold">Ochildi!</p>
              <p className="mt-1 text-sm">{p.kind === 'caesar' ? `Siljish ${p.shift}.` : `Kalit ${p.key}.`} Matn: «{p.plain}». {p.kind === 'caesar' ? 'Sezar shifrida faqat 25 ta variant bor: kompyuter soniyada sinab chiqadi.' : 'Qisqa kalit Vijiner shifrini zaif qiladi.'}</p>
              <Button className="mt-3" onClick={next}>{i + 1 >= puzzles.length ? 'Natijani ko‘rish' : 'Keyingisi'}</Button>
            </div>
          ) : (
            <div className="mt-4">
              <Button onClick={confirm}>Matn o‘qildi: tekshirish</Button>
              {wrongHere > 0 ? <p role="alert" className="mt-2 text-sm text-bad">Hali o‘qiladigan matn emas. Davom eting.</p> : null}
            </div>
          )}
        </div>
      ) : null}
    </GameShell>
  );
}

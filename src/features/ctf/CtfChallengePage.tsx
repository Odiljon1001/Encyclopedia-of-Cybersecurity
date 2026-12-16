import { Check, Lightbulb } from 'lucide-react';
import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { CATEGORY_LABEL, DIFFICULTY_LABEL, ctfById, ctfProgressId } from '@/data/ctf';
import { XP_LAB } from '@/data/levels';
import { dir, file } from '@/lib/vfs';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { checkChallengeFlag, loadHints, saveHintCount } from '@/lib/ctf';
import { browserKV } from '@/lib/storage';
import { useAuthStore } from '@/store/auth';
import { useStreakStore } from '@/store/streak';
import { toast } from '@/store/toast';
import { LogTerminal } from '@/features/incidents/LogTerminal';

export default function CtfChallengePage() {
  const { id } = useParams();
  const challenge = ctfById(id);
  const user = useAuthStore((s) => s.user);
  const finishLab = useAuthStore((s) => s.finishLab);
  const answerStreak = useStreakStore((s) => s.answer);
  const [flag, setFlag] = useState('');
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState(false);
  const [hintsShown, setHintsShown] = useState<number>(() => (id ? loadHints(browserKV)[id] ?? 0 : 0));
  const [justSolved, setJustSolved] = useState(false);
  useDocumentTitle(challenge?.title);

  if (!challenge) return <Navigate to="/ctf" replace />;

  const progressId = ctfProgressId(challenge.id);
  const solved = justSolved || (user?.labs.includes(progressId) ?? false);
  const fileNames = Object.keys(challenge.files);
  const env = {
    hostname: 'ctf',
    user: 'player',
    cwd: '/ctf',
    tips: ['ls', ...fileNames.slice(0, 1).map((n) => `cat ${n}`)],
    tasks: [],
    root: dir({ ctf: dir(Object.fromEntries(fileNames.map((n) => [n, file(challenge.files[n] ?? '')]))) }),
  };

  const showHint = () => {
    const n = Math.min(hintsShown + 1, challenge.hints.length);
    setHintsShown(n);
    saveHintCount(browserKV, challenge.id, n);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy || !flag.trim()) return;
    setBusy(true);
    setWrong(false);
    try {
      const ok = await checkChallengeFlag(challenge, flag);
      answerStreak(ok);
      if (ok) {
        setJustSolved(true);
        if (user) {
          const gained = finishLab(progressId);
          toast.success(gained > 0 ? `To‘g‘ri bayroq! +${gained} XP` : 'To‘g‘ri bayroq! Bu vazifa avval yechilgan.');
        } else toast.success('To‘g‘ri bayroq! XP saqlash uchun profilga kiring.');
      } else setWrong(true);
    } catch {
      toast.error('Tekshirib bo‘lmadi: brauzer Web Crypto ni qo‘llamaydi (HTTPS yoki zamonaviy brauzer kerak).');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div data-section="crypt" className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'CTF arena', to: '/ctf' }, { label: challenge.title }]} />
      <h1 className="text-2xl font-bold">{challenge.title}</h1>
      <p className="text-sm text-muted">{CATEGORY_LABEL[challenge.category]} · {DIFFICULTY_LABEL[challenge.difficulty]}</p>
      <p className="mt-3 leading-relaxed">{challenge.prompt}</p>

      {challenge.inline ? (
        <pre aria-label="Artefakt" className="mt-4 overflow-x-auto whitespace-pre-wrap break-all rounded-lg border border-line bg-surface-2 p-3 font-mono text-sm">{challenge.inline}</pre>
      ) : null}
      {fileNames.length > 0 ? (
        <div className="mt-4">
          <h2 className="mb-2 font-semibold">Fayllar: {fileNames.join(', ')}</h2>
          <LogTerminal env={env} />
        </div>
      ) : null}

      <section className="mt-5">
        <h2 className="font-semibold">Maslahatlar</h2>
        <p className="text-sm text-muted">Avval o‘zingiz urinib ko‘ring. Ochilgan maslahatlar soni brauzeringizda eslab qolinadi.</p>
        <ol className="mt-2 space-y-2">
          {challenge.hints.slice(0, hintsShown).map((h, i) => (
            <li key={h} className="rounded-md bg-accent-soft p-3 text-sm"><strong>{i + 1}.</strong> {h}</li>
          ))}
        </ol>
        {hintsShown < challenge.hints.length ? (
          <Button variant="secondary" className="mt-2" onClick={showHint}>
            <Lightbulb aria-hidden="true" className="h-4 w-4" /> Maslahat ({hintsShown}/{challenge.hints.length})
          </Button>
        ) : null}
      </section>

      <form onSubmit={(e) => void submit(e)} className="card mt-6 p-4" aria-label="Bayroqni topshirish">
        <label htmlFor="ctf-flag" className="font-semibold">Bayroq</label>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            id="ctf-flag"
            value={flag}
            onChange={(e) => { setFlag(e.target.value); setWrong(false); }}
            placeholder="FLAG{...}"
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={120}
            className="min-h-11 min-w-0 flex-1 rounded-md border border-line bg-surface px-3 font-mono text-sm"
          />
          <Button type="submit" loading={busy}>Tekshirish</Button>
        </div>
        {wrong ? <p role="alert" className="mt-2 text-sm text-bad">Noto‘g‘ri bayroq. Katta-kichik harf va qavslarga e’tibor bering.</p> : null}
        {solved ? (
          <p className="mt-2 flex items-center gap-1 text-sm text-good">
            <Check aria-hidden="true" className="h-4 w-4" /> Yechilgan{user ? ` (birinchi marta +${XP_LAB} XP)` : ''}. <Link to="/ctf" className="underline">Boshqa vazifa</Link>
          </p>
        ) : null}
      </form>
    </div>
  );
}

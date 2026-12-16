import { Check } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CATEGORY_LABEL, CTF_CHALLENGES, DIFFICULTY_LABEL, ctfProgressId } from '@/data/ctf';
import type { CtfCategory } from '@/data/ctf';
import { XP_LAB } from '@/data/levels';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

const CATEGORIES = Object.keys(CATEGORY_LABEL) as CtfCategory[];

export default function CtfArenaPage() {
  useDocumentTitle('CTF arena');
  const labsDone = useAuthStore((s) => s.user?.labs);
  const [cat, setCat] = useState<CtfCategory | null>(null);
  const list = CTF_CHALLENGES.filter((c) => !cat || c.category === cat);
  const solved = CTF_CHALLENGES.filter((c) => labsDone?.includes(ctfProgressId(c.id))).length;

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'CTF arena' }]} />
      <h1 className="text-2xl font-bold">CTF arena</h1>
      <p className="mt-1 text-muted">
        Har vazifada yashirin bayroq <code className="font-mono text-sm">FLAG{'{...}'}</code> bor. Artefaktni tahlil qiling, bayroqni toping va kiriting. Birinchi to‘g‘ri javob uchun +{XP_LAB} XP. Bayroqlar saytda ochiq saqlanmaydi: faqat xesh tekshiriladi.
      </p>
      <p className="mt-2 text-sm text-muted">Yechilgan: {solved}/{CTF_CHALLENGES.length}</p>

      <div className="my-4 flex flex-wrap gap-2" role="group" aria-label="Toifa bo‘yicha filtr">
        <button type="button" aria-pressed={cat === null} onClick={() => setCat(null)} className={cn('min-h-11 rounded-full border px-3 text-sm', cat === null ? 'border-accent bg-accent-soft font-medium text-accent' : 'border-line bg-surface text-muted hover:text-fg')}>
          Hammasi
        </button>
        {CATEGORIES.map((c) => (
          <button key={c} type="button" aria-pressed={cat === c} onClick={() => setCat(c)} className={cn('min-h-11 rounded-full border px-3 text-sm', cat === c ? 'border-accent bg-accent-soft font-medium text-accent' : 'border-line bg-surface text-muted hover:text-fg')}>
            {CATEGORY_LABEL[c]}
          </button>
        ))}
      </div>

      <ul className="grid gap-3 sm:grid-cols-2" aria-label="Vazifalar">
        {list.map((c) => {
          const done = labsDone?.includes(ctfProgressId(c.id)) ?? false;
          return (
            <li key={c.id}>
              <Link to={`/ctf/${c.id}`} className="card card-accent flex h-full flex-col p-4 hover:shadow-pop">
                <span className="flex items-center justify-between gap-2 text-xs text-muted">
                  <span>{CATEGORY_LABEL[c.category]} · {DIFFICULTY_LABEL[c.difficulty]}</span>
                  {done ? (
                    <span className="flex items-center gap-1 text-good">
                      <Check aria-hidden="true" className="h-4 w-4" /> Yechilgan
                    </span>
                  ) : null}
                </span>
                <span className="mt-1 font-semibold">{c.title}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

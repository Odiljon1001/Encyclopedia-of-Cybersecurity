import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { entries } from '@/data/content';
import { START_PATH } from '@/data/startPath';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/store/auth';

const byId = new Map(entries.map((e) => [e.id, e]));

export default function StartPage() {
  useDocumentTitle('Boshlang‘ich yo‘l');
  const read = useAuthStore((s) => s.user?.read);
  const tones = ['fund', 'atk', 'fw', 'crypt', 'proto', 'tl'];
  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Boshlang‘ich yo‘l' }]} />
      <h1 className="text-2xl font-bold">Boshlang‘ich yo‘l</h1>
      <p className="mt-1 text-muted">Hammasini birdan o‘qish shart emas. Shu tartibda 6 qadamni bosib o‘ting: har mavzuda avval «Oddiy tilda» izohini o‘qing, keyin batafsilini.</p>
      <ol className="mt-5 space-y-4">
        {START_PATH.map((step, n) => {
          const list = step.entries.map((id) => byId.get(id)).filter((e): e is NonNullable<typeof e> => e !== undefined);
          return (
            <li key={step.title} data-section={tones[n % tones.length]} className="card card-accent p-4">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-accent font-bold text-accent-fg">{n + 1}</span>
                <div>
                  <h2 className="font-semibold">{step.title}</h2>
                  <p className="text-sm text-muted">{step.hint}</p>
                </div>
              </div>
              <ul className="mt-3 space-y-2">
                {list.map((e) => (
                  <li key={e.id}>
                    <Link to={`/mavzu/${e.id}`} className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 hover:border-accent hover:bg-accent-soft">
                      <span>{e.n}</span>
                      {read?.includes(e.id) ? (
                        <span className="text-good">
                          <Check aria-hidden="true" className="h-4 w-4" />
                          <span className="sr-only">O‘qilgan</span>
                        </span>
                      ) : null}
                    </Link>
                  </li>
                ))}
              </ul>
              {step.game ? (
                <Link to={step.game.to} className="mt-3 inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg hover:opacity-90">
                  {step.game.label}
                </Link>
              ) : null}
            </li>
          );
        })}
      </ol>
    </div>
  );
}

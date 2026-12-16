import { Search, X } from 'lucide-react';
import { useMemo } from 'react';
import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { EntryCard } from './EntryCard';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { EmptyState } from '@/components/common/EmptyState';
import { Button } from '@/components/ui/Button';
import { categoriesOf, entriesOf } from '@/data/content';
import { sectionBySlug } from '@/data/sections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { searchEntries } from '@/lib/search';
import type { SortMode } from '@/lib/search';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';

const SORTS: { value: SortMode; label: string }[] = [
  { value: 'alpha', label: 'Alifbo bo‘yicha' },
  { value: 'year-asc', label: 'Eskidan yangiga' },
  { value: 'year-desc', label: 'Yangidan eskiga' },
];

function isSort(v: string | null): v is SortMode {
  return v === 'alpha' || v === 'year-asc' || v === 'year-desc';
}

export default function SectionPage() {
  const { slug } = useParams();
  const section = sectionBySlug(slug);
  const [params, setParams] = useSearchParams();
  const read = useAuthStore((s) => s.user?.read);
  useDocumentTitle(section?.title);

  const query = params.get('q') ?? '';
  const group = params.get('g') ?? '';
  const sortParam = params.get('s');
  const sort: SortMode = isSort(sortParam) ? sortParam : 'alpha';

  const all = useMemo(() => (section ? entriesOf(section.id) : []), [section]);
  const categories = section ? categoriesOf(section.id) : [];
  const results = useMemo(() => searchEntries(all, { query, group, sort }), [all, query, group, sort]);

  if (!section) return <Navigate to="/404" replace />;

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };
  const reset = () => setParams(new URLSearchParams(), { replace: true });
  const filtered = query !== '' || group !== '';

  return (
    <div data-section={section.tone}>
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: section.title }]} />
      <header className="mb-5">
        <h1 className="text-2xl font-bold">{section.title}</h1>
        <p className="mt-1 max-w-2xl text-muted">{section.blurb}</p>
      </header>

      <div className="mb-4 space-y-3">
        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <label htmlFor="q" className="sr-only">
              Qidirish
            </label>
            <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              id="q"
              type="search"
              inputMode="search"
              autoComplete="off"
              value={query}
              maxLength={60}
              onChange={(e) => update('q', e.target.value.replace(/^\s+/, ''))}
              placeholder={`${section.title} bo‘yicha qidirish (nom yoki harf)…`}
              className="min-h-11 w-full rounded-md border border-line bg-surface pl-9 pr-10 text-base placeholder:text-muted sm:text-sm"
            />
            {query ? (
              <button
                type="button"
                aria-label="Qidiruvni tozalash"
                onClick={() => update('q', '')}
                className="absolute right-0 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center text-muted hover:text-fg"
              >
                <X aria-hidden="true" className="h-4 w-4" />
              </button>
            ) : null}
          </div>
          <div>
            <label htmlFor="sort" className="sr-only">
              Saralash
            </label>
            <select
              id="sort"
              value={sort}
              onChange={(e) => update('s', e.target.value === 'alpha' ? '' : e.target.value)}
              className="min-h-11 w-full rounded-md border border-line bg-surface px-3 text-base sm:w-auto sm:text-sm"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div role="group" aria-label="Turkum bo‘yicha filtr" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
          {['', ...categories].map((c) => (
            <button
              key={c || 'all'}
              type="button"
              aria-pressed={group === c}
              onClick={() => update('g', c)}
              className={cn(
                'min-h-11 shrink-0 rounded-full border px-4 text-sm',
                group === c ? 'border-accent bg-accent-soft font-medium text-accent' : 'border-line bg-surface text-muted hover:text-fg',
              )}
            >
              {c || 'Hammasi'}
            </button>
          ))}
        </div>
        <p role="status" aria-live="polite" className="text-sm text-muted">
          {results.length} ta {section.noun}
          {filtered ? ` (jami ${all.length} ta ichidan)` : ''}
        </p>
      </div>

      {results.length === 0 ? (
        <EmptyState
          title="Hech narsa topilmadi"
          description="Boshqa so‘z yoki harf bilan urinib ko‘ring yoki filtrlarni tozalang."
          action={<Button variant="secondary" onClick={reset}>Filtrlarni tozalash</Button>}
        />
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {results.map((e) => (
            <li key={e.id}>
              <EntryCard entry={e} read={read?.includes(e.id) ?? false} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

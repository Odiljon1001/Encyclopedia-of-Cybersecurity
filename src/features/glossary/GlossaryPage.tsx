import { Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { glossary } from '@/data/content';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { filterGlossary } from '@/lib/glossary';

export default function GlossaryPage() {
  useDocumentTitle('Lug‘at');
  const [params] = useSearchParams();
  const [query, setQuery] = useState(() => (params.get('q') ?? '').slice(0, 60));
  const items = useMemo(() => filterGlossary(glossary, query), [query]);

  return (
    <div className="mx-auto max-w-3xl">
      <h1 className="text-2xl font-bold">Lug‘at</h1>
      <p className="mt-1 text-muted">Kiberxavfsizlik atamalari qisqa izoh bilan.</p>
      <div className="relative my-4">
        <label htmlFor="gq" className="sr-only">
          Atamani qidirish
        </label>
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          id="gq"
          type="search"
          autoComplete="off"
          maxLength={60}
          value={query}
          onChange={(e) => setQuery(e.target.value.replace(/^\s+/, ''))}
          placeholder="Atama yoki harf…"
          className="min-h-11 w-full rounded-md border border-line bg-surface pl-9 pr-3 text-base placeholder:text-muted sm:text-sm"
        />
      </div>
      <p role="status" aria-live="polite" className="mb-3 text-sm text-muted">
        {items.length} ta atama
      </p>
      {items.length === 0 ? (
        <EmptyState title="Atama topilmadi" description="Boshqa so‘z yoki harf bilan urinib ko‘ring." />
      ) : (
        <dl className="card divide-y divide-line">
          {items.map((g) => (
            <div key={g.a} className="p-4">
              <dt className="font-semibold">{g.a}</dt>
              <dd className="mt-1 text-sm text-muted">{g.d}</dd>
            </div>
          ))}
        </dl>
      )}
    </div>
  );
}

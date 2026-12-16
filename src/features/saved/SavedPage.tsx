import { Bookmark, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EntryCard } from '@/features/entries/EntryCard';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { EmptyState } from '@/components/common/EmptyState';
import { entryById } from '@/data/content';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/store/auth';
import { useBookmarks } from '@/store/bookmarks';

export default function SavedPage() {
  useDocumentTitle('Saqlangan mavzular');
  const ids = useBookmarks((s) => s.ids);
  const toggle = useBookmarks((s) => s.toggle);
  const read = useAuthStore((s) => s.user?.read);
  const items = ids.flatMap((id) => {
    const e = entryById.get(id);
    return e ? [e] : [];
  });

  return (
    <div>
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Saqlangan' }]} />
      <h1 className="text-2xl font-bold">Saqlangan mavzular</h1>
      <p className="mt-1 text-muted">Mavzu sahifasidagi «Saqlash» tugmasi bilan belgilangan. Faqat shu brauzerda saqlanadi.</p>
      <div className="mt-5">
        {items.length === 0 ? (
          <EmptyState
            title="Hali hech narsa saqlanmagan"
            description="Mavzuni ochib, «Saqlash» tugmasini bosing: u shu yerda paydo bo‘ladi."
            action={<Link to="/" className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">Bo‘limlarga o‘tish</Link>}
          />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {items.map((e) => (
              <li key={e.id} className="relative">
                <EntryCard entry={e} read={read?.includes(e.id) ?? false} />
                <button
                  type="button"
                  onClick={() => toggle(e.id)}
                  aria-label={`${e.n} ni saqlanganlardan olib tashlash`}
                  className="absolute bottom-2 right-2 flex h-11 w-11 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-bad"
                >
                  <X aria-hidden="true" className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="mt-6 flex items-center gap-2 text-xs text-muted">
        <Bookmark aria-hidden="true" className="h-3.5 w-3.5" /> Saqlanganlar profil eksportiga ham kiradi.
      </p>
    </div>
  );
}

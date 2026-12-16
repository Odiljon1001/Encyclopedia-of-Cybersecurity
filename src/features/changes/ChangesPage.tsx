import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Badge } from '@/components/ui/Badge';
import { ACTION_LABEL, ACTION_TONE, changelog } from '@/data/changelog';
import type { ChangeAction } from '@/data/changelog';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { groupByDay, timeLabel, unreadCount } from '@/lib/changelog';
import { cn } from '@/lib/utils';
import { useChangelogSeen } from '@/store/changelogSeen';

const FILTERS: readonly ('all' | ChangeAction)[] = ['all', 'added', 'updated', 'fixed', 'removed'];

export default function ChangesPage() {
  useDocumentTitle('Yangiliklar');
  const markAllSeen = useChangelogSeen((s) => s.markAllSeen);
  // Sahifa ochilganda qaysilar yangi ekanini eslab qolamiz, so‘ng hammasini o‘qilgan deb belgilaymiz.
  const [seenAtOnOpen] = useState(() => useChangelogSeen.getState().seenAt);
  const [filter, setFilter] = useState<'all' | ChangeAction>('all');
  useEffect(() => {
    markAllSeen();
  }, [markAllSeen]);

  const shown = useMemo(() => (filter === 'all' ? changelog : changelog.filter((c) => c.action === filter)), [filter]);
  const groups = useMemo(() => groupByDay(shown), [shown]);
  const newCount = unreadCount(changelog, seenAtOnOpen);
  const isNew = (at: string) => unreadCount([{ at }], seenAtOnOpen) === 1;

  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Yangiliklar' }]} />
      <h1 className="text-2xl font-bold">Yangiliklar va o‘zgarishlar</h1>
      <p className="mt-1 text-muted">
        Saytga nima qo‘shilgani, qachon va qanday o‘zgargani. Vaqt sizning qurilmangiz vaqt mintaqasida ko‘rsatiladi.
        {newCount > 0 ? <strong className="text-fg"> Yangi: {newCount} ta.</strong> : ' Yangi o‘zgarishlar yo‘q.'}
      </p>
      <div role="radiogroup" aria-label="Filtr" className="mt-4 flex flex-wrap gap-2">
        {FILTERS.map((f) => (
          <button key={f} type="button" role="radio" aria-checked={filter === f} onClick={() => setFilter(f)} className={cn('min-h-11 rounded-full border px-4 text-sm', filter === f ? 'border-accent bg-accent font-medium text-accent-fg' : 'border-line bg-surface hover:border-accent')}>
            {f === 'all' ? 'Hammasi' : ACTION_LABEL[f]}
          </button>
        ))}
      </div>
      {groups.length === 0 ? <p className="mt-6 text-muted">Bu turdagi yozuv yo‘q.</p> : null}
      <div className="mt-5 space-y-6">
        {groups.map((g) => (
          <section key={g.day} aria-label={g.day}>
            <h2 className="mb-2 text-sm font-semibold text-muted">{g.day}</h2>
            <ul className="space-y-3">
              {g.items.map((c) => (
                <li key={c.id} className={cn('card p-4', isNew(c.at) && 'border-accent')}>
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge tone={ACTION_TONE[c.action]}>{ACTION_LABEL[c.action]}</Badge>
                    {isNew(c.at) ? <Badge tone="bad">Yangi</Badge> : null}
                    <time dateTime={c.at} className="ml-auto font-mono text-xs text-muted">{timeLabel(c.at)}</time>
                  </div>
                  <h3 className="mt-2 font-semibold">{c.title}</h3>
                  {c.text ? <p className="mt-1 text-sm text-muted">{c.text}</p> : null}
                  {c.to ? (
                    <Link to={c.to} className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-accent underline-offset-2 hover:underline">
                      Ochish
                    </Link>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

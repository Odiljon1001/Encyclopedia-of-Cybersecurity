import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Icon } from '@/components/common/icons';
import { SafeSvg } from '@/components/common/SafeSvg';
import { Badge } from '@/components/ui/Badge';
import { groupOf, metaOf } from '@/data/content';
import type { Entry } from '@/types';

export function EntryCard({ entry, read }: { entry: Entry; read: boolean }) {
  const meta = metaOf(entry);
  return (
    <Link
      to={`/mavzu/${entry.id}`}
      className="card card-accent group flex h-full flex-col gap-2 p-4 hover:shadow-pop"
    >
      <div className="flex items-start gap-3">
        {entry.logo ? (
          <SafeSvg markup={entry.logo} className="h-10 w-10" />
        ) : (
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent text-accent-fg">
            <Icon name={meta.i} className="h-5 w-5" />
          </span>
        )}
        <div className="min-w-0 flex-1">
          <h3 className="font-semibold leading-snug group-hover:text-accent">{entry.n}</h3>
          <p className="text-xs text-muted">{entry.yr}</p>
        </div>
        {read ? (
          <span className="flex items-center text-good" title="O‘qilgan">
            <Check aria-hidden="true" className="h-5 w-5" />
            <span className="sr-only">O‘qilgan</span>
          </span>
        ) : null}
      </div>
      <p className="line-clamp-3 text-sm text-muted">{entry.ta}</p>
      <div className="mt-auto pt-1">
        <Badge>{groupOf(entry)}</Badge>
      </div>
    </Link>
  );
}

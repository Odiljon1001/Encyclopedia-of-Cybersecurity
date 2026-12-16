import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '@/components/ui/Badge';
import { Icon } from '@/components/common/icons';
import { labs } from '@/data/content';
import { XP_LAB } from '@/data/levels';
import { simFor } from '@/data/labSim';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/store/auth';

const TONE: Record<string, 'good' | 'warn' | 'bad' | 'neutral'> = { Oson: 'good', 'O‘rta': 'warn', Qiyin: 'bad' };

export default function LabsPage() {
  useDocumentTitle('Amaliyot');
  const done = useAuthStore((s) => s.user?.labs);
  const user = useAuthStore((s) => s.user);
  return (
    <div data-section="fw">
      <h1 className="text-2xl font-bold">Amaliyot</h1>
      <p className="mt-1 max-w-2xl text-muted">
        Haqiqiy vaziyatga o‘xshash mashqlar. To‘g‘ri javob uchun birinchi marta +{XP_LAB} XP beriladi.
        {user ? '' : ' XP saqlash uchun profil yarating.'}
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {labs.map((l) => {
          const isDone = done?.includes(l.id) ?? false;
          return (
            <li key={l.id}>
              <Link to={`/amaliyot/${l.id}`} className="card group flex h-full flex-col gap-2 p-4 hover:shadow-pop">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
                    <Icon name={simFor(l.sim).m.icon} className="h-5 w-5" />
                  </span>
                  <h2 className="flex-1 font-semibold group-hover:text-accent">{l.t}</h2>
                  {isDone ? (
                    <span className="text-good">
                      <Check aria-hidden="true" className="h-5 w-5" />
                      <span className="sr-only">Bajarilgan</span>
                    </span>
                  ) : null}
                </div>
                <p className="line-clamp-3 text-sm text-muted">{l.scene}</p>
                {l.lvl ? (
                  <div className="mt-auto pt-1">
                    <Badge tone={TONE[l.lvl] ?? 'neutral'}>{l.lvl}</Badge>
                  </div>
                ) : null}
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

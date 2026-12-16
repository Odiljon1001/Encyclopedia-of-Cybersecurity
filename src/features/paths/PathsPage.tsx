import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { TRACKS } from '@/data/paths';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { estimateMinutes, trackProgress } from '@/lib/paths';
import { LearningModeToggle } from '@/features/reports/LearningModeToggle';
import { useAuthStore } from '@/store/auth';

export default function PathsPage() {
  useDocumentTitle('O‘quv yo‘llari');
  const user = useAuthStore((s) => s.user);
  const doneIds = new Set([...(user?.read ?? []), ...(user?.labs ?? [])]);
  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'O‘quv yo‘llari' }]} />
      <h1 className="text-2xl font-bold">O‘quv yo‘llari</h1>
      <p className="mt-1 text-muted">Kasbni tanlang: mavzular, mashqlar va hodisalar tayyor tartibda joylashgan. Yangi boshlovchilar avval <Link to="/boshlash" className="text-accent underline">Boshlang‘ich yo‘l</Link>dan boshlasin.</p>
      <LearningModeToggle />
      {!user ? <p className="mt-2 text-sm text-muted">Jarayon saqlanishi uchun profil yarating.</p> : null}
      <ul className="mt-5 grid gap-4 sm:grid-cols-2" aria-label="Yo‘llar">
        {TRACKS.map((t) => {
          const p = trackProgress(t, doneIds);
          return (
            <li key={t.id} data-section={t.tone}>
              <Link to={`/yollar/${t.id}`} className="card card-accent block h-full p-4 hover:shadow-pop">
                <h2 className="text-lg font-semibold">{t.title}</h2>
                <p className="text-xs text-muted">{t.role} · {t.difficulty} · ~{estimateMinutes(t)} daqiqa</p>
                <p className="mt-2 text-sm">{t.blurb}</p>
                <div role="progressbar" aria-label={`${t.title}: jarayon`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.percent} className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${p.percent}%` }} />
                </div>
                <p className="mt-1 text-xs text-muted">{p.done}/{p.total} qadam · {p.percent}%</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { PracticeNav } from '@/components/common/PracticeNav';
import { XP_LAB } from '@/data/levels';
import { scenarioProgressId, scenarios } from '@/data/scenarios';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/store/auth';

export default function IncidentsPage() {
  useDocumentTitle('Hodisaga javob stsenariylari');
  const done = useAuthStore((s) => s.user?.labs);
  return (
    <div data-section="atk">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Hodisalar' }]} />
      <PracticeNav />
      <h1 className="text-2xl font-bold">Hodisaga javob stsenariylari</h1>
      <p className="mt-1 max-w-2xl text-muted">
        SOC/DFIR vaziyatlari: ogohlantirishni o‘qing va birinchi navbatdagi to‘g‘ri harakatni tanlang. Har javobdan keyin nega to‘g‘ri yoki noto‘g‘ri ekani tushuntiriladi. Birinchi to‘g‘ri javob uchun +{XP_LAB} XP.
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {scenarios.map((s) => {
          const isDone = done?.includes(scenarioProgressId(s.id)) ?? false;
          return (
            <li key={s.id}>
              <Link to={`/hodisa/${s.id}`} className="card group flex h-full flex-col gap-2 p-4 hover:shadow-pop">
                <div className="flex items-start gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent-soft font-mono text-sm font-bold text-accent">{s.id}</span>
                  <h2 className="flex-1 font-semibold leading-snug group-hover:text-accent">{s.title}</h2>
                  {isDone ? (
                    <span className="text-good">
                      <Check aria-hidden="true" className="h-5 w-5" />
                      <span className="sr-only">Bajarilgan</span>
                    </span>
                  ) : null}
                </div>
                <p className="line-clamp-3 text-sm text-muted">{s.brief}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { Check } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CRYPTO_LABS, cryptoProgressId } from '@/data/cryptoLabs';
import { XP_LAB } from '@/data/levels';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/store/auth';

export default function CryptoLabsPage() {
  useDocumentTitle('Kripto laboratoriyalar');
  const done = useAuthStore((s) => s.user?.labs);
  return (
    <div data-section="crypt">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Kripto laboratoriyalar' }]} />
      <h1 className="text-2xl font-bold">Kripto laboratoriyalar</h1>
      <p className="mt-1 max-w-2xl text-muted">
        {CRYPTO_LABS.length} ta amaliy laboratoriya: sonlarni o‘zingiz kiriting, natijani ko‘ring, so‘ng savolga javob bering. Birinchi to‘g‘ri javob uchun +{XP_LAB} XP.
      </p>
      <p className="mt-2 max-w-2xl rounded-md bg-warn-soft p-3 text-sm text-warn">
        Bu o‘quv vositasi: kichik sonlar va soddalashtirilgan sxemalar. Haqiqiy tizimlarda tayyor, tekshirilgan kutubxonalardan foydalaning.
      </p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {CRYPTO_LABS.map((l) => {
          const isDone = done?.includes(cryptoProgressId(l.id)) ?? false;
          return (
            <li key={l.id}>
              <Link to={`/kripto/${l.id}`} className="card group flex h-full flex-col gap-2 p-4 hover:shadow-pop">
                <div className="flex items-center gap-3">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent-soft font-mono text-sm font-bold text-accent">{l.id}</span>
                  <h2 className="flex-1 font-semibold leading-snug group-hover:text-accent">{l.title}</h2>
                  {isDone ? (
                    <span className="text-good">
                      <Check aria-hidden="true" className="h-5 w-5" />
                      <span className="sr-only">Bajarilgan</span>
                    </span>
                  ) : null}
                </div>
                <p className="line-clamp-3 text-sm text-muted">{l.theory}</p>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

export default function NotFoundPage() {
  useDocumentTitle('Sahifa topilmadi');
  return (
    <div className="card mx-auto max-w-md space-y-3 p-8 text-center">
      <p className="text-4xl font-bold text-accent">404</p>
      <h1 className="text-lg font-semibold">Sahifa topilmadi</h1>
      <p className="text-sm text-muted">Havola eskirgan yoki mavzu mavjud emas.</p>
      <Link to="/" className="inline-flex min-h-11 items-center justify-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">
        Bosh sahifaga qaytish
      </Link>
    </div>
  );
}

import { ArrowLeft } from 'lucide-react';
import { Link, useLocation, useSearchParams } from 'react-router-dom';
import { trackById } from '@/lib/paths';

/**
 * Mashq/o‘yin/hodisa sahifalarida `?track=` bo‘lsa — o‘quv yo‘liga qaytish paneli.
 * Mavzu sahifasida buni TrackStepper o‘zi ko‘rsatadi. Progress mashq tugagach profil orqali o‘zi hisoblanadi.
 */
export function ReturnToTrackBar() {
  const { pathname } = useLocation();
  const [params] = useSearchParams();
  const track = trackById(params.get('track'));
  if (!track || pathname.startsWith('/mavzu/') || pathname.startsWith('/yollar')) return null;
  return (
    <div className="mb-4 print:hidden">
      <Link
        to={`/yollar/${track.id}`}
        className="inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-accent-soft px-3 text-sm font-medium hover:border-accent"
      >
        <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Yo‘lga qaytish: {track.title}
      </Link>
    </div>
  );
}

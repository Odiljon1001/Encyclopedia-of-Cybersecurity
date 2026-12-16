import { ArrowLeft, ArrowRight, Flag } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { positionInTrack, stepHref, trackById } from '@/lib/paths';
import { useAuthStore } from '@/store/auth';
import { toast } from '@/store/toast';

/** Mavzu sahifasi tepasida: trek ichida qaysi qadamdaligingizni ko‘rsatadi. */
export function TrackStepper({ trackId, topicId }: { trackId: string; topicId: string }) {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const toggleRead = useAuthStore((s) => s.toggleRead);
  const track = trackById(trackId);
  const pos = track ? positionInTrack(track, topicId) : null;
  if (!track || !pos) return null;

  const isRead = user?.read.includes(topicId) ?? false;
  const goNext = () => {
    if (user && !isRead) {
      const res = toggleRead(topicId);
      if (res?.read) toast.success(res.gained > 0 ? `O‘qilgan deb belgilandi: +${res.gained} XP` : 'O‘qilgan deb belgilandi');
    }
    void navigate(pos.next ? stepHref(pos.next, track.id) : `/yollar/${track.id}`);
  };

  return (
    <nav aria-label="O‘quv yo‘li" data-section={track.tone} className="card card-accent mb-4 p-3">
      <p className="text-sm">
        <Link to={`/yollar/${track.id}`} className="font-semibold text-accent underline">{track.title}</Link>
        <span className="text-muted"> · Modul {pos.moduleIndex + 1}: {pos.moduleTitle} · Qadam {pos.index + 1}/{pos.total}</span>
      </p>
      <div role="progressbar" aria-label="Yo‘l bo‘yicha jarayon" aria-valuemin={0} aria-valuemax={pos.total} aria-valuenow={pos.index + 1} className="mt-2 h-2 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent" style={{ width: `${((pos.index + 1) / pos.total) * 100}%` }} />
      </div>
      <div className="mt-3 flex flex-wrap items-center gap-2">
        {pos.prev ? (
          <Link to={stepHref(pos.prev, track.id)} className="inline-flex min-h-11 items-center gap-1 rounded-md border border-line bg-surface px-3 text-sm hover:border-accent">
            <ArrowLeft aria-hidden="true" className="h-4 w-4" /> Orqaga
          </Link>
        ) : null}
        <Button onClick={goNext}>
          {pos.next ? (
            <>
              {user && !isRead ? 'O‘qildi va keyingisi' : 'Keyingisi'} <ArrowRight aria-hidden="true" className="h-4 w-4" />
            </>
          ) : (
            <>
              Yo‘lni yakunlash <Flag aria-hidden="true" className="h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </nav>
  );
}

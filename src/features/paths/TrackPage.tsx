import { Check } from 'lucide-react';
import { useState } from 'react';
import type { MouseEvent } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { LearningModeToggle } from '@/features/reports/LearningModeToggle';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { estimateMinutes, firstUndone, isModuleDone, prerequisiteOf, resolveStep, stepHref, trackById, trackProgress } from '@/lib/paths';
import { browserKV } from '@/lib/storage';
import { loadReportState, STATUS_LABEL } from '@/lib/teacherReport';
import type { Track } from '@/data/paths';
import { useAuthStore } from '@/store/auth';
import { usePrefsStore } from '@/store/prefs';

interface PendingOpen {
  href: string;
  prereq: Track['modules'][number];
  prereqIndex: number;
}

export default function TrackPage() {
  const { trackId } = useParams();
  const navigate = useNavigate();
  const track = trackById(trackId);
  const user = useAuthStore((s) => s.user);
  const mode = usePrefsStore((s) => s.prefs.learningMode);
  const [pending, setPending] = useState<PendingOpen | null>(null);
  useDocumentTitle(track?.title);
  if (!track) return <Navigate to="/yollar" replace />;

  const doneIds = new Set([...(user?.read ?? []), ...(user?.labs ?? [])]);
  const p = trackProgress(track, doneIds);
  const next = firstUndone(track, doneIds);
  const records = user ? (loadReportState(browserKV, user.login)?.records ?? []) : [];

  const goBase = () => {
    if (!pending) return;
    const first = pending.prereq.steps.map((r) => resolveStep(r)).find((s) => s !== null && !doneIds.has(s.progressId));
    setPending(null);
    if (first) void navigate(stepHref(first, track.id));
  };
  const onStepClick = (e: MouseEvent, href: string, mi: number, done: boolean) => {
    if (mode !== 'guided' || done) return;
    const prereq = prerequisiteOf(track, mi, doneIds);
    if (!prereq) return;
    e.preventDefault();
    setPending({ href, prereq, prereqIndex: mi - 1 });
  };

  return (
    <div data-section={track.tone} className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'O‘quv yo‘llari', to: '/yollar' }, { label: track.title }]} />
      <h1 className="text-2xl font-bold">{track.title}</h1>
      <p className="text-sm text-muted">{track.role} · {track.difficulty} · ~{estimateMinutes(track)} daqiqa</p>
      <p className="mt-2">{track.blurb}</p>
      <div role="progressbar" aria-label="Yo‘l bo‘yicha jarayon" aria-valuemin={0} aria-valuemax={100} aria-valuenow={p.percent} className="mt-3 h-2 overflow-hidden rounded-full bg-surface-2">
        <div className="h-full rounded-full bg-accent" style={{ width: `${p.percent}%` }} />
      </div>
      <p className="mt-1 text-sm text-muted">{p.done}/{p.total} qadam · {p.percent}%</p>

      <LearningModeToggle />

      {next ? (
        mode === 'guided' ? (
          <section aria-label="Tavsiya etilgan keyingi qadam" className="card card-accent p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent">Tavsiya etilgan keyingi qadam</p>
            <Link to={stepHref(next, track.id)} className="mt-1 block text-lg font-semibold underline-offset-2 hover:underline">{next.title}</Link>
            <p className="text-sm text-muted">{p.done === 0 ? 'Shu yerdan boshlang.' : 'Davom eting.'}</p>
          </section>
        ) : (
          <Link to={stepHref(next, track.id)} className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg hover:opacity-90">
            {p.done === 0 ? 'Boshlash' : 'Davom etish'}: {next.title}
          </Link>
        )
      ) : (
        <p className="font-medium text-good">Yo‘l yakunlandi. Barakalla!</p>
      )}

      <ol className="mt-6 space-y-5">
        {track.modules.map((m, mi) => {
          const moduleDone = isModuleDone(m, doneIds);
          const report = records.find((r) => r.moduleId === m.id);
          return (
            <li key={m.id} className="card p-4">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-semibold">Modul {mi + 1}. {m.title}</h2>
                {moduleDone ? <span className="rounded-full border border-green-500/50 px-2 py-0.5 text-xs text-good">Yakunlangan</span> : null}
                {mode === 'open' && mi > 0 ? <span className="rounded-full border border-line px-2 py-0.5 text-xs text-muted">Avval tavsiya: Modul {mi}</span> : null}
              </div>
              {moduleDone && user ? (
                <p className="mt-1 text-xs text-muted">
                  {report ? <>Hisobot: {STATUS_LABEL[report.emailStatus]} · {report.date} {report.time}</> : 'Hisobot tarixi: profilda.'}{' '}
                  <Link to="/profil" className="text-accent underline">Profil</Link>
                </p>
              ) : null}
              <ul className="mt-3 space-y-2">
                {m.steps.map((ref) => {
                  const s = resolveStep(ref);
                  if (!s) return null;
                  const done = doneIds.has(s.progressId);
                  const href = stepHref(s, track.id);
                  return (
                    <li key={`${ref.kind}-${ref.id}`}>
                      <Link to={href} onClick={(e) => onStepClick(e, href, mi, done)} className="flex min-h-11 items-center justify-between gap-2 rounded-md border border-line bg-surface px-3 hover:border-accent hover:bg-accent-soft">
                        <span className="min-w-0">
                          <span className="block text-xs text-muted">{s.label}</span>
                          <span className="block truncate">{s.title}</span>
                        </span>
                        {done ? (
                          <span className="text-good">
                            <Check aria-hidden="true" className="h-4 w-4" />
                            <span className="sr-only">Bajarilgan</span>
                          </span>
                        ) : null}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </li>
          );
        })}
      </ol>

      <Dialog
        open={pending !== null}
        onOpenChange={(o) => { if (!o) setPending(null); }}
        title="Avval asosiy modulni o‘tish tavsiya etiladi"
        description={pending ? `Bu modul «Modul ${pending.prereqIndex + 1}. ${pending.prereq.title}» bilimiga tayanadi. Avval uni o‘tish tavsiya etiladi, lekin kirish ochiq. Hozir davom etasizmi?` : undefined}
      >
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={() => { const h = pending?.href; setPending(null); if (h) void navigate(h); }}>Baribir ochish</Button>
          <Button onClick={goBase}>Bazaga o‘tish</Button>
        </div>
      </Dialog>
    </div>
  );
}

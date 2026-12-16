import { Printer } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/common/EmptyState';
import { entries } from '@/data/content';
import { LEVELS } from '@/data/levels';
import { TOTAL_PRACTICE } from '@/data/practice';
import { TRACKS } from '@/data/paths';
import { completedModules } from '@/lib/paths';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useAuthStore } from '@/store/auth';

const levelOf = (xp: number) => [...LEVELS].reverse().find((l) => xp >= l.xp) ?? LEVELS[0];

/**
 * O‘quv yutug‘i varaqasi. Rasmiy hujjat emas va tekshiriladigan kodga ega emas:
 * ma’lumotlar brauzerda saqlanadi, shuning uchun uni isbotlab bo‘lmaydi.
 */
export default function CertificatePage() {
  useDocumentTitle('Yutuq varaqasi');
  const user = useAuthStore((s) => s.user);

  if (!user) {
    return (
      <EmptyState
        title="Varaqa uchun profil kerak"
        description="Kirgandan keyin o‘z progressingiz asosida varaqa shakllanadi."
        action={<Link to="/profil" className="inline-flex min-h-11 items-center rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">Kirish</Link>}
      />
    );
  }

  const lvl = levelOf(user.xp);
  const done = new Set([...user.read, ...user.labs]);
  const modules = completedModules(TRACKS, done);
  const date = new Date().toLocaleDateString('uz-UZ', { year: 'numeric', month: 'long', day: 'numeric' });

  return (
    <div className="mx-auto max-w-2xl">
      <div className="mb-4 flex items-center justify-between gap-2 print:hidden">
        <h1 className="text-2xl font-bold">Yutuq varaqasi</h1>
        <Button onClick={() => window.print()}>
          <Printer aria-hidden="true" className="h-4 w-4" /> Chop etish
        </Button>
      </div>
      <section aria-label="Yutuq varaqasi" className="rounded-lg border-2 border-accent bg-surface p-6 text-center sm:p-10 print:border-black">
        <p className="text-sm uppercase tracking-widest text-muted">Kiberxavfsizlik ensiklopediyasi</p>
        <h2 className="mt-3 text-xl font-semibold">O‘quv yutug‘i</h2>
        <p className="mt-6 text-sm text-muted">Talaba</p>
        <p className="text-3xl font-bold">{user.fio}</p>
        <p className="mt-1 text-sm text-muted">{user.yonalish} · {user.kurs}-kurs</p>
        <p className="mt-6 text-sm text-muted">Joriy daraja</p>
        <p className="text-2xl font-bold text-accent">{lvl.lvl}. {lvl.name}</p>
        <dl className="mt-6 grid grid-cols-3 gap-2 text-sm">
          <div><dt className="text-muted">XP</dt><dd className="text-lg font-bold">{user.xp}</dd></div>
          <div><dt className="text-muted">Mavzular</dt><dd className="text-lg font-bold">{user.read.length}/{entries.length}</dd></div>
          <div><dt className="text-muted">Mashqlar</dt><dd className="text-lg font-bold">{user.labs.length}/{TOTAL_PRACTICE}</dd></div>
        </dl>
        <div className="mt-6 text-left text-sm">
          <p className="text-center text-muted">Tugallangan modullar: {modules.length}</p>
          {modules.length > 0 ? (
            <ul className="mt-2 list-disc space-y-0.5 pl-5">
              {modules.map((m) => <li key={`${m.track.id}/${m.module.id}`}>{m.track.title} — {m.module.title}</li>)}
            </ul>
          ) : null}
        </div>
        <p className="mt-6 text-sm">Sana: {date}</p>
        <p className="mt-6 border-t border-line pt-3 text-xs text-muted">
          Bu norasmiy o‘quv yutug‘i: ma’lumotlar faqat shu brauzerda saqlanadi va uchinchi tomon tomonidan tasdiqlanmaydi. Diplom yoki sertifikat o‘rnini bosmaydi.
        </p>
      </section>
    </div>
  );
}

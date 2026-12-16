import { Download, LogOut, Upload } from 'lucide-react';
import { useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Link } from 'react-router-dom';
import { LoginForm, RegisterForm } from './AuthForms';
import { TeacherReportSection } from '@/features/reports/TeacherReportSection';
import { usePrefsStore } from '@/store/prefs';
import { LevelBadge } from '@/components/common/LevelBadge';
import { Button } from '@/components/ui/Button';
import { ConfirmDialog } from '@/components/ui/ConfirmDialog';
import { entries } from '@/data/content';
import { ALL_ENTRY_IDS, ALL_PRACTICE_IDS, TOTAL_PRACTICE } from '@/data/practice';
import { buildExport, MAX_IMPORT_BYTES, parseExport } from '@/lib/progressIO';
import { useBookmarks } from '@/store/bookmarks';
import { LEVELS } from '@/data/levels';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { cn } from '@/lib/utils';
import { useAuthStore } from '@/store/auth';
import { toast } from '@/store/toast';

function Guest() {
  const [mode, setMode] = useState<'login' | 'register'>('login');
  return (
    <div className="mx-auto max-w-md">
      <h1 className="text-2xl font-bold">Profil</h1>
      <p className="mt-1 text-muted">Progress, XP va daraja saqlanishi uchun kiring yoki profil yarating.</p>
      <div role="tablist" aria-label="Kirish usuli" className="mt-5 grid grid-cols-2 rounded-md border border-line bg-surface-2 p-1">
        {(['login', 'register'] as const).map((m) => (
          <button
            key={m}
            role="tab"
            type="button"
            aria-selected={mode === m}
            onClick={() => setMode(m)}
            className={cn('min-h-11 rounded-sm text-sm font-medium', mode === m ? 'bg-surface shadow-card' : 'text-muted')}
          >
            {m === 'login' ? 'Kirish' : 'Ro‘yxatdan o‘tish'}
          </button>
        ))}
      </div>
      <div role="tabpanel" className="card mt-4 p-4">
        {mode === 'login' ? <LoginForm /> : <RegisterForm />}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  useDocumentTitle('Profil');
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);
  const importProgress = useAuthStore((s) => s.importProgress);
  const bookmarks = useBookmarks((s) => s.ids);
  const mergeBookmarks = useBookmarks((s) => s.merge);
  const [confirm, setConfirm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  if (!user) return <Guest />;

  const doExport = () => {
    const json = JSON.stringify(buildExport(user, bookmarks, new Date(), usePrefsStore.getState().prefs), null, 2);
    const url = URL.createObjectURL(new Blob([json], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `enc-progress-${user.login}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Progress fayli yuklab olindi.');
  };

  const doImport = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    if (file.size > MAX_IMPORT_BYTES) {
      toast.error('Fayl juda katta (200 KB dan oshmasligi kerak).');
      return;
    }
    const res = parseExport(await file.text(), { read: ALL_ENTRY_IDS, labs: ALL_PRACTICE_IDS });
    if (!res.ok) {
      toast.error(res.error);
      return;
    }
    const gained = importProgress(res.value.read, res.value.labs);
    mergeBookmarks(res.value.bookmarks);
    if (res.value.prefs) {
      const cur = usePrefsStore.getState().prefs;
      // Pochta o‘zgarsa, avtomatik yuborishga rozilik qayta so‘raladi.
      usePrefsStore.getState().update({ learningMode: res.value.prefs.learningMode, teacherEmail: res.value.prefs.teacherEmail, autoSendConsent: res.value.prefs.teacherEmail === cur.teacherEmail ? cur.autoSendConsent : false });
    }
    const skipped = res.value.dropped > 0 ? ` Tanilmagan yozuvlar tashlandi: ${res.value.dropped}.` : '';
    toast.success(`Import qilindi (qo‘shilgan XP: ${gained ?? 0}).${skipped}`);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      <header>
        <h1 className="text-2xl font-bold">{user.fio}</h1>
        <p className="text-sm text-muted">
          {user.yonalish} · {user.kurs}-kurs · @{user.login}
        </p>
      </header>
      <section className="card p-4" aria-label="Daraja">
        <LevelBadge xp={user.xp} />
      </section>
      <section className="grid grid-cols-2 gap-3 text-center" aria-label="Statistika">
        <div className="card p-4">
          <p className="text-2xl font-bold">{user.read.length}/{entries.length}</p>
          <p className="text-sm text-muted">O‘qilgan mavzu</p>
        </div>
        <div className="card p-4">
          <p className="text-2xl font-bold">{user.labs.length}/{TOTAL_PRACTICE}</p>
          <p className="text-sm text-muted">Bajarilgan mashq</p>
        </div>
      </section>
      <section className="card p-4" aria-label="Darajalar">
        <h2 className="mb-2 font-semibold">Darajalar</h2>
        <ol className="space-y-1 text-sm">
          {LEVELS.map((l) => (
            <li key={l.lvl} className={cn('flex justify-between rounded-md px-3 py-2', user.xp >= l.xp ? 'bg-accent-soft text-accent' : 'text-muted')}>
              <span>{l.lvl}. {l.name}</span>
              <span>{l.xp} XP</span>
            </li>
          ))}
        </ol>
      </section>
      <section className="card space-y-3 p-4" aria-label="Progressni ko‘chirish">
        <h2 className="font-semibold">Progressni ko‘chirish</h2>
        <p className="text-sm text-muted">
          Ma’lumotlar faqat shu brauzerda. Boshqa qurilmaga o‘tish uchun faylga saqlang. Import mavjud progressga qo‘shiladi (hech narsa o‘chmaydi), XP qayta hisoblanadi.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={doExport}>
            <Download aria-hidden="true" className="h-4 w-4" /> Eksport
          </Button>
          <Button variant="secondary" onClick={() => fileRef.current?.click()}>
            <Upload aria-hidden="true" className="h-4 w-4" /> Import
          </Button>
          <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} aria-label="Progress faylini tanlash" onChange={(e) => void doImport(e)} />
          <Link to="/sertifikat" className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-4 text-sm font-medium hover:bg-surface-2">
            Yutuq varaqasi
          </Link>
        </div>
      </section>
      <TeacherReportSection />
      <Button variant="secondary" onClick={() => setConfirm(true)}>
        <LogOut aria-hidden="true" className="h-4 w-4" /> Chiqish
      </Button>
      <ConfirmDialog
        open={confirm}
        onOpenChange={setConfirm}
        title="Profildan chiqasizmi?"
        description="Progress shu brauzerda saqlanib qoladi. Qayta kirganingizda tiklanadi."
        confirmLabel="Chiqish"
        danger
        onConfirm={() => {
          logout();
          toast.info('Profildan chiqdingiz.');
        }}
      />
    </div>
  );
}

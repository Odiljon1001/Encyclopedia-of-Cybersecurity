import { Mail } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LearningModeToggle } from './LearningModeToggle';
import { isValidEmail } from '@/lib/studentPrefs';
import { browserKV } from '@/lib/storage';
import { emailJsConfig, loadReportState, mailtoUrl, STATUS_LABEL } from '@/lib/teacherReport';
import { useAuthStore } from '@/store/auth';
import { usePrefsStore } from '@/store/prefs';
import { toast } from '@/store/toast';

const autoSendAvailable = emailJsConfig(import.meta.env as unknown as Record<string, unknown>) !== null;

/** Profil sahifasida: o‘qituvchi pochtasi, rozilik, o‘qish rejimi va hisobotlar tarixi. */
export function TeacherReportSection() {
  const user = useAuthStore((s) => s.user);
  const prefs = usePrefsStore((s) => s.prefs);
  const update = usePrefsStore((s) => s.update);
  const [email, setEmail] = useState(prefs.teacherEmail);
  const [error, setError] = useState('');
  if (!user) return null;
  const records = [...(loadReportState(browserKV, user.login)?.records ?? [])].reverse();

  const saveEmail = () => {
    const v = email.trim();
    if (v !== '' && !isValidEmail(v)) {
      setError('Pochta manzili noto‘g‘ri. Masalan: ustoz@universitet.uz');
      return;
    }
    setError('');
    // Rozilik aniq bir qabul qiluvchi uchun berilgan: pochta o‘zgarsa, qayta rozilik kerak.
    update({ teacherEmail: v, autoSendConsent: v !== '' && v === prefs.teacherEmail ? prefs.autoSendConsent : false });
    toast.success(v === '' ? 'O‘qituvchi pochtasi o‘chirildi.' : 'Saqlandi.');
  };

  return (
    <section className="card space-y-4 p-4" aria-label="O‘qituvchiga hisobot">
      <div>
        <h2 className="font-semibold">O‘qish rejimi</h2>
        <LearningModeToggle />
      </div>

      <div>
        <h2 className="font-semibold">O‘qituvchiga hisobot</h2>
        <p className="text-sm text-muted">Yo‘lning har bir moduli birinchi marta to‘liq tugaganda hisobot matni tayyorlanadi: ism, yo‘nalish, kurs, modul nomi, sana va vaqt.</p>
        <div className="mt-2 flex flex-wrap gap-2">
          <input
            type="email"
            value={email}
            onChange={(e) => { setEmail(e.target.value); setError(''); }}
            aria-label="O‘qituvchi pochtasi"
            aria-invalid={error ? true : undefined}
            placeholder="ustoz@universitet.uz (ixtiyoriy)"
            maxLength={120}
            autoComplete="off"
            className="min-h-11 min-w-0 flex-1 rounded-md border border-line bg-surface px-3 text-sm"
          />
          <button type="button" onClick={saveEmail} className="min-h-11 rounded-md bg-accent px-4 text-sm font-medium text-accent-fg">Saqlash</button>
        </div>
        {error ? <p role="alert" className="mt-1 text-sm text-bad">{error}</p> : null}

        {autoSendAvailable ? (
          <label className="mt-3 flex items-start gap-2 text-sm">
            <input type="checkbox" checked={prefs.autoSendConsent} disabled={!prefs.teacherEmail} onChange={(e) => update({ autoSendConsent: e.target.checked })} className="mt-1 h-5 w-5" />
            <span>
              Hisobotni avtomatik yuborishga roziman. Ism, yo‘nalish, kurs va natija <strong>uchinchi tomon xizmati (EmailJS)</strong> orqali o‘qituvchi pochtasiga yuboriladi. Rozilik berilmasa, hisobotni o‘zingiz pochta dasturida yuborasiz.
            </span>
          </label>
        ) : (
          <p className="mt-2 text-sm text-muted">Avtomatik yuborish bu saytda sozlanmagan: hisobot tayyor bo‘lgach, «Pochta dasturida ochish» tugmasi orqali o‘zingiz yuborasiz (hech narsa uchinchi tomonga ketmaydi).</p>
        )}
      </div>

      <div>
        <h3 className="font-medium">Hisobotlar tarixi</h3>
        {records.length === 0 ? (
          <p className="text-sm text-muted">Hozircha yo‘q. Birinchi modulni tugatganingizda bu yerda paydo bo‘ladi. <Link to="/yollar" className="text-accent underline">O‘quv yo‘llari</Link></p>
        ) : (
          <ul className="mt-2 space-y-2">
            {records.map((r) => (
              <li key={`${r.moduleId}-${r.completedAtIso}`} className="rounded-md border border-line p-3 text-sm">
                <p className="font-medium">{r.moduleTitle}</p>
                <p className="text-xs text-muted">{r.trackTitle} · {r.date} {r.time} · kod {r.code}</p>
                <p className="mt-1">Holat: <strong>{STATUS_LABEL[r.emailStatus]}</strong></p>
                {prefs.teacherEmail && r.emailStatus !== 'sent' ? (
                  <a href={mailtoUrl(prefs.teacherEmail, r)} className="mt-2 inline-flex min-h-11 items-center gap-1 rounded-md border border-line bg-surface px-3 hover:border-accent">
                    <Mail aria-hidden="true" className="h-4 w-4" /> Pochta dasturida ochish
                  </a>
                ) : null}
              </li>
            ))}
          </ul>
        )}
        <p className="mt-2 text-xs text-muted">Diqqat: hisobot va kod talabaning brauzerida tuziladi, shuning uchun mustaqil tasdiq bo‘la olmaydi.</p>
      </div>
    </section>
  );
}

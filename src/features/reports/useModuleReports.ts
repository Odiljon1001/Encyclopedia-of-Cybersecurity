import { useEffect } from 'react';
import { TRACKS } from '@/data/paths';
import { completedModules } from '@/lib/paths';
import { browserKV } from '@/lib/storage';
import { buildReport, detectNewCompletions, emailJsConfig, flushQueue, initialStatus, loadReportState, saveReportState } from '@/lib/teacherReport';
import type { ReportRecord } from '@/lib/teacherReport';
import { useAuthStore } from '@/store/auth';
import { usePrefsStore } from '@/store/prefs';
import { toast } from '@/store/toast';

const cfg = emailJsConfig(import.meta.env as unknown as Record<string, unknown>);
const doFetch = (url: string, init: { method: string; headers: Record<string, string>; body: string; signal?: AbortSignal }) => fetch(url, init);

/** Modul birinchi marta to‘liq tugaganda hisobot yozuvi yaratadi va (sozlangan bo‘lsa) yuboradi. AppShell ichida bir marta ishlatiladi. */
export function useModuleReports(): void {
  const user = useAuthStore((s) => s.user);
  const login = user?.login;
  const read = user?.read;
  const labs = user?.labs;

  useEffect(() => {
    if (!user) return;
    const done = new Set([...user.read, ...user.labs]);
    const completed = completedModules(TRACKS, done);
    const state = loadReportState(browserKV, user.login);
    const det = detectNewCompletions(state, completed.map((c) => c.module.id));
    const prefs = usePrefsStore.getState().prefs;
    const created: ReportRecord[] = det.fresh.flatMap((id) => {
      const c = completed.find((x) => x.module.id === id);
      if (!c) return [];
      const base = buildReport({ login: user.login, fio: user.fio, yonalish: user.yonalish, kurs: user.kurs, xp: user.xp, moduleId: c.module.id, moduleTitle: c.module.title, trackId: c.track.id, trackTitle: c.track.title, now: new Date() });
      return [{ ...base, emailStatus: initialStatus(prefs.teacherEmail, cfg, prefs.autoSendConsent) }];
    });
    if (state === null || created.length > 0 || det.seen.length !== state.seen.length) {
      saveReportState(browserKV, user.login, { seen: det.seen, records: [...(state?.records ?? []), ...created] });
    }
    for (const r of created) {
      toast.success(`Modul yakunlandi: ${r.moduleTitle}. Hisobot profilda.`);
    }
    void flushQueue(browserKV, user.login, cfg, prefs.teacherEmail, prefs.autoSendConsent, doFetch);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [login, read, labs]);

  useEffect(() => {
    if (!login) return;
    const retry = () => {
      const p = usePrefsStore.getState().prefs;
      void flushQueue(browserKV, login, cfg, p.teacherEmail, p.autoSendConsent, doFetch);
    };
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [login]);
}

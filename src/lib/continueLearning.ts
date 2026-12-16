import { TRACKS } from '@/data/paths';
import { firstUndone, stepHref, trackProgress } from './paths';

export interface ContinueTarget {
  /** Qisqa sarlavha: nimadan davom etiladi */
  title: string;
  to: string;
  /** Qaysi yo‘l (trek) doirasida; yo‘q bo‘lsa — hali hech narsa boshlanmagan */
  trackTitle?: string;
  percent?: number;
}

/**
 * «Davom eting» nishoni. Boshlangan (0 < foiz < 100) treklardan eng ilgarisi tanlanadi
 * va uning birinchi tugallanmagan qadami qaytariladi. Hech narsa boshlanmagan bo‘lsa — Boshlang‘ich yo‘l.
 * Barcha treklar tugagan bo‘lsa — null.
 */
export function continueTarget(doneIds: ReadonlySet<string>): ContinueTarget | null {
  let best: { id: number; percent: number } | null = null;
  let anyStarted = false;
  TRACKS.forEach((t, i) => {
    const p = trackProgress(t, doneIds);
    if (p.done > 0) anyStarted = true;
    if (p.done > 0 && p.percent < 100 && (best === null || p.percent > best.percent)) best = { id: i, percent: p.percent };
  });
  if (best !== null) {
    const picked: { id: number; percent: number } = best;
    const track = TRACKS[picked.id];
    const step = track ? firstUndone(track, doneIds) : null;
    if (track && step) return { title: step.title, to: stepHref(step, track.id), trackTitle: track.title, percent: picked.percent };
  }
  if (!anyStarted) return { title: 'Boshlang‘ich yo‘l: 6 qadamda asoslar', to: '/boshlash' };
  return null;
}

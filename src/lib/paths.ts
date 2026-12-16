import { entryById, labs } from '@/data/content';
import { CRYPTO_LABS, cryptoProgressId } from '@/data/cryptoLabs';
import { GAME_BLITZ_ID, GAME_CRACK_ID, GAME_FW_ID, GAME_MATCH_ID, GAME_PASS_ID, GAME_PHISH_ID, GAME_VULN_ID } from '@/data/games';
import { TRACKS, moduleTestId } from '@/data/paths';
import type { StepRef, Track } from '@/data/paths';
import { scenarioById, scenarioProgressId } from '@/data/scenarios';

const GAMES: Record<string, { title: string; to: string }> = {
  [GAME_PHISH_ID]: { title: 'O‘yin: Fishingni top', to: '/oyin/fishing' },
  [GAME_MATCH_ID]: { title: 'O‘yin: Juftlikni top', to: '/oyin/juftlik' },
  [GAME_BLITZ_ID]: { title: 'O‘yin: Tezkor viktorina', to: '/oyin/blitz' },
  [GAME_CRACK_ID]: { title: 'O‘yin: Shifrni buz', to: '/oyin/shifr' },
  [GAME_PASS_ID]: { title: 'O‘yin: Parol quruvchi', to: '/oyin/parol' },
  [GAME_VULN_ID]: { title: 'O‘yin: Zaiflikni top', to: '/oyin/zaiflik' },
  [GAME_FW_ID]: { title: 'O‘yin: Firewall navbatchisi', to: '/oyin/firewall' },
};

export interface ResolvedStep {
  ref: StepRef;
  title: string;
  /** Sahifa manzili (?track= qo‘shilmagan) */
  to: string;
  /** Profilda `read` (mavzu) yoki `labs` (amaliyot) ichida saqlanadigan ID */
  progressId: string;
  label: string;
}

/** Qadamni sarlavha, manzil va progress ID ga aylantiradi; ID topilmasa null. */
export function resolveStep(ref: StepRef): ResolvedStep | null {
  switch (ref.kind) {
    case 'topic': {
      const e = entryById.get(ref.id);
      return e ? { ref, title: e.n, to: `/mavzu/${e.id}`, progressId: e.id, label: 'Mavzu' } : null;
    }
    case 'lab': {
      const l = labs.find((x) => x.id === ref.id);
      return l ? { ref, title: l.t, to: `/amaliyot/${l.id}`, progressId: l.id, label: 'Mashq' } : null;
    }
    case 'crypto': {
      const l = CRYPTO_LABS.find((x) => x.id === ref.id);
      return l ? { ref, title: l.title, to: `/kripto/${l.id}`, progressId: cryptoProgressId(l.id), label: 'Kripto lab' } : null;
    }
    case 'scenario': {
      const s = scenarioById(ref.id);
      return s ? { ref, title: s.title, to: `/hodisa/${s.id}`, progressId: scenarioProgressId(s.id), label: 'Hodisa' } : null;
    }
    case 'test': {
      const owner = TRACKS.find((tr) => tr.modules.some((m) => m.id === ref.id));
      const mod = owner?.modules.find((m) => m.id === ref.id);
      return owner && mod ? { ref, title: `Modul testi: ${mod.title}`, to: `/yollar/${owner.id}/${mod.id}/test`, progressId: moduleTestId(mod.id), label: 'Test' } : null;
    }
    case 'game': {
      const g = GAMES[ref.id];
      return g ? { ref, title: g.title, to: g.to, progressId: ref.id, label: 'O‘yin' } : null;
    }
  }
}

export const trackById = (id: string | null | undefined): Track | undefined => TRACKS.find((t) => t.id === id);

/** Trek qadamlari modul tartibida, bitta ro‘yxatda. */
export function flattenTrack(track: Track): ResolvedStep[] {
  return track.modules.flatMap((m) => m.steps.map((s) => resolveStep(s))).filter((s): s is ResolvedStep => s !== null);
}

export interface TrackProgress {
  done: number;
  total: number;
  percent: number;
}

export function trackProgress(track: Track, doneIds: ReadonlySet<string>): TrackProgress {
  const steps = flattenTrack(track);
  const done = steps.filter((s) => doneIds.has(s.progressId)).length;
  return { done, total: steps.length, percent: steps.length === 0 ? 0 : Math.round((done / steps.length) * 100) };
}

/** Taxminiy vaqt: mavzu 5 daqiqa, amaliyot 10 daqiqa. */
export function estimateMinutes(track: Track): number {
  return flattenTrack(track).reduce((sum, s) => sum + (s.ref.kind === 'topic' ? 5 : 10), 0);
}

export interface StepPosition {
  index: number;
  total: number;
  moduleTitle: string;
  moduleIndex: number;
  prev: ResolvedStep | null;
  next: ResolvedStep | null;
}

/** Mavzu (topicId) trekda nechanchi qadam: modul nomi, oldingi va keyingi qadam. */
export function positionInTrack(track: Track, topicId: string): StepPosition | null {
  const steps = flattenTrack(track);
  const index = steps.findIndex((s) => s.ref.kind === 'topic' && s.ref.id === topicId);
  if (index < 0) return null;
  const moduleIndex = track.modules.findIndex((m) => m.steps.some((s) => s.kind === 'topic' && s.id === topicId));
  return { index, total: steps.length, moduleTitle: track.modules[moduleIndex]?.title ?? '', moduleIndex, prev: steps[index - 1] ?? null, next: steps[index + 1] ?? null };
}

/** Birinchi tugallanmagan qadam (trek tugagan bo‘lsa null). */
export function firstUndone(track: Track, doneIds: ReadonlySet<string>): ResolvedStep | null {
  return flattenTrack(track).find((s) => !doneIds.has(s.progressId)) ?? null;
}

/** Trekka yo‘naltiruvchi havola: mavzu sahifasida «track» parametri bilan. */
export const stepHref = (s: ResolvedStep, trackId: string): string => `${s.to}?track=${trackId}`;

/** Modulning barcha qadamlari bajarilganmi (kamida bitta qadam bo‘lishi shart). */
export function isModuleDone(module: Track['modules'][number], doneIds: ReadonlySet<string>): boolean {
  const steps = module.steps.map((s) => resolveStep(s)).filter((s): s is ResolvedStep => s !== null);
  return steps.length > 0 && steps.every((s) => doneIds.has(s.progressId));
}

export interface CompletedModule {
  track: Track;
  module: Track['modules'][number];
}

export function completedModules(tracks: readonly Track[], doneIds: ReadonlySet<string>): CompletedModule[] {
  return tracks.flatMap((track) => track.modules.filter((m) => isModuleDone(m, doneIds)).map((module) => ({ track, module })));
}

/** «Tavsiya etilgan avval» — oldingi modul, agar u hali tugallanmagan bo‘lsa (birinchi modulda yo‘q). */
export function prerequisiteOf(track: Track, moduleIndex: number, doneIds: ReadonlySet<string>): Track['modules'][number] | null {
  if (moduleIndex <= 0) return null;
  const prev = track.modules[moduleIndex - 1];
  return prev && !isModuleDone(prev, doneIds) ? prev : null;
}

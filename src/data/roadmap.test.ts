import { describe, expect, it } from 'vitest';
import { entryById, labs } from './content';
import { ctfById } from './ctf';
import { scenarioById } from './scenarios';
import { TRACKS } from './paths';
import { CAREERS, PLAN, RESOURCES, STAGES, TOOLS } from './roadmap';
import type { SiteLink } from './roadmap';

const STATIC = new Set(['/yollar', '/boshlash', '/ctf', '/hodisa', '/amaliyot', '/kripto', '/osi', '/test', '/kod']);

function resolves(to: string): boolean {
  const path = to.split('?')[0] ?? '';
  if (STATIC.has(path)) return true;
  let m = /^\/mavzu\/(.+)$/.exec(path);
  if (m) return entryById.has(m[1] ?? '');
  m = /^\/yollar\/(.+)$/.exec(path);
  if (m) return TRACKS.some((t) => t.id === m?.[1]);
  m = /^\/ctf\/(.+)$/.exec(path);
  if (m) return ctfById(m[1]) !== undefined;
  m = /^\/hodisa\/(.+)$/.exec(path);
  if (m) return scenarioById(m[1] ?? '') !== undefined;
  m = /^\/amaliyot\/(.+)$/.exec(path);
  if (m) return labs.some((l) => l.id === m?.[1]);
  return false;
}

describe('«Noldan boshlash»: havolalar yaxlitligi', () => {
  const all: SiteLink[] = [...CAREERS.flatMap((c) => c.here), ...STAGES.flatMap((s) => s.here), ...PLAN.flatMap((p) => p.here)];
  it('barcha ichki havolalar mavjud sahifaga olib boradi', () => {
    for (const l of all) expect(resolves(l.to), `${l.label}: ${l.to}`).toBe(true);
  });
  it('asboblar jadvalidagi mavzu ID lari mavjud', () => {
    for (const t of TOOLS) if (t.topicId) expect(entryById.has(t.topicId), t.name).toBe(true);
  });
  it('tashqi havolalar faqat https', () => {
    for (const r of RESOURCES) expect(r.url, r.name).toMatch(/^https:\/\//);
  });
  it('kasblar va bosqichlar noyob ID/raqam bilan, bosqichlar 0 dan ketma-ket', () => {
    expect(new Set(CAREERS.map((c) => c.id)).size).toBe(CAREERS.length);
    expect(STAGES.map((s) => s.n)).toEqual(STAGES.map((_, i) => i));
  });
});

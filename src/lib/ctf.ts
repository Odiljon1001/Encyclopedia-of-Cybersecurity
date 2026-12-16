import { CTF_CHALLENGES, ctfProgressId } from '@/data/ctf';
import type { CtfChallenge } from '@/data/ctf';
import type { KV } from './storage';

/** SHA-256( tuz + ":" + kiritilgan matn ) kutilgan xesh bilan mos kelishini tekshiradi (Web Crypto). */
export async function verifyCtfFlag(input: string, salt: string, expectedSha256: string): Promise<boolean> {
  const data = new TextEncoder().encode(`${salt}:${input.trim()}`);
  const digest = await crypto.subtle.digest('SHA-256', data);
  const hex = Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, '0')).join('');
  return hex === expectedSha256.toLowerCase();
}

export const checkChallengeFlag = (c: CtfChallenge, input: string): Promise<boolean> => verifyCtfFlag(input, c.flagSalt, c.flagSha256);

const HINTS_KEY = 'enc:ctf-hints';

/** Har bir vazifada nechta maslahat ochilgani: {vazifa ID: son}. Buzilgan saqlashda bo‘sh obyekt. */
export function loadHints(kv: KV): Record<string, number> {
  try {
    const raw: unknown = JSON.parse(kv.get(HINTS_KEY) ?? '{}');
    if (typeof raw !== 'object' || raw === null || Array.isArray(raw)) return {};
    const out: Record<string, number> = {};
    for (const [k, v] of Object.entries(raw)) {
      if (CTF_CHALLENGES.some((c) => c.id === k) && typeof v === 'number' && Number.isInteger(v) && v >= 0) out[k] = v;
    }
    return out;
  } catch {
    return {};
  }
}

export function saveHintCount(kv: KV, id: string, count: number): void {
  const all = loadHints(kv);
  all[id] = Math.max(all[id] ?? 0, count);
  kv.set(HINTS_KEY, JSON.stringify(all));
}

export { ctfProgressId };

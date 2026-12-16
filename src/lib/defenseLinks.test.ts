import { describe, expect, it } from 'vitest';
import { DEFENSE_RULES, defenseTarget } from './defenseLinks';
import { entries, glossary } from '@/data/content';

const terms = glossary.map((g) => g.a);

describe('defenseTarget', () => {
  it('tanish himoya so‘zlari mos mavzuga olib boradi', () => {
    expect(defenseTarget('EDR', 'x', terms)?.to).toBe('/mavzu/tl-edr');
    expect(defenseTarget('MFA', 'x', terms)?.to).toBe('/mavzu/tl-mfa');
    expect(defenseTarget('tarmoq segmentatsiyasi', 'x', terms)?.to).toBe('/mavzu/fw-segmentation');
    expect(defenseTarget('SBOM', 'x', terms)?.to).toBe('/mavzu/fund-cve');
    expect(defenseTarget('SameSite cookie', 'x', terms)?.to).toBe('/mavzu/csrf-cross-site-request-forgery');
    expect(defenseTarget('DMARC va domen himoyasi', 'x', terms)?.to).toBe('/mavzu/proto-email-auth');
    expect(defenseTarget('NLA yoqish', 'x', terms)?.to).toBe('/mavzu/proto-rdp');
    expect(defenseTarget('SameSite cookie', 'csrf-cross-site-request-forgery', terms)).toBeNull();
    expect(defenseTarget('code signing nazorati', 'x', terms)?.to).toBe('/mavzu/crypt-sign');
  });
  it('mavzu o‘ziga havola bermaydi, noma’lum so‘z — null', () => {
    expect(defenseTarget('EDR', 'tl-edr', terms)).toBeNull();
    expect(defenseTarget('qqqq zzzz', 'x', terms)).toBeNull();
  });
  it('qoidalardagi barcha mavzu ID lari mavjud', () => {
    const ids = new Set(entries.map((e) => e.id));
    for (const [, id] of DEFENSE_RULES) expect(ids.has(id), id).toBe(true);
  });
  it('hujum mavzularidagi «Himoya» yorliqlarining kamida 85% havolaga ega', () => {
    let total = 0;
    let linked = 0;
    for (const e of entries) {
      for (const raw of (e.hi ?? '').split(';')) {
        const s = raw.trim().replace(/\.$/, '');
        if (!s) continue;
        total++;
        if (defenseTarget(s, e.id, terms)) linked++;
      }
    }
    expect(linked / total).toBeGreaterThanOrEqual(0.85);
  });
});

import { describe, expect, it } from 'vitest';
import { applyOverrides } from './overrides.mjs';
import { clean, entryId, kevToEntry, pickNew } from './scout.mjs';

const v = (over = {}) => ({
  cveID: 'CVE-2026-12345',
  vendorProject: 'Acme',
  product: 'Gateway',
  vulnerabilityName: 'Acme Gateway RCE',
  dateAdded: '2026-11-28',
  shortDescription: 'Acme Gateway allows <b>remote</b> code execution.',
  requiredAction: 'Apply updates per vendor instructions.',
  knownRansomwareCampaignUse: 'Known',
  ...over,
});

describe('scout', () => {
  it('HTML va boshqaruv belgilari tozalanadi, uzunlik cheklanadi', () => {
    expect(clean('<script>alert(1)</script> a\u0000b  "q"')).toBe("alert(1) a b 'q'");
    expect(clean('x'.repeat(600), 100)).toHaveLength(100);
  });
  it('yozuv overrides tekshiruvidan o‘tadi', () => {
    const e = kevToEntry(v());
    expect(e?.id).toBe('kev-cve-2026-12345');
    expect(e?.section).toBe('atk');
    expect(e?.oqi).toMatch(/ransomware/);
    expect(applyOverrides([], { version: 1, add: [e] })).toHaveLength(1);
    expect(JSON.stringify(e)).not.toContain('<b>');
  });
  it('yaroqsiz CVE id rad etiladi (id inyeksiyasi)', () => {
    expect(kevToEntry(v({ cveID: 'CVE-2026-1; rm -rf' }))).toBeNull();
    expect(kevToEntry(v({ cveID: '../../etc' }))).toBeNull();
    expect(kevToEntry(null)).toBeNull();
  });
  it('ransomware belgisi bo‘lmasa oqi yo‘q', () => {
    expect(kevToEntry(v({ knownRansomwareCampaignUse: 'Unknown' }))?.oqi).toBeUndefined();
  });
  it('pickNew: yangi, eskirmagan, skip dan tashqari, eng yangi birinchi, max', () => {
    const now = new Date('2026-12-01T00:00:00Z');
    const feed = [
      v({ cveID: 'CVE-2026-0001', dateAdded: '2026-11-20' }),
      v({ cveID: 'CVE-2026-0002', dateAdded: '2026-11-30' }),
      v({ cveID: 'CVE-2025-0003', dateAdded: '2025-01-01' }),
      v({ cveID: 'CVE-2026-0004', dateAdded: '2026-11-25' }),
    ];
    expect(pickNew(feed, { now }).map((e) => e.id)).toEqual(['kev-cve-2026-0002', 'kev-cve-2026-0004', 'kev-cve-2026-0001']);
    expect(pickNew(feed, { now, max: 1 })).toHaveLength(1);
    expect(pickNew(feed, { now, skip: new Set([entryId('CVE-2026-0002')]) }).map((e) => e.id)).not.toContain('kev-cve-2026-0002');
    expect(pickNew(undefined, { now })).toEqual([]);
  });
});

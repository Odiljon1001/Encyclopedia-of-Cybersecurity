import { describe, expect, it } from 'vitest';
import { FW_PACKETS, GAME_IDS, PHISH_ITEMS, VULN_ITEMS } from './games';
import { ALL_PRACTICE_IDS } from './practice';
import { byDiff } from '@/lib/difficulty';

describe('o‘yin ma’lumotlari', () => {
  it('7 ta noyob o‘yin va hammasi profil identifikatorlarida', () => {
    expect(GAME_IDS).toHaveLength(7);
    expect(new Set(GAME_IDS).size).toBe(7);
    for (const id of GAME_IDS) expect(ALL_PRACTICE_IDS.has(id), id).toBe(true);
  });
  it('zaiflik kodlarida zaif qator indeksi to‘g‘ri, id noyob', () => {
    expect(new Set(VULN_ITEMS.map((v) => v.id)).size).toBe(VULN_ITEMS.length);
    for (const v of VULN_ITEMS) {
      expect(v.bad, v.id).toBeGreaterThanOrEqual(0);
      expect(v.bad, v.id).toBeLessThan(v.lines.length);
      expect(v.fix.length, v.id).toBeGreaterThan(5);
    }
  });
  it('har qiyinlikda yetarli element bor', () => {
    for (const d of ['easy', 'medium', 'hard'] as const) {
      const vulnPool = byDiff(d, VULN_ITEMS.filter((v) => v.level <= 2).length, VULN_ITEMS.length, VULN_ITEMS.length);
      expect(vulnPool, d).toBeGreaterThanOrEqual(byDiff(d, 5, 6, 8));
      const fwPool = byDiff(d, FW_PACKETS.filter((p) => p.level === 1).length, FW_PACKETS.filter((p) => p.level <= 2).length, FW_PACKETS.length);
      expect(fwPool, d).toBeGreaterThanOrEqual(byDiff(d, 6, 8, 10));
      expect(PHISH_ITEMS.length, d).toBeGreaterThanOrEqual(byDiff(d, 6, 8, 10));
    }
  });
  it('firewall: ruxsat etilganlar qoidaga mos', () => {
    // Qoida: 80/443 hamma joydan; 22 faqat 10.0.0.5 dan veb-serverga; qolgani taqiqlanadi.
    for (const p of FW_PACKETS) {
      const m = /^(TCP|UDP|ICMP)\s*(\d+)?[^·]*·\s*([\d.]+)[^→]*→\s*(.+)$/.exec(p.text);
      expect(m, p.id).not.toBeNull();
      const [, proto, port, src, dst] = m ?? [];
      const toWeb = (dst ?? '').startsWith('veb-server');
      const expected = proto === 'TCP' && toWeb && (port === '80' || port === '443' || (port === '22' && src === '10.0.0.5'));
      expect(p.allow, p.id).toBe(expected);
    }
  });
});

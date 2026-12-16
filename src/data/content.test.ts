import { describe, expect, it } from 'vitest';
import { assertContent, categoriesOf, content, entries, glossary, labs, osiLayers } from './content';
import { SIMS } from './labSim';
import { SECTIONS, sectionBySlug } from './sections';

describe('kontent yaxlitligi', () => {
  it('ID lar yagona va bo‘limlar mavjud', () => {
    expect(new Set(entries.map((e) => e.id)).size).toBe(entries.length);
    for (const e of entries) expect(SECTIONS.some((s) => s.id === e.section), e.id).toBe(true);
  });
  it('hajm', () => {
    expect(entries.length).toBeGreaterThan(150);
    expect(glossary.length).toBeGreaterThan(100);
    expect(labs).toHaveLength(13);
    expect(osiLayers).toHaveLength(7);
  });
  it('har mashqning javobi variantlar ichida va izohi bor', () => {
    for (const l of labs) {
      expect(l.ans).toBeLessThan(l.opts.length);
      expect(l.why).toHaveLength(l.opts.length);
      expect(SIMS[l.sim], l.id).toBeDefined();
    }
  });
  it('slug orqali bo‘lim topiladi', () => {
    expect(sectionBySlug('hujumlar')?.id).toBe('atk');
    expect(sectionBySlug('yoq')).toBeUndefined();
  });
  it('buzilgan ma’lumotni aniq xato bilan rad etadi', () => {
    const dup = { ...content, entries: [...content.entries.slice(0, 1), ...content.entries.slice(0, 1)] };
    expect(() => assertContent(dup)).toThrow(/Dublikat/);
  });
});

describe('Protokollar bo‘limi', () => {
  it('protokollar: hammasida «oddiy tilda» izohi va mashhur nomlar bor', async () => {
    const { entriesOf, entryById } = await import('./content');
    const list = entriesOf('proto');
    expect(list.length).toBeGreaterThanOrEqual(18);
    for (const e of list) expect(e.odd && e.odd.length > 40, e.id).toBe(true);
    expect(entryById.get('proto-tcp')?.n).toMatch(/TCP/);
  });
  it('yangi kripto mavzular qo‘shilgan', async () => {
    const { entryById } = await import('./content');
    for (const id of ['crypt-prng', 'crypt-factor', 'crypt-eds']) expect(entryById.has(id), id).toBe(true);
  });
  it('har bir bo‘lim slugi va nomi mavjud', () => {
    expect(sectionBySlug('protokollar')?.id).toBe('proto');
  });
});

describe('Sun’iy intellekt xavfsizligi mavzulari', () => {
  const ids = ['biometric-acquisition', 'biometric-template-protection', 'ai-ethics-privacy-governance', 'prompt-injection-llm', 'shadow-ai-data-leakage', 'dlp-data-loss-prevention', 'owasp-llm-iso-42001'];
  it('7 ta mavzu mavjud, «O‘zingizni tekshiring» juftligi to‘g‘ri shaklda', () => {
    for (const id of ids) {
      const e = entries.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      if (e?.sv) expect(e.sv).toHaveLength(2);
    }
  });
  it('hujum mavzularining turi mavjud turlar ro‘yxatida', () => {
    for (const id of ['prompt-injection-llm', 'shadow-ai-data-leakage']) {
      const e = entries.find((x) => x.id === id);
      expect(e?.t && e.t in content.typeMeta, id).toBe(true);
    }
  });
});

describe('Kategoriyalar', () => {
  it('har bir mavzuning kategoriyasi o‘z bo‘limining ro‘yxatida bor (aks holda filtr va guruhlashda yo‘qoladi)', () => {
    for (const e of entries) if (e.section !== 'atk' && e.cat) expect(categoriesOf(e.section), `${e.id}: ${e.cat}`).toContain(e.cat);
  });
  it('2023–2026 yillar mavzulari (firewall, protokol, kripto, standart) mavjud', () => {
    for (const id of ['ai-powered-ngfw-ja4', 'fwaas-sase-sse', 'ebpf-cloud-native-firewall', 'waap-api-protection', 'ot-ics-industrial-firewall', 'tls13-pqc-hybrid-ech', 'quic-http3-protocol', 'encrypted-dns-doh-dot-doq', 'wireguard-masque-vpn', 'fido2-passkeys-oauth21', 'bgp-rpki-routing-security', 'nist-csf-2-0', 'nist-pqc-fips-203-204-205', 'iso-iec-27001-2022', 'iso-iec-42001-aims', 'pci-dss-v4', 'eu-nis2-dora', 'owasp-api-llm-top10']) {
      const e = entries.find((x) => x.id === id);
      expect(e, id).toBeDefined();
      expect(e?.sv, id).toHaveLength(2);
    }
  });
});

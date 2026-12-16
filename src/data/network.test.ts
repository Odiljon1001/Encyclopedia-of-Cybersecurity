import { describe, expect, it } from 'vitest';
import { entryById } from './content';
import { ARP_SECURITY, HEADER_ORDER, network, PROTOCOL_LINKS } from './network';

const core = (s: string | undefined): string => (s ?? '').replace(/\s*\(.*\)\s*$/, '');

describe('tarmoq ma’lumotlari', () => {
  it('hajm', () => {
    expect(network.tcpipLayers).toHaveLength(4);
    expect(network.encapsulationSteps).toHaveLength(5);
    expect(network.natHops).toHaveLength(3);
    expect(network.arpSteps).toHaveLength(4);
    expect(network.quizQuestions).toHaveLength(10);
    expect(ARP_SECURITY).toHaveLength(4);
  });
  it('har savolning javobi variantlar ichida va variantlar noyob', () => {
    for (const q of network.quizQuestions) {
      expect(q.answer).toBeGreaterThanOrEqual(0);
      expect(q.answer).toBeLessThan(q.options.length);
      expect(new Set(q.options).size).toBe(q.options.length);
      expect(q.explanation.length).toBeGreaterThan(10);
    }
  });
  it('inkapsulyatsiya bosqichlari ketma-ket va qatlamlar o‘sib boradi (5-bosqichdan tashqari)', () => {
    network.encapsulationSteps.forEach((s, i) => expect(s.step).toBe(i + 1));
    const lens = network.encapsulationSteps.slice(0, 4).map((s) => s.layers.length);
    expect(lens).toEqual([1, 2, 3, 5]);
  });
  it('sarlavha bloklari to‘liq', () => {
    for (const h of HEADER_ORDER) expect(network.headerDetails[h.key].fields.length).toBeGreaterThan(2);
    expect(network.headerDetails.ipv4.fields).toHaveLength(8);
  });
  it('NAT: IP faqat 2-bosqichda o‘zgaradi, TTL kamayadi', () => {
    const [h1, h2, h3] = network.natHops;
    expect(core(h1?.srcIpPort)).not.toBe(core(h2?.srcIpPort));
    expect(core(h2?.srcIpPort)).toBe(core(h3?.srcIpPort));
    expect(h1?.dstIpPort).toBe(h3?.dstIpPort);
    const ttl = network.natHops.map((h) => Number.parseInt(h.ttl, 10));
    expect(ttl[0]).toBeGreaterThan(ttl[1] as number);
    expect(ttl[1]).toBeGreaterThan(ttl[2] as number);
  });
  it('protokol havolalari mavjud mavzularga olib boradi', () => {
    for (const [name, id] of Object.entries(PROTOCOL_LINKS)) expect(entryById.has(id), name).toBe(true);
  });
});

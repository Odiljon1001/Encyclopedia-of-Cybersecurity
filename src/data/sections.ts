import type { SectionId } from '@/types';

export interface SectionDef {
  id: SectionId;
  slug: string;
  title: string;
  short: string;
  blurb: string;
  noun: string;
  icon: string;
  /** Bo‘lim ranglari (HSL tokenlar) uchun data-section qiymati */
  tone: string;
}

export const SECTIONS: readonly SectionDef[] = [
  { id: 'atk', slug: 'hujumlar', title: 'Hujumlar', short: 'Hujumlar', blurb: 'Mashhur kiberhujumlar: nima bo‘lgan, qanday ishlagan va qanday himoyalanish mumkin.', noun: 'hujum', icon: 'shield', tone: 'atk' },
  { id: 'crypt', slug: 'kriptografiya', title: 'Kriptografiya', short: 'Kripto', blurb: 'Shifrlash, xeshlash, imzo va protokollar: ma’lumotni qanday himoyalaymiz.', noun: 'mavzu', icon: 'key', tone: 'crypt' },
  { id: 'proto', slug: 'protokollar', title: 'Protokollar', short: 'Protokollar', blurb: 'TCP, DNS, HTTPS, ARP va boshqalar: oddiy tilda, hayotiy misollar bilan.', noun: 'protokol', icon: 'chain', tone: 'proto' },
  { id: 'fw', slug: 'firewall', title: 'Firewall', short: 'Firewall', blurb: 'Firewall turlari, qoidalar va amaliy sozlash.', noun: 'dars', icon: 'firewall', tone: 'fw' },
  { id: 'tl', slug: 'vositalar', title: 'Himoya vositalari', short: 'Vositalar', blurb: 'Kiberxavfsizlikda ishlatiladigan dasturlar, ularning g‘oyasi va maqsadi.', noun: 'vosita', icon: 'tools', tone: 'tl' },
  { id: 'fund', slug: 'asoslar', title: 'Asoslar', short: 'Asoslar', blurb: 'Boshlovchilar uchun poydevor: CIA, tarmoq, DNS, zaifliklar va hodisaga javob.', noun: 'mavzu', icon: 'book', tone: 'fund' },
  { id: 'std', slug: 'standartlar', title: 'Standartlar', short: 'Standartlar', blurb: 'Xalqaro standartlar, ramkalar va qonunlar.', noun: 'standart', icon: 'shield', tone: 'std' },
] as const;

export const sectionById = (id: SectionId): SectionDef => {
  const s = SECTIONS.find((x) => x.id === id);
  if (!s) throw new Error(`Noma’lum bo‘lim: ${id}`);
  return s;
};

export const sectionBySlug = (slug: string | undefined): SectionDef | undefined =>
  SECTIONS.find((x) => x.slug === slug);

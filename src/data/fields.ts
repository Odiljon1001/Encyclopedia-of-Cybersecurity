import type { Entry, SectionId } from '@/types';

export interface FieldDef {
  key: keyof Entry;
  label: string;
  /** "callout" — ajratilgan blok; "list" — nuqtali vergul bilan ajratilgan elementlar chip sifatida ko‘rsatiladi */
  kind?: 'text' | 'list' | 'callout';
}

const atk: FieldDef[] = [
  { key: 'tas', label: 'Tavsif' },
  { key: 'davr', label: 'Davr' },
  { key: 'kel', label: 'Kelib chiqishi' },
  { key: 'mua', label: 'Mualliflar' },
  { key: 'zai', label: 'Zaiflik' },
  { key: 'mex', label: 'Mexanizmi' },
  { key: 'oqi', label: 'Oqibati' },
  { key: 're', label: 'Real hodisa' },
  { key: 'hi', label: 'Himoya', kind: 'list' },
  { key: 'so', label: 'Solishtirish' },
];
const learn: FieldDef[] = [
  { key: 'odd', label: 'Oddiy tilda', kind: 'callout' },
  { key: 'kim', label: 'Kim / qachon' },
  { key: 'qat', label: 'Qatlam' },
  { key: 'qan', label: 'Qanday ishlaydi' },
  { key: 'qay', label: 'Qayerda ishlatiladi' },
  { key: 'afz', label: 'Afzalliklari' },
  { key: 'kam', label: 'Kamchiliklari' },
  { key: 'mis', label: 'Misol' },
];
const proto: FieldDef[] = learn;
const tl: FieldDef[] = [
  { key: 'kim', label: 'Muallif' },
  { key: 'g', label: 'G‘oya' },
  { key: 'm', label: 'Maqsad' },
  { key: 'fo', label: 'Kimlar uchun' },
  { key: 'es', label: 'Eslatma' },
];

export const FIELDS: Record<SectionId, FieldDef[]> = {
  atk,
  crypt: learn,
  proto,
  fw: learn,
  fund: learn,
  std: learn,
  tl,
};

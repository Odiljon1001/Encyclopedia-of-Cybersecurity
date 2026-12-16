export type SectionId = 'atk' | 'crypt' | 'proto' | 'fw' | 'tl' | 'fund' | 'std';

/** Barcha bo‘limlar uchun umumiy mavzu yozuvi. Maydonlarning bir qismi faqat ma’lum bo‘limlarda bor. */
export interface Entry {
  id: string;
  section: SectionId;
  n: string;
  yr: string;
  /** Yilning son ko‘rinishi (saralash uchun), noma’lum bo‘lsa 0 */
  y: number;
  ta: string;
  tl?: string;
  cat?: string;
  kim?: string;
  // Hujumlar
  L?: string;
  t?: string;
  davr?: string;
  tas?: string;
  kel?: string;
  mua?: string;
  zai?: string;
  mex?: string;
  oqi?: string;
  re?: string;
  hi?: string;
  so?: string;
  key?: string;
  ma?: string[];
  // Firewall / kripto / asoslar / standartlar
  qat?: string;
  qan?: string;
  qay?: string;
  afz?: string;
  kam?: string;
  mis?: string;
  /** «Oddiy tilda»: analogiya bilan tushuntirish (Protokollar bo‘limi) */
  odd?: string;
  sv?: [string, string];
  // Vositalar
  g?: string;
  m?: string;
  fo?: string;
  es?: string;
  logo?: string;
}

export interface GlossaryItem {
  a: string;
  d: string;
}

export interface LabDef {
  id: string;
  t: string;
  sim: string;
  lvl?: string;
  scene: string;
  q: string;
  opts: string[];
  ans: number;
  why: string[];
  exp: string;
  hint?: string;
}

export interface MetaInfo {
  i: string;
  h: number;
  d: string;
}

export interface OsiProtocol {
  name: string;
  port: string;
  desc: string;
}

export interface OsiLayer {
  l: number;
  name: string;
  color: string;
  pduName: string;
  desc: string;
  task: string;
  example: string;
  adds: string;
  protocols: OsiProtocol[];
}

export interface Level {
  lvl: number;
  name: string;
  xp: number;
}

export interface Profile {
  login: string;
  fio: string;
  yonalish: string;
  kurs: string;
  salt: string;
  hash: string;
  xp: number;
  read: string[];
  labs: string[];
  createdAt: string;
}

export type PublicProfile = Omit<Profile, 'salt' | 'hash'>;

export type Result<T> = { ok: true; value: T } | { ok: false; error: string; field?: string };

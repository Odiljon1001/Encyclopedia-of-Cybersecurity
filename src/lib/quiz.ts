import type { Entry } from '@/types';
import type { NetQuestion } from '@/data/network';
import type { PortInfo } from '@/data/ports';
import { shuffle } from './shuffle';

export type QuizTopicId = 'protokollar' | 'firewall' | 'hujumlar' | 'osi' | 'kripto' | 'asboblar' | 'standartlar';

export interface QuizTopic {
  id: QuizTopicId;
  label: string;
  blurb: string;
}

export const QUIZ_TOPICS: readonly QuizTopic[] = [
  { id: 'protokollar', label: 'Protokollar', blurb: 'TCP, DNS, HTTPS, ARP va boshqalar.' },
  { id: 'firewall', label: 'Firewall', blurb: 'Turlari, qoidalari va sozlash.' },
  { id: 'hujumlar', label: 'Hujumlar', blurb: 'Ta’rifga qarab hujumni toping.' },
  { id: 'osi', label: 'OSI / TCP-IP va portlar', blurb: 'Qatlamlar, inkapsulyatsiya va port raqamlari.' },
  { id: 'kripto', label: 'Kriptografiya', blurb: 'Shifrlash, xesh, imzo va kalitlar.' },
  { id: 'asboblar', label: 'Asboblar', blurb: 'Wireshark, Nmap, SIEM, EDR va boshqa vositalar nima qiladi.' },
  { id: 'standartlar', label: 'Standartlar', blurb: 'ISO 27001, NIST va boshqa me’yoriy hujjatlar.' },
];

export interface QuizQuestion {
  q: string;
  options: string[];
  /** To‘g‘ri variant indeksi (options ichida) */
  answer: number;
  explanation?: string;
  /** Savol tegishli mavzu: natijada havola sifatida ko‘rsatiladi */
  entryId?: string;
}

export const QUIZ_LENGTH = 10;

function withOptions(q: string, correct: string, wrong: readonly string[], rng: () => number, extra: Partial<QuizQuestion> = {}): QuizQuestion {
  const options = shuffle([correct, ...wrong], rng);
  return { q, options, answer: options.indexOf(correct), ...extra };
}

/** Bo‘limdagi «sv» (savol-javob) juftliklaridan: noto‘g‘ri variantlar shu bo‘limning boshqa javoblaridan. */
export function fromQa(list: readonly Entry[], rng: () => number = Math.random): QuizQuestion[] {
  const qa = list.filter((e): e is Entry & { sv: [string, string] } => Array.isArray(e.sv) && !!e.sv[0] && !!e.sv[1]);
  return qa.flatMap((e) => {
    const pool = [...new Set(qa.filter((o) => o.id !== e.id && o.sv[1] !== e.sv[1]).map((o) => o.sv[1]))];
    if (pool.length < 3) return [];
    return [withOptions(e.sv[0], e.sv[1], shuffle(pool, rng).slice(0, 3), rng, { explanation: e.n, entryId: e.id })];
  });
}

/** Hujumlar: ta’rif bo‘yicha hujum nomini topish. */
export function fromAttacks(list: readonly Entry[], rng: () => number = Math.random): QuizQuestion[] {
  const names = [...new Set(list.map((e) => e.n))];
  return list.flatMap((e) => {
    const wrong = shuffle(names.filter((n) => n !== e.n), rng).slice(0, 3);
    if (wrong.length < 3) return [];
    return [withOptions(`Bu ta’rif qaysi hujumga tegishli?\n«${e.ta}»`, e.n, wrong, rng, { entryId: e.id })];
  });
}

export const MODULE_TEST_LENGTH = 8;
/** Modul testi uchun kamida shuncha savol bo‘lishi kerak (aks holda test mazmunsiz). */
export const MODULE_TEST_MIN = 5;

/**
 * Modul testi savollari: FAQAT modulning o‘z mavzularidan (entryId bo‘yicha filtrlanadi),
 * noto‘g‘ri variantlar esa shu bo‘limning boshqa javoblaridan olinadi.
 */
export function moduleQuestions(topicIds: readonly string[], all: readonly Entry[], rng: () => number = Math.random): QuizQuestion[] {
  const ids = new Set(topicIds);
  const sections = new Set(all.filter((e) => ids.has(e.id)).map((e) => e.section));
  return [...sections].flatMap((sec) => {
    const list = all.filter((e) => e.section === sec);
    const pool = sec === 'atk' ? fromAttacks(list, rng) : fromQa(list, rng);
    return pool.filter((q) => q.entryId !== undefined && ids.has(q.entryId));
  });
}

/** Port raqami bo‘yicha savollar (bitta raqamli portlar). */
export function fromPorts(ports: readonly PortInfo[], rng: () => number = Math.random): QuizQuestion[] {
  const single = ports.filter((p) => /^\d+$/.test(p.port));
  const nums = [...new Set(single.map((p) => p.port))];
  return single.map((p) => {
    const wrong = shuffle(nums.filter((n) => n !== p.port), rng).slice(0, 3);
    return withOptions(`«${p.name}» odatda qaysi portda ishlaydi?`, p.port, wrong, rng, { explanation: p.use });
  });
}

export function fromNet(list: readonly NetQuestion[]): QuizQuestion[] {
  return list.map((q) => ({ q: q.q, options: [...q.options], answer: q.answer, explanation: q.explanation }));
}

/** Savollar to‘plamidan tasodifiy `count` ta (qaytarilmasdan). Variantlar tartibi har safar boshqacha. */
export function pickQuestions(pool: readonly QuizQuestion[], count = QUIZ_LENGTH, rng: () => number = Math.random): QuizQuestion[] {
  return shuffle(pool, rng).slice(0, count).map((q) => {
    const options = shuffle(q.options, rng);
    return { ...q, options, answer: options.indexOf(q.options[q.answer] as string) };
  });
}

import type { Level } from '@/types';

export const LEVELS: readonly Level[] = [
  { lvl: 1, name: 'Newbie', xp: 0 },
  { lvl: 2, name: 'Learner', xp: 150 },
  { lvl: 3, name: 'Practitioner', xp: 500 },
  { lvl: 4, name: 'Cyber Defender', xp: 1000 },
  { lvl: 5, name: 'Cyber Specialist', xp: 1700 },
] as const;

/** Mavzu o‘qish oson, shuning uchun kam; mashq/o‘yin ko‘proq beradi. Hammasi birga ≈ 2450 XP. */
export const XP_READ = 5;
export const XP_LAB = 30;

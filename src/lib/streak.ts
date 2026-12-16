/** Ketma-ket to‘g‘ri javoblar («seriya») va ochko ko‘paytirgichi. XP ga tegmaydi. */

export const BASE_POINTS = 10;

export function multiplierFor(streak: number): 1 | 1.5 | 2 {
  if (streak >= 6) return 2;
  if (streak >= 3) return 1.5;
  return 1;
}

export interface AnswerOutcome {
  readonly streak: number;
  readonly multiplier: 1 | 1.5 | 2;
  /** Shu javob uchun ochko (noto‘g‘ri javobda 0) */
  readonly points: number;
  /** Ko‘paytirgich shu javob bilan oshdi */
  readonly combo: boolean;
}

export function nextOutcome(prevStreak: number, correct: boolean): AnswerOutcome {
  if (!correct) return { streak: 0, multiplier: 1, points: 0, combo: false };
  const streak = prevStreak + 1;
  const multiplier = multiplierFor(streak);
  return { streak, multiplier, points: Math.round(BASE_POINTS * multiplier), combo: multiplier > multiplierFor(prevStreak) };
}

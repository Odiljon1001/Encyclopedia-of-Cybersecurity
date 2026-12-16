import raw from './codeLibrary.generated.json';
import { CODE_NOTES, EXTRA_CODE } from './codeExtra';

export interface CodeSample {
  id: string;
  lang: string;
  title: string;
  desc: string;
  code: string;
  /** Nima uchun kerak */
  why?: string;
  /** Noto‘g‘ri ishlatilsa qanday oqibat bo‘ladi */
  warn?: string;
}

const base = (raw as CodeSample[]).map((c) => ({ ...c, ...(CODE_NOTES[c.id] ?? {}) }));
export const codeLibrary: CodeSample[] = [...base, ...EXTRA_CODE];

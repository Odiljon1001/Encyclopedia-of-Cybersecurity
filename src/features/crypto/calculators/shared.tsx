import type { ReactNode } from 'react';
import { InputField } from '@/components/ui/Field';
import { parseBig } from '@/lib/cryptoMath';

export function Output({ children, label = 'Natija' }: { children: ReactNode; label?: string }) {
  return (
    <div
      role="region"
      aria-label={label}
      aria-live="polite"
      className="mt-4 whitespace-pre-wrap break-words rounded-md border border-line bg-surface-2 p-3 font-mono text-xs leading-relaxed sm:text-sm"
    >
      {children}
    </div>
  );
}

export function ErrorLine({ children }: { children: ReactNode }) {
  return (
    <p role="alert" className="mt-4 rounded-md bg-bad-soft p-3 text-sm text-bad">
      {children}
    </p>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className="grid gap-3 sm:grid-cols-2">{children}</div>;
}

interface BigFieldProps {
  label: string;
  value: string;
  onChange: (v: string) => void;
  hint?: string;
}

/** Butun son maydoni: noto‘g‘ri kiritilsa, inline xato ko‘rsatadi. */
export function BigField({ label, value, onChange, hint }: BigFieldProps) {
  const invalid = value.trim() !== '' && parseBig(value) === null;
  return (
    <InputField
      label={label}
      value={value}
      inputMode="numeric"
      autoComplete="off"
      maxLength={44}
      hint={hint}
      error={invalid ? 'Faqat butun son kiriting.' : undefined}
      onChange={(e) => onChange(e.target.value)}
    />
  );
}

/** Ko‘p maydonni bir martada son qilib oladi; biror biri noto‘g‘ri bo‘lsa null. */
export function parseAll<T extends readonly string[]>(values: T): { [K in keyof T]: bigint } | null {
  const out: bigint[] = [];
  for (const v of values) {
    const n = parseBig(v);
    if (n === null) return null;
    out.push(n);
  }
  return out as unknown as { [K in keyof T]: bigint };
}

import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

const ITEMS = [
  { to: '/oyin', label: 'O‘yinlar' },
  { to: '/amaliyot', label: 'Vaziyatli mashqlar' },
  { to: '/kripto', label: 'Kripto laboratoriyalar' },
  { to: '/hodisa', label: 'Hodisalar' },
  { to: '/kod', label: 'Kod namunalari' },
] as const;

/** Amaliy bo‘limlar orasida tez o‘tish. */
export function PracticeNav() {
  return (
    <nav aria-label="Amaliy bo‘limlar" className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
      {ITEMS.map((i) => (
        <NavLink
          key={i.to}
          to={i.to}
          end
          className={({ isActive }) =>
            cn('flex min-h-11 shrink-0 items-center rounded-full border px-4 text-sm', isActive ? 'border-accent bg-accent-soft font-medium text-accent' : 'border-line bg-surface text-muted hover:text-fg')
          }
        >
          {i.label}
        </NavLink>
      ))}
    </nav>
  );
}

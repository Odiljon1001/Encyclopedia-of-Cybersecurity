import { Search } from 'lucide-react';
import { useEffect, useId, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Dialog } from '@/components/ui/Dialog';
import { searchIndex as allItems } from '@/data/searchIndex';
import { KIND_LABEL, searchIndex } from '@/lib/globalSearch';
import { cn } from '@/lib/utils';
import { usePaletteStore } from '@/store/palette';

/** Global qidiruv (Ctrl/Cmd+K). Combobox/listbox: ↑ ↓ Enter, Esc yopadi. */
export function CommandPalette() {
  const open = usePaletteStore((s) => s.open);
  const setOpen = usePaletteStore((s) => s.setOpen);
  const toggle = usePaletteStore((s) => s.toggle);
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggle();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggle]);

  useEffect(() => {
    if (!open) {
      setQuery('');
      setActive(0);
    }
  }, [open]);

  const results = useMemo(() => searchIndex(allItems, query), [query]);
  const go = (i: number) => {
    const hit = results[i];
    if (!hit) return;
    setOpen(false);
    navigate(hit.to);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActive((a) => Math.min(a + 1, Math.max(results.length - 1, 0)));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActive((a) => Math.max(a - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      go(active);
    }
  };

  const optId = (i: number) => `${listId}-o${i}`;

  return (
    <Dialog
      open={open}
      onOpenChange={setOpen}
      title="Qidiruv"
      description="Mavzu, atama, mashq yoki sahifa nomini yozing."
      className="top-[10dvh] max-w-xl translate-y-0"
    >
      <div className="relative">
        <Search aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          role="combobox"
          aria-expanded={results.length > 0}
          aria-controls={listId}
          aria-activedescendant={results.length > 0 ? optId(active) : undefined}
          aria-autocomplete="list"
          aria-label="Qidiruv so‘rovi"
          type="text"
          autoComplete="off"
          maxLength={60}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setActive(0);
          }}
          onKeyDown={onKeyDown}
          placeholder="Masalan: RSA, ransomware, NAT…"
          className="min-h-11 w-full rounded-md border border-line bg-surface pl-9 pr-3 text-base placeholder:text-muted sm:text-sm"
        />
      </div>
      <p role="status" aria-live="polite" className="mt-2 text-xs text-muted">
        {query.trim() ? `${results.length} ta natija` : 'Yozishni boshlang. Ctrl+K bilan istalgan joydan ochiladi.'}
      </p>
      <ul id={listId} role="listbox" aria-label="Natijalar" className="mt-2 max-h-[50dvh] overflow-y-auto">
        {results.map((r, i) => (
          // Klaviatura bilan boshqarish kiritish maydonida (ARIA combobox): ↑/↓/Enter; sichqoncha — qo‘shimcha usul
          // eslint-disable-next-line jsx-a11y/click-events-have-key-events
          <li
            key={`${r.kind}-${r.to}-${r.title}`}
            id={optId(i)}
            role="option"
            aria-selected={i === active}
            onMouseEnter={() => setActive(i)}
            onClick={() => go(i)}
            className={cn('flex min-h-11 cursor-pointer items-center gap-3 rounded-md px-3 py-2', i === active && 'bg-accent-soft')}
          >
            <span className="w-16 shrink-0 text-xs font-medium text-accent">{KIND_LABEL[r.kind]}</span>
            <span className="min-w-0">
              <span className="block truncate font-medium">{r.title}</span>
              <span className="block truncate text-xs text-muted">{r.sub}</span>
            </span>
          </li>
        ))}
      </ul>
    </Dialog>
  );
}

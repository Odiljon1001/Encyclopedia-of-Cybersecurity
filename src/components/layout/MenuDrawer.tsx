import * as RD from '@radix-ui/react-dialog';
import { Home, ShieldCheck, X } from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import { NAV_GROUPS } from './nav';
import { Icon } from '@/components/common/icons';
import { cn } from '@/lib/utils';
import { useUnreadChanges } from '@/store/changelogSeen';
import { useMenuStore } from '@/store/menu';

const item = 'flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors';

/** Chapdan ochiladigan menyu: barcha bo‘limlar. Fokus tuzog‘i va Escape Radix'dan. */
export function MenuDrawer() {
  const open = useMenuStore((s) => s.open);
  const setOpen = useMenuStore((s) => s.setOpen);
  const close = () => setOpen(false);
  const unread = useUnreadChanges();

  return (
    <RD.Root open={open} onOpenChange={setOpen}>
      <RD.Portal>
        <RD.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/50 backdrop-blur-sm" />
        <RD.Content className="fixed inset-y-0 left-0 z-50 flex w-[min(22rem,88vw)] animate-slide-in-left flex-col border-r border-line bg-surface shadow-pop">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-line px-4">
            <RD.Title asChild>
              <Link to="/" onClick={close} className="flex items-center gap-2 font-semibold">
                <ShieldCheck aria-hidden="true" className="h-6 w-6 text-accent" />
                Menyu
              </Link>
            </RD.Title>
            <RD.Description className="sr-only">Saytning barcha bo‘limlari</RD.Description>
            <RD.Close aria-label="Menyuni yopish" className="flex h-11 w-11 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-fg">
              <X aria-hidden="true" className="h-5 w-5" />
            </RD.Close>
          </div>
          <nav aria-label="Asosiy menyu" className="flex-1 space-y-5 overflow-y-auto p-3">
            <NavLink
              to="/"
              end
              onClick={close}
              className={({ isActive }) => cn(item, isActive ? 'bg-accent-soft font-medium text-accent' : 'hover:bg-surface-2')}
            >
              <Home aria-hidden="true" className="h-4 w-4" /> Bosh sahifa
            </NavLink>
            {NAV_GROUPS.map((g) => (
              <section key={g.title} aria-label={g.title}>
                <h2 className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted">{g.title}</h2>
                <ul className="space-y-0.5">
                  {g.items.map((n) => (
                    <li key={n.to}>
                      <NavLink
                        to={n.to}
                        onClick={close}
                        className={({ isActive }) => cn(item, isActive ? 'bg-accent-soft font-medium text-accent' : 'hover:bg-surface-2')}
                      >
                        <Icon name={n.icon} className="h-4 w-4" />
                        {n.label}
                        {n.to === '/yangiliklar' && unread > 0 ? <span className="ml-auto rounded-full bg-bad px-2 py-0.5 text-xs font-bold text-accent-fg">{unread > 9 ? '9+' : unread}</span> : null}
                      </NavLink>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </nav>
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}

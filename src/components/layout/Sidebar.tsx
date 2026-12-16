import { Home, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import type { ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { NAV_GROUPS } from './nav';
import { Icon } from '@/components/common/icons';
import { cn } from '@/lib/utils';
import { useUnreadChanges } from '@/store/changelogSeen';
import { useSidebarStore } from '@/store/sidebar';

interface LinkProps {
  to: string;
  label: string;
  collapsed: boolean;
  end?: boolean;
  badge?: number;
  children: ReactNode;
}

function SideLink({ to, label, collapsed, end, badge = 0, children }: LinkProps) {
  // Yig‘ilgan holatda maslahat — brauzerning `title` tooltipi: aylantiriladigan (overflow) panel CSS-tooltipni kesib yuborar edi
  return (
    <NavLink
      to={to}
      end={end}
      aria-label={collapsed ? (badge > 0 ? `${label} (${badge} ta yangilik)` : label) : undefined}
      title={collapsed ? label : undefined}
      className={({ isActive }) =>
        cn(
          'relative flex min-h-11 items-center gap-3 rounded-md px-3 text-sm transition-colors motion-reduce:transition-none',
          collapsed && 'justify-center px-0',
          isActive ? 'bg-accent-soft font-medium text-accent' : 'text-fg hover:bg-surface-2',
        )
      }
    >
      {children}
      {collapsed ? null : <span className="truncate">{label}</span>}
      {badge > 0 ? (
        <span
          className={cn('rounded-full bg-bad px-2 py-0.5 text-xs font-bold text-accent-fg', collapsed ? 'absolute right-1 top-1 px-1.5' : 'ml-auto')}
        >
          {badge > 9 ? '9+' : badge}
          <span className="sr-only"> ta yangilik</span>
        </span>
      ) : null}
    </NavLink>
  );
}

/** Doimiy chap panel (faqat desktop). Havolalar `NAV_GROUPS` dan olinadi — alohida ro‘yxat yo‘q. */
export function Sidebar() {
  const collapsed = useSidebarStore((s) => s.collapsed);
  const toggle = useSidebarStore((s) => s.toggle);
  const unread = useUnreadChanges();

  return (
    <aside
      data-collapsed={collapsed}
      className={cn(
        'sticky top-[68px] hidden h-[calc(100dvh-68px)] shrink-0 flex-col border-r border-line bg-surface transition-[width] duration-200 motion-reduce:transition-none lg:flex print:hidden',
        collapsed ? 'w-[4.5rem]' : 'w-64',
      )}
    >
      <nav aria-label="Yon panel" className="flex-1 space-y-4 overflow-y-auto overflow-x-hidden p-3">
        <SideLink to="/" end label="Bosh sahifa" collapsed={collapsed}>
          <Home aria-hidden="true" className="h-4 w-4 shrink-0" />
        </SideLink>
        {NAV_GROUPS.map((g) => (
          <section key={g.title} aria-label={g.title}>
            {collapsed ? (
              <div aria-hidden="true" className="mx-3 mb-2 border-t border-line" />
            ) : (
              <h2 className="mb-1 px-3 text-xs font-semibold uppercase tracking-wider text-muted">{g.title}</h2>
            )}
            <ul className="space-y-0.5">
              {g.items.map((n) => (
                <li key={n.to}>
                  <SideLink to={n.to} label={n.label} collapsed={collapsed} badge={n.to === '/yangiliklar' ? unread : 0}>
                    <Icon name={n.icon} className="h-4 w-4 shrink-0" />
                  </SideLink>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </nav>
      <div className="border-t border-line p-3">
        <button
          type="button"
          onClick={toggle}
          aria-expanded={!collapsed}
          aria-label={collapsed ? 'Yon panelni yoyish' : 'Yon panelni yig‘ish'}
          className={cn('flex min-h-11 w-full items-center gap-3 rounded-md px-3 text-sm text-muted hover:bg-surface-2 hover:text-fg', collapsed && 'justify-center px-0')}
        >
          {collapsed ? <PanelLeftOpen aria-hidden="true" className="h-4 w-4" /> : <PanelLeftClose aria-hidden="true" className="h-4 w-4" />}
          {collapsed ? null : 'Yig‘ish'}
        </button>
      </div>
    </aside>
  );
}

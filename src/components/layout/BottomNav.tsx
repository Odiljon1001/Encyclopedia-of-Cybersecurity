import { BookOpen, FlaskConical, Home, LayoutGrid, User } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useMenuStore } from '@/store/menu';

const base = 'flex min-h-14 flex-1 flex-col items-center justify-center gap-0.5 text-xs';

export function BottomNav() {
  const setOpen = useMenuStore((s) => s.setOpen);
  const link = ({ isActive }: { isActive: boolean }) => cn(base, isActive ? 'font-medium text-accent' : 'text-muted');
  return (
    <>
      <nav aria-label="Mobil navigatsiya" className="fixed inset-x-0 bottom-0 z-40 flex border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] lg:hidden">
        <NavLink to="/" end className={link}>
          <Home aria-hidden="true" className="h-5 w-5" />
          Bosh
        </NavLink>
        <button type="button" onClick={() => setOpen(true)} className={cn(base, 'text-muted')} aria-haspopup="dialog">
          <LayoutGrid aria-hidden="true" className="h-5 w-5" />
          Bo‘limlar
        </button>
        <NavLink to="/amaliyot" className={link}>
          <FlaskConical aria-hidden="true" className="h-5 w-5" />
          Amaliyot
        </NavLink>
        <NavLink to="/lugat" className={link}>
          <BookOpen aria-hidden="true" className="h-5 w-5" />
          Lug‘at
        </NavLink>
        <NavLink to="/profil" className={link}>
          <User aria-hidden="true" className="h-5 w-5" />
          Profil
        </NavLink>
      </nav>
    </>
  );
}

import { Bookmark, Menu, Moon, Search, ShieldCheck, Sun, UserRound, Zap } from 'lucide-react';
import { Suspense, useEffect } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { Footer } from './Footer';
import { BottomNav } from './BottomNav';
import { ReturnToTrackBar } from './ReturnToTrackBar';
import { StudentHud } from './StudentHud';
import { MenuDrawer } from './MenuDrawer';
import { Sidebar } from './Sidebar';
import { CommandPalette } from '@/components/common/CommandPalette';
import { ErrorBoundary } from '@/components/common/ErrorBoundary';
import { LevelUpDialog } from '@/components/common/LevelUpDialog';
import { PageSkeleton } from '@/components/ui/Skeleton';
import { Toaster } from '@/components/ui/Toaster';
import { useUnreadChanges } from '@/store/changelogSeen';
import { useMenuStore } from '@/store/menu';
import { usePaletteStore } from '@/store/palette';
import { useModuleReports } from '@/features/reports/useModuleReports';
import { useStreakStore } from '@/store/streak';
import { multiplierFor } from '@/lib/streak';
import { useThemeStore } from '@/store/theme';
import { useAuthStore } from '@/store/auth';
import { DESKTOP_QUERY, useMediaQuery } from '@/hooks/useMediaQuery';

export function AppShell() {
  const { pathname, hash } = useLocation();

  // Yangi sahifa har doim tepadan boshlansin (#havola bo‘lsa, sahifaning o‘zi o‘sha joyga o‘tadi)
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);
  const theme = useThemeStore((s) => s.theme);
  const toggle = useThemeStore((s) => s.toggle);
  const openMenu = useMenuStore((s) => s.setOpen);
  useModuleReports();
  const streak = useStreakStore((s) => s.streak);
  const unread = useUnreadChanges();
  const openPalette = usePaletteStore((s) => s.setOpen);
  const user = useAuthStore((s) => s.user);
  const desktop = useMediaQuery(DESKTOP_QUERY);
  const menuOpen = useMenuStore((s) => s.open);

  // Oyna kengaytirilib doimiy panel chiqsa, ochiq qolgan burger menyu yopiladi
  useEffect(() => {
    if (desktop && menuOpen) openMenu(false);
  }, [desktop, menuOpen, openMenu]);

  return (
    <div className="min-h-dvh pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0 print:pb-0">
      <a
        href="#main"
        onClick={(e) => {
          // HashRouter: oddiy #main havolasi marshrutni buzadi (404) — fokusni qo‘lda beramiz
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[70] focus:rounded-md focus:bg-accent focus:px-4 focus:py-2 focus:text-accent-fg"
      >
        Asosiy mazmunga o‘tish
      </a>
      <header className="sticky top-0 z-40 border-b border-line bg-surface/90 backdrop-blur print:hidden">
        <div className="mx-auto flex h-16 w-full max-w-[100rem] items-center gap-2 px-4 lg:px-6">
          {desktop ? null : (
            <button
              type="button"
              onClick={() => openMenu(true)}
              aria-label={unread > 0 ? `Menyuni ochish (${unread} ta yangilik)` : 'Menyuni ochish'}
              aria-haspopup="dialog"
              className="relative flex h-11 w-11 items-center justify-center rounded-md text-fg hover:bg-surface-2"
            >
              <Menu aria-hidden="true" className="h-6 w-6" />
              {unread > 0 ? <span aria-hidden="true" className="absolute right-1.5 top-1.5 h-2.5 w-2.5 rounded-full bg-bad ring-2 ring-surface" /> : null}
            </button>
          )}
          <Link to="/" className="flex min-h-11 items-center gap-2 rounded-md pr-2 font-semibold">
            <ShieldCheck aria-hidden="true" className="h-6 w-6 text-accent" />
            <span className="sr-only min-[400px]:not-sr-only min-[400px]:whitespace-nowrap min-[400px]:text-sm sm:hidden">Kiber ensiklopediya</span>
            <span className="hidden whitespace-nowrap sm:inline">Kiberxavfsizlik ensiklopediyasi</span>
          </Link>
          <div className="ml-auto flex items-center gap-1">
            <StudentHud />
            {streak >= 2 ? (
              <span role="status" aria-label={`Ketma-ket to‘g‘ri javoblar: ${streak}, ko‘paytirgich x${multiplierFor(streak)}`} className="flex min-h-11 items-center gap-1 rounded-md bg-warn-soft px-2 text-sm font-bold text-warn">
                <Zap aria-hidden="true" className="h-4 w-4" /> {streak}
                {multiplierFor(streak) > 1 ? <span className="text-xs">x{multiplierFor(streak)}</span> : null}
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => openPalette(true)}
              aria-label="Qidiruv (Ctrl+K)"
              aria-haspopup="dialog"
              className="flex h-11 w-11 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-fg xl:w-64 xl:justify-start xl:gap-2 xl:border xl:border-line xl:bg-surface-2 xl:px-3"
            >
              <Search aria-hidden="true" className="h-5 w-5 shrink-0" />
              <span aria-hidden="true" className="hidden text-sm xl:inline">Qidirish</span>
              <kbd aria-hidden="true" className="ml-auto hidden rounded border border-line px-1.5 text-xs xl:inline">Ctrl K</kbd>
            </button>
            <Link
              to="/saqlangan"
              aria-label="Saqlangan mavzular"
              // 360–639px: joy yetmaydi (XP, seriya, qidiruv, tema) — «Saqlangan» menyuda mavjud
              className="hidden h-11 w-11 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-fg sm:flex"
            >
              <Bookmark aria-hidden="true" className="h-5 w-5" />
            </Link>
            <button
              type="button"
              onClick={toggle}
              aria-label={theme === 'dark' ? 'Yorug‘ rejimga o‘tish' : 'Qorong‘i rejimga o‘tish'}
              className="flex h-11 w-11 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-fg"
            >
              {theme === 'dark' ? <Sun aria-hidden="true" className="h-5 w-5" /> : <Moon aria-hidden="true" className="h-5 w-5" />}
            </button>
            {user ? null : (
              <Link
                to="/profil"
                aria-label="Kirish yoki ro‘yxatdan o‘tish"
                className="flex min-h-11 items-center gap-1.5 rounded-md px-2 text-sm font-medium text-accent hover:bg-accent-soft"
              >
                <UserRound aria-hidden="true" className="h-5 w-5" />
                <span aria-hidden="true" className="hidden sm:inline">Kirish</span>
              </Link>
            )}
          </div>
        </div>
        <div aria-hidden="true" className="rainbow-bar" />
      </header>

      <div className="lg:flex">
        {desktop ? <Sidebar /> : null}
        <div className="min-w-0 flex-1">
          <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 py-6 outline-none lg:px-8">
            <ErrorBoundary resetKey={pathname}>
              <Suspense fallback={<PageSkeleton />}>
                <ReturnToTrackBar />
                <Outlet />
              </Suspense>
            </ErrorBoundary>
          </main>

          <Footer />
        </div>
      </div>
      <div className="print:hidden">
        <BottomNav />
        <Toaster />
      </div>
      <MenuDrawer />
      <CommandPalette />
      <LevelUpDialog />
    </div>
  );
}

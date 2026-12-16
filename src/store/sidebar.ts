import { create } from 'zustand';
import { browserKV } from '@/lib/storage';

export const SIDEBAR_KEY = 'enc.sidebar.v1';
/** Shu kenglikdan tor ekranda (1024–1279px) panel birinchi kirishda yig‘ilgan: kontentga joy qoladi. */
export const SIDEBAR_WIDE_PX = 1280;

/** Saqlangan tanlov bo‘lsa — o‘sha; bo‘lmasa kenglikka qarab. */
export function initialCollapsed(saved: string | null, width: number): boolean {
  if (saved === 'collapsed') return true;
  if (saved === 'open') return false;
  return width < SIDEBAR_WIDE_PX;
}

interface SidebarState {
  collapsed: boolean;
  toggle: () => void;
}

/** Desktop yon panelining yig‘ilgan/yoyilgan holati (brauzerda eslab qolinadi). */
export const useSidebarStore = create<SidebarState>((set, get) => ({
  collapsed: initialCollapsed(browserKV.get(SIDEBAR_KEY), typeof window === 'undefined' ? SIDEBAR_WIDE_PX : window.innerWidth),
  toggle: () => {
    const collapsed = !get().collapsed;
    browserKV.set(SIDEBAR_KEY, collapsed ? 'collapsed' : 'open');
    set({ collapsed });
  },
}));

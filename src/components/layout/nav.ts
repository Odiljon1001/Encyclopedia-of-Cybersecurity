import { SECTIONS } from '@/data/sections';

export interface NavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
}

export const SECTION_NAV: NavItem[] = SECTIONS.map((s) => ({
  to: `/bolim/${s.slug}`,
  label: s.short,
  icon: s.icon,
}));

export interface NavGroup {
  title: string;
  items: NavItem[];
}

/** Burger menyu va footer uchun yagona manba */
export const NAV_GROUPS: NavGroup[] = [
  { title: 'Bo‘limlar', items: SECTION_NAV },
  {
    title: 'Amaliyot',
    items: [
      { to: '/osi', label: 'OSI va TCP/IP', icon: 'chain' },
      { to: '/amaliyot', label: 'Vaziyatli mashqlar', icon: 'firewall' },
      { to: '/kripto', label: 'Kripto lablar', icon: 'key' },
      { to: '/test', label: 'Testlar', icon: 'book' },
      { to: '/oyin', label: 'O‘yinlar', icon: 'shield' },
      { to: '/hodisa', label: 'Hodisalar', icon: 'vuln' },
      { to: '/ctf', label: 'CTF arena', icon: 'key' },
      { to: '/kod', label: 'Kod namunalari', icon: 'tools' },
    ],
  },
  {
    title: 'Mening o‘rnim',
    items: [
      { to: '/yol-xaritasi', label: 'Noldan boshlash', icon: 'book' },
      { to: '/boshlash', label: 'Boshlang‘ich yo‘l', icon: 'book' },
      { to: '/yollar', label: 'O‘quv yo‘llari', icon: 'chain' },
      { to: '/yangiliklar', label: 'Yangiliklar', icon: 'book' },
      { to: '/lugat', label: 'Lug‘at', icon: 'book' },
      { to: '/saqlangan', label: 'Saqlangan', icon: 'book' },
      { to: '/profil', label: 'Profil', icon: 'group' },
      { to: '/sertifikat', label: 'Yutuq varaqasi', icon: 'shield' },
    ],
  },
];

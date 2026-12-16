import { Bug, Check, Fish, Flame, KeyRound, Lock, Puzzle, Zap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { PracticeNav } from '@/components/common/PracticeNav';
import { GAME_BLITZ_ID, GAME_CRACK_ID, GAME_FW_ID, GAME_MATCH_ID, GAME_PASS_ID, GAME_PHISH_ID, GAME_VULN_ID } from '@/data/games';
import { XP_LAB } from '@/data/levels';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { getBest } from '@/lib/games';
import { browserKV } from '@/lib/storage';
import { useAuthStore } from '@/store/auth';

const GAMES: { id: string; to: string; title: string; desc: string; section: string; Icon: LucideIcon }[] = [
  { id: GAME_PHISH_ID, to: '/oyin/fishing', title: 'Fishingni top', desc: '8 ta xabar: qaysi biri firibgarlik? Belgilarini o‘rganing.', section: 'atk', Icon: Fish },
  { id: GAME_MATCH_ID, to: '/oyin/juftlik', title: 'Juftlikni top', desc: 'Atamalarni ta’riflari bilan juftlang.', section: 'proto', Icon: Puzzle },
  { id: GAME_BLITZ_ID, to: '/oyin/blitz', title: 'Tezkor viktorina', desc: 'Soniyalik savollar va seriya hisobi.', section: 'crypt', Icon: Zap },
  { id: GAME_CRACK_ID, to: '/oyin/shifr', title: 'Shifrni buz', desc: 'Sezar va Vijiner shifrlarini oching.', section: 'crypt', Icon: KeyRound },
  { id: GAME_PASS_ID, to: '/oyin/parol', title: 'Parol quruvchi', desc: 'Maqsadli kuchdagi parol tuzing.', section: 'tl', Icon: Lock },
  { id: GAME_VULN_ID, to: '/oyin/zaiflik', title: 'Zaiflikni top', desc: 'Koddagi xavfli qatorni toping.', section: 'atk', Icon: Bug },
  { id: GAME_FW_ID, to: '/oyin/firewall', title: 'Firewall navbatchisi', desc: 'Paketni qoidaga ko‘ra o‘tkazing yoki bloklang.', section: 'fw', Icon: Flame },
];

export default function GamesPage() {
  useDocumentTitle('O‘yinlar');
  const done = useAuthStore((s) => s.user?.labs);
  return (
    <div>
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'O‘yinlar' }]} />
      <PracticeNav />
      <h1 className="text-2xl font-bold">O‘yinlar</h1>
      <p className="mt-1 max-w-2xl text-muted">Qisqa va qiziqarli mashqlar. Har o‘yinda 70% va undan yuqori natija uchun birinchi marta +{XP_LAB} XP beriladi. Daraja oshgani sari o‘yinlar qiyinlashadi (qiyinlikni o‘yin ichida o‘zgartirish mumkin).</p>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {GAMES.map(({ id, to, title, desc, section, Icon }) => (
          <li key={id} data-section={section}>
            <Link to={to} className="card card-accent group flex h-full flex-col gap-3 p-5 hover:shadow-pop">
              <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-accent text-accent-fg">
                <Icon aria-hidden="true" className="h-6 w-6" />
              </span>
              <h2 className="text-lg font-bold group-hover:text-accent">{title}</h2>
              <p className="text-sm text-muted">{desc}</p>
              <p className="mt-auto flex items-center gap-2 text-sm">
                {done?.includes(id) ? (
                  <span className="flex items-center gap-1 text-good">
                    <Check aria-hidden="true" className="h-4 w-4" /> Bajarilgan
                  </span>
                ) : null}
                <span className="text-muted">Rekord: {getBest(browserKV, id)}</span>
              </p>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

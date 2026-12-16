import { Link } from 'react-router-dom';
import { LEVELS } from '@/data/levels';
import { useAuthStore } from '@/store/auth';

const levelOf = (xp: number) => [...LEVELS].reverse().find((l) => xp >= l.xp) ?? LEVELS[0];

/** Hamma sahifada ko‘rinadigan yagona talaba paneli: daraja va XP (manba — profil). */
export function StudentHud() {
  const user = useAuthStore((s) => s.user);
  if (!user) return null;
  const lvl = levelOf(user.xp);
  return (
    <Link
      to="/profil"
      aria-label={`Profil: ${lvl.name}, ${user.xp} XP`}
      className="flex min-h-11 items-center gap-1 rounded-md bg-accent-soft px-2 text-xs font-semibold hover:bg-surface-2"
    >
      <span className="hidden sm:inline">{lvl.name} ·</span> {user.xp} XP
    </Link>
  );
}

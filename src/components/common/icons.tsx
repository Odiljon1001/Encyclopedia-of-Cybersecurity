import {
  Activity,
  BookOpen,
  Bug,
  Crown,
  Eye,
  FileWarning,
  Flame,
  KeyRound,
  Landmark,
  Link2,
  Lock,
  Search,
  Server,
  ShieldAlert,
  ShieldCheck,
  Sprout,
  Swords,
  Users,
  Wrench,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';

const MAP: Record<string, LucideIcon> = {
  spy: Eye,
  chain: Link2,
  infra: Server,
  fin: Landmark,
  group: Users,
  book: BookOpen,
  firewall: Flame,
  tools: Wrench,
  search: Search,
  shield: ShieldCheck,
  key: KeyRound,
  ransomware: Lock,
  malware: Bug,
  vuln: ShieldAlert,
  ddos: Activity,
  leak: FileWarning,
};

const LEVEL_ICONS: LucideIcon[] = [Sprout, BookOpen, ShieldCheck, Swords, Crown];

interface IconProps {
  name: string;
  className?: string;
}

export function Icon({ name, className }: IconProps) {
  const Cmp = MAP[name] ?? ShieldCheck;
  return <Cmp aria-hidden="true" className={className} />;
}

export function LevelIcon({ lvl, className }: { lvl: number; className?: string }) {
  const Cmp = LEVEL_ICONS[Math.min(Math.max(lvl, 1), LEVEL_ICONS.length) - 1] ?? Sprout;
  return <Cmp aria-hidden="true" className={className} />;
}

import { LevelIcon } from './icons';
import { Button } from '@/components/ui/Button';
import { Dialog } from '@/components/ui/Dialog';
import { useAuthStore } from '@/store/auth';

export function LevelUpDialog() {
  const levelUp = useAuthStore((s) => s.levelUp);
  const dismiss = useAuthStore((s) => s.dismissLevelUp);
  return (
    <Dialog open={levelUp !== null} onOpenChange={(o) => !o && dismiss()} title="Yangi daraja!" hideClose>
      {levelUp ? (
        <div className="space-y-4 text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-accent">
            <LevelIcon lvl={levelUp.lvl} className="h-9 w-9" />
          </span>
          <p>
            Tabriklaymiz! Siz <strong>{levelUp.lvl}-daraja · {levelUp.name}</strong> darajasiga yetdingiz.
          </p>
          <Button onClick={dismiss}>Davom etish</Button>
        </div>
      ) : null}
    </Dialog>
  );
}

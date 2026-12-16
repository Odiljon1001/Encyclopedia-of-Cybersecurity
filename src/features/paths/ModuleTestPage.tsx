import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { EmptyState } from '@/components/common/EmptyState';
import { QuizRun } from '@/features/test/QuizPage';
import { entries } from '@/data/content';
import { moduleTestId } from '@/data/paths';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { trackById } from '@/lib/paths';
import { MODULE_TEST_LENGTH, MODULE_TEST_MIN, moduleQuestions, pickQuestions } from '@/lib/quiz';
import { useAuthStore } from '@/store/auth';

const PASS_PERCENT = 70;

/** Modul testi: savollar faqat shu modulning mavzularidan; 70% va undan yuqori — modul testi bajarilgan. */
export default function ModuleTestPage() {
  const { trackId, moduleId } = useParams();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const finishLab = useAuthStore((s) => s.finishLab);
  const track = trackById(trackId);
  const mod = track?.modules.find((m) => m.id === moduleId);
  useDocumentTitle(mod ? `Test: ${mod.title}` : 'Modul testi');
  if (!track || !mod) return <Navigate to="/yollar" replace />;

  const topicIds = mod.steps.filter((s) => s.kind === 'topic').map((s) => s.id);
  const back = `/yollar/${track.id}`;
  if (moduleQuestions(topicIds, entries).length < MODULE_TEST_MIN) {
    return <EmptyState title="Bu modul uchun test hali yo‘q" description="Modulda yetarli mavzu savollari topilmadi." action={<Link to={back} className="text-accent underline">Yo‘lga qaytish</Link>} />;
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="text-sm text-muted">{track.title} · {mod.title}</p>
      <h1 className="mb-1 text-2xl font-bold">Modul testi</h1>
      <p className="mb-4 text-muted">Savollar faqat shu modul mavzularidan. O‘tish uchun kamida {PASS_PERCENT}% kerak.</p>
      <QuizRun
        makeQuestions={() => pickQuestions(moduleQuestions(topicIds, entries), MODULE_TEST_LENGTH)}
        exitLabel="Yo‘lga qaytish"
        onExit={() => void navigate(back)}
        onFinish={(percent) => {
          if (percent >= PASS_PERCENT) finishLab(moduleTestId(mod.id));
        }}
        resultNote={(percent) => (
          <p className="text-sm">
            {percent >= PASS_PERCENT
              ? user ? 'Modul testi o‘tildi va profilingizga yozildi.' : 'Modul testi o‘tildi. Natija saqlanishi uchun profilga kiring.'
              : 'O‘tish uchun mavzularni qayta ko‘rib chiqing va yana urinib ko‘ring.'}
          </p>
        )}
      />
    </div>
  );
}

import { ExternalLink } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Breadcrumbs } from '@/components/common/Breadcrumbs';
import { CAREERS, CERTS, ETHICS, HONEST_NOTE, INTRO, PLAN, RESOURCES, STAGES, TOOLS } from '@/data/roadmap';
import type { SiteLink } from '@/data/roadmap';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';

const SECTIONS = [
  ['nima', 'Nima bu?'],
  ['ishlash', 'Qanday ishlaydi'],
  ['kasblar', 'Kasblar'],
  ['bosqichlar', 'Nimani o‘rganish'],
  ['asboblar', 'Dasturlar'],
  ['resurslar', 'Resurslar'],
  ['qonun', 'Qonun va axloq'],
  ['reja', '12 haftalik reja'],
] as const;

function Links({ items }: { items: readonly SiteLink[] }) {
  return (
    <ul className="mt-2 flex flex-wrap gap-2">
      {items.map((l) => (
        <li key={l.to}>
          <Link to={l.to} className="inline-flex min-h-11 items-center rounded-md border border-line bg-surface px-3 text-sm text-accent hover:border-accent">
            {l.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

const H2 = ({ id, children }: { id: string; children: string }) => (
  <h2 id={id} className="mb-3 mt-10 scroll-mt-24 text-xl font-bold">{children}</h2>
);

function scrollToId(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  el.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  el.setAttribute('tabindex', '-1');
  el.focus({ preventScroll: true });
}

export default function RoadmapPage() {
  useDocumentTitle('Kiberxavfsizlik: noldan boshlash');
  return (
    <div className="mx-auto max-w-3xl">
      <Breadcrumbs items={[{ label: 'Bosh sahifa', to: '/' }, { label: 'Noldan boshlash' }]} />
      <h1 className="text-3xl font-bold">Kiberxavfsizlik: noldan boshlash</h1>
      <p className="mt-2 text-lg text-muted">Kiberxavfsizlik nima, u qanday ishlaydi, qaysi kasblar bor va mutaxassis bo‘lish uchun nimani, qaysi tartibda o‘rganish kerak.</p>

      <nav aria-label="Sahifa bo‘limlari" className="my-4 flex flex-wrap gap-2">
        {SECTIONS.map(([id, label]) => (
          // HashRouter'da `href="#id"` marshrutni o‘zgartiradi (404), shuning uchun elementga qo‘lda aylantiramiz
          <button
            key={id}
            type="button"
            onClick={() => scrollToId(id)}
            className="inline-flex min-h-11 items-center rounded-full border border-line bg-surface px-3 text-sm hover:border-accent"
          >
            {label}
          </button>
        ))}
      </nav>

      <H2 id="nima">1. Kiberxavfsizlik nima?</H2>
      <p className="leading-relaxed">{INTRO.what}</p>
      <p className="mt-2 leading-relaxed text-muted">{INTRO.analogy}</p>
      <Links items={[{ label: 'CIA triadasi', to: '/mavzu/fund-cia' }, { label: 'Boshlang‘ich yo‘l (6 qadam)', to: '/boshlash' }]} />

      <H2 id="ishlash">2. Hujum va himoya qanday ishlaydi</H2>
      <div className="grid gap-4 sm:grid-cols-2">
        <section className="card p-4" aria-label="Hujumchi bosqichlari">
          <h3 className="font-semibold text-bad">Hujumchi nima qiladi</h3>
          <ol className="mt-2 space-y-2 text-sm">
            {INTRO.attack.map((a, i) => (<li key={a.step}><strong>{i + 1}. {a.step}.</strong> {a.text}</li>))}
          </ol>
        </section>
        <section className="card p-4" aria-label="Himoyachi bosqichlari">
          <h3 className="font-semibold text-good">Himoyachi nima qiladi</h3>
          <ol className="mt-2 space-y-2 text-sm">
            {INTRO.defense.map((a, i) => (<li key={a.step}><strong>{i + 1}. {a.step}.</strong> {a.text}</li>))}
          </ol>
        </section>
      </div>
      <p className="mt-3 text-sm text-muted">{INTRO.teams}</p>
      <Links items={[{ label: 'Hujum zanjiri (Kill Chain)', to: '/mavzu/fund-killchain' }, { label: 'Red, Blue va Purple Team', to: '/mavzu/fund-teams' }, { label: 'Hodisaga javob', to: '/mavzu/fund-ir' }]} />

      <H2 id="kasblar">3. Qaysi kasblar bor</H2>
      <p className="mb-3 text-sm text-muted">Hammasini bilish shart emas: bitta yo‘nalishni tanlab chuqurlashasiz. Boshlash uchun odatda SOC, tarmoq yoki veb-xavfsizlik oson yo‘l.</p>
      <ul className="space-y-4" aria-label="Kasblar">
        {CAREERS.map((c) => (
          <li key={c.id} className="card p-4">
            <div className="flex flex-wrap items-baseline gap-2">
              <h3 className="text-lg font-semibold">{c.title}</h3>
              <span className="text-xs text-muted">{c.side}</span>
            </div>
            <p className="mt-1 text-sm">{c.does}</p>
            <p className="mt-2 text-sm font-medium">Nimani bilish kerak:</p>
            <ul className="list-inside list-disc text-sm text-muted">{c.needs.map((n) => (<li key={n}>{n}</li>))}</ul>
            <p className="mt-2 text-sm"><span className="font-medium">Vositalar:</span> {c.tools.join(', ')}</p>
            <p className="text-sm"><span className="font-medium">Dasturlash:</span> {c.coding}</p>
            <Links items={c.here} />
          </li>
        ))}
      </ul>

      <H2 id="bosqichlar">4. Nimani, qaysi tartibda o‘rganish kerak</H2>
      <ol className="space-y-4" aria-label="O‘rganish bosqichlari">
        {STAGES.map((s) => (
          <li key={s.n} className="card p-4">
            <h3 className="font-semibold">{s.n}-bosqich. {s.title}</h3>
            <p className="mt-1 text-sm text-muted">{s.why}</p>
            <ul className="mt-2 list-inside list-disc text-sm">{s.learn.map((l) => (<li key={l}>{l}</li>))}</ul>
            <Links items={s.here} />
          </li>
        ))}
      </ol>

      <H2 id="asboblar">5. Qaysi dasturlar kerak va qachon</H2>
      <p className="mb-2 text-sm text-muted">Dasturni o‘rganishdan oldin u nima uchun kerakligini tushuning. Hammasini bir vaqtda o‘rnatish shart emas.</p>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <caption className="sr-only">Dasturlar, vazifasi va bosqichi</caption>
          <thead><tr className="border-b border-line text-muted"><th className="py-2 pr-3">Dastur</th><th className="py-2 pr-3">Nima qiladi</th><th className="py-2">Bosqich</th></tr></thead>
          <tbody>
            {TOOLS.map((t) => (
              <tr key={t.name} className="border-b border-line align-top">
                <td className="py-2 pr-3 font-medium">{t.topicId ? <Link to={`/mavzu/${t.topicId}`} className="text-accent underline">{t.name}</Link> : t.name}</td>
                <td className="py-2 pr-3">{t.what}</td>
                <td className="py-2">{t.stage}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <H2 id="resurslar">6. Bepul resurslar</H2>
      <ul className="space-y-2" aria-label="Tashqi resurslar">
        {RESOURCES.map((r) => (
          <li key={r.name} className="card p-3 text-sm">
            <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-medium text-accent underline">
              {r.name} <ExternalLink aria-hidden="true" className="h-3.5 w-3.5" /><span className="sr-only">(yangi oynada ochiladi)</span>
            </a>
            <span className="ml-2 text-xs text-muted">{r.level}</span>
            <p className="mt-1">{r.use}</p>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-xs text-muted">Bu tashqi saytlar: ko‘pi ingliz tilida, narx va bepul qismlari vaqt o‘tishi bilan o‘zgarishi mumkin. Ro‘yxat tavsiya, kafolat emas.</p>

      <h3 className="mb-2 mt-6 font-semibold">Sertifikatlar (keyinroq, ixtiyoriy)</h3>
      <ul className="space-y-1 text-sm">
        {CERTS.map((c) => (<li key={c.name}><strong>{c.name}</strong>: {c.note}</li>))}
      </ul>
      <p className="mt-2 text-xs text-muted">Sertifikat bilimning o‘rnini bosmaydi: avval ko‘nikma va amaliyot.</p>

      <H2 id="qonun">7. Qonun va axloq</H2>
      <ul className="list-inside list-disc space-y-1">{ETHICS.map((e) => (<li key={e}>{e}</li>))}</ul>
      <Links items={[{ label: 'O‘zbekiston qonunchiligi', to: '/mavzu/std-uz' }, { label: 'Budapesht konvensiyasi', to: '/mavzu/std-budapest' }]} />

      <H2 id="reja">8. 12 haftalik boshlang‘ich reja</H2>
      <ol className="space-y-3" aria-label="Haftalik reja">
        {PLAN.map((w) => (
          <li key={w.weeks} className="card p-4">
            <p className="font-semibold">{w.weeks}: {w.goal}</p>
            <ul className="mt-1 list-inside list-disc text-sm">{w.tasks.map((t) => (<li key={t}>{t}</li>))}</ul>
            <Links items={w.here} />
          </li>
        ))}
      </ol>
      <p className="mt-2 text-sm text-muted">Haftada taxminan 5–8 soat deb hisoblangan. Sekinroq yursangiz ham bo‘ladi: tartib muhimroq.</p>

      <aside className="card card-accent mt-8 p-4" aria-label="Halol eslatma">
        <p className="text-sm">{HONEST_NOTE}</p>
      </aside>
    </div>
  );
}

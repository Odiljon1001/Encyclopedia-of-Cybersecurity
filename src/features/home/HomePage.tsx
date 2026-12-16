import { ArrowRight, Shuffle, X } from 'lucide-react';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Icon } from '@/components/common/icons';
import { LevelBadge } from '@/components/common/LevelBadge';
import { entries, entriesOf, glossary, labs } from '@/data/content';
import { CRYPTO_LABS } from '@/data/cryptoLabs';
import { TOTAL_PRACTICE } from '@/data/practice';
import { SECTIONS } from '@/data/sections';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { browserKV } from '@/lib/storage';
import { Highlights } from './Highlights';
import { useAuthStore } from '@/store/auth';
import { givenName } from '@/lib/validation';
import { continueTarget } from '@/lib/continueLearning';
import type { ContinueTarget } from '@/lib/continueLearning';
import { useUnreadChanges } from '@/store/changelogSeen';

const ONBOARD_KEY = 'enc.onboarded.v1';

function Onboarding() {
  const [visible, setVisible] = useState(() => browserKV.get(ONBOARD_KEY) !== '1');
  if (!visible) return null;
  const close = () => {
    browserKV.set(ONBOARD_KEY, '1');
    setVisible(false);
  };
  return (
    <section aria-label="Qisqa yo‘riqnoma" className="card relative mb-6 border-accent/30 bg-accent-soft p-4 pr-14">
      <h2 className="font-semibold">Qanday foydalaniladi</h2>
      <ol className="mt-2 list-decimal space-y-1 pl-5 text-sm">
        <li>Bo‘limni tanlang va mavzuni o‘qing.</li>
        <li>Profil yarating: o‘qiganlaringiz va XP saqlanadi.</li>
        <li>«Amaliyot»da vaziyatli mashqlarni yechib, daraja oshiring.</li>
      </ol>
      <button
        type="button"
        onClick={close}
        aria-label="Yo‘riqnomani yopish"
        className="absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-md hover:bg-black/5"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </section>
  );
}

const primaryBtn = 'inline-flex min-h-11 items-center gap-2 rounded-md bg-accent px-5 text-sm font-medium text-accent-fg hover:opacity-90';
const secondaryBtn = 'inline-flex min-h-11 items-center gap-2 rounded-md border border-line bg-surface px-4 text-sm font-medium hover:bg-surface-2';

/** O‘qishni davom ettirish: mavjud `continueTarget()` mantiqi, yangi progress tizimi yo‘q. */
function ContinueCard({ next }: { next: ContinueTarget }) {
  return (
    <Link to={next.to} className="card flex h-full items-center justify-between gap-3 p-4 hover:shadow-pop">
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wide text-accent">{next.trackTitle ? 'Davom eting' : 'Boshlang'}</span>
        <span className="mt-1 block truncate text-lg font-semibold">{next.title}</span>
        {next.trackTitle ? (
          <span className="block text-sm text-muted">{next.trackTitle} yo‘li · {next.percent}% bajarilgan</span>
        ) : (
          <span className="block text-sm text-muted">Hozircha hech narsa o‘qilmagan: shu yerdan boshlang.</span>
        )}
      </span>
      <ArrowRight aria-hidden="true" className="h-5 w-5 shrink-0 text-accent" />
    </Link>
  );
}

function NewsCard({ unread }: { unread: number }) {
  if (unread <= 0) return null;
  return (
    <Link to="/yangiliklar" className="card flex h-full items-center justify-between gap-3 p-4 hover:shadow-pop">
      <span>
        <span className="block font-semibold">Yangiliklar: {unread} ta yangi o‘zgarish</span>
        <span className="block text-sm text-muted">Saytga nima qo‘shilgani va qachon o‘zgargani.</span>
      </span>
      <span className="rounded-full bg-bad px-3 py-1 text-sm font-bold text-accent-fg">{unread > 9 ? '9+' : unread}</span>
    </Link>
  );
}

function ProgressPanel() {
  const user = useAuthStore((s) => s.user);
  if (!user) {
    return (
      <aside aria-label="Profil" className="card p-4">
        <h2 className="font-semibold">Progressni saqlang</h2>
        <p className="mt-1 text-sm text-muted">Profil yarating: o‘qiganlaringiz, mashqlar va XP shu brauzerda saqlanadi.</p>
        <Link to="/profil" className={`${primaryBtn} mt-3`}>Profilga o‘tish</Link>
      </aside>
    );
  }
  return (
    <section aria-label="Sizning progressingiz" className="card space-y-4 p-4">
      <p className="text-sm text-muted">Salom, {givenName(user.fio)}!</p>
      <LevelBadge xp={user.xp} />
      <dl className="grid grid-cols-2 gap-3 text-center">
        <div className="rounded-md bg-surface-2 p-2">
          <dt className="text-xs text-muted">O‘qilgan</dt>
          <dd className="text-lg font-bold">{user.read.length}/{entries.length}</dd>
        </div>
        <div className="rounded-md bg-surface-2 p-2">
          <dt className="text-xs text-muted">Mashqlar</dt>
          <dd className="text-lg font-bold">{user.labs.length}/{TOTAL_PRACTICE}</dd>
        </div>
      </dl>
    </section>
  );
}

export default function HomePage() {
  useDocumentTitle();
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const unread = useUnreadChanges();
  const next = continueTarget(new Set([...(user?.read ?? []), ...(user?.labs ?? [])]));

  const goRandom = () => {
    const pool = user ? entries.filter((e) => !user.read.includes(e.id)) : entries;
    const list = pool.length > 0 ? pool : entries;
    const pick = list[Math.floor(Math.random() * list.length)];
    if (pick) navigate(`/mavzu/${pick.id}`);
  };

  const quick = [
    { to: '/oyin', t: 'O‘yinlar', d: 'Fishingni top, juftlik va tezkor viktorina.', i: 'shield' },
    { to: '/osi', t: 'OSI va TCP/IP', d: 'Inkapsulyatsiya, sarlavhalar, NAT va ARP simulyatori.', i: 'chain' },
    { to: '/amaliyot', t: 'Amaliyot', d: `${labs.length} ta vaziyatli mashq va animatsion sahnalar.`, i: 'firewall' },
    { to: '/kripto', t: 'Kripto laboratoriyalar', d: `${CRYPTO_LABS.length} ta kalkulyator: Sezar, RSA, SHA-256, elliptik egri chiziqlar.`, i: 'key' },
    { to: '/lugat', t: 'Lug‘at', d: `${glossary.length} ta atama: qidirish va harf bo‘yicha.`, i: 'book' },
  ];

  return (
    <div className="space-y-10">
      <Onboarding />

      <section aria-label="Kirish" className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_20rem] xl:items-start">
        <div>
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Kiberxavfsizlik ensiklopediyasi</h1>
          <p className="mt-3 max-w-2xl text-lg text-muted">Talabalar uchun o‘zbek tilidagi o‘quv qo‘llanma.</p>
          <dl className="mt-5 grid max-w-md grid-cols-3 gap-3">
            {[
              ['Mavzu', entries.length],
              ['Atama', glossary.length],
              ['Amaliy mashq', TOTAL_PRACTICE],
            ].map(([k, v]) => (
              <div key={k} className="flex flex-col-reverse rounded-lg border border-line bg-surface p-3">
                <dt className="text-xs text-muted">{k}</dt>
                <dd className="text-2xl font-bold">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/yol-xaritasi" className={primaryBtn}>Noldan boshlash</Link>
            <Link to="/boshlash" className={secondaryBtn}>Boshlang‘ich yo‘l</Link>
            <Link to="/bolim/asoslar" className={secondaryBtn}>Asoslardan boshlash</Link>
            <button type="button" onClick={goRandom} className={secondaryBtn}>
              <Shuffle aria-hidden="true" className="h-4 w-4" />
              Tasodifiy mavzu
            </button>
          </div>
        </div>
        <ProgressPanel />
      </section>

      {unread > 0 || next ? (
        <div className={`grid gap-3 ${next && unread > 0 ? 'md:grid-cols-2' : ''}`}>
          {next ? <ContinueCard next={next} /> : null}
          <NewsCard unread={unread} />
        </div>
      ) : null}

      <Highlights />

      <section aria-label="Bo‘limlar">
        <h2 className="mb-3 text-lg font-semibold">Bo‘limlar</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {SECTIONS.map((s) => {
            const list = entriesOf(s.id);
            const done = user ? list.filter((e) => user.read.includes(e.id)).length : 0;
            return (
              <li key={s.id} data-section={s.tone}>
                <Link to={`/bolim/${s.slug}`} className="card card-accent group flex h-full flex-col gap-2 p-4 hover:shadow-pop">
                  <span className="flex h-10 w-10 items-center justify-center rounded-md bg-accent text-accent-fg">
                    <Icon name={s.icon} className="h-5 w-5" />
                  </span>
                  <h3 className="font-semibold group-hover:text-accent">{s.title}</h3>
                  <p className="text-sm text-muted">{s.blurb}</p>
                  <p className="mt-auto pt-1 text-xs text-muted">
                    {list.length} ta {s.noun}
                    {user ? ` · ${done} ta o‘qilgan` : ''}
                  </p>
                  {user && list.length > 0 ? (
                    <div
                      role="progressbar"
                      aria-label={`${s.title}: o‘qish progressi`}
                      aria-valuemin={0}
                      aria-valuemax={list.length}
                      aria-valuenow={done}
                      className="h-1.5 overflow-hidden rounded-full bg-surface-2"
                    >
                      <div className="h-full rounded-full bg-accent" style={{ width: `${Math.round((done / list.length) * 100)}%` }} />
                    </div>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Tezkor o‘tishlar">
        <h2 className="mb-3 text-lg font-semibold">Tezkor o‘tishlar</h2>
        <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
          {quick.map((x) => (
            <li key={x.to}>
              <Link to={x.to} className="card flex h-full items-start gap-3 p-4 hover:shadow-pop">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-accent-soft text-accent">
                  <Icon name={x.i} className="h-5 w-5" />
                </span>
                <span>
                  <span className="block font-semibold">{x.t}</span>
                  <span className="block text-sm text-muted">{x.d}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

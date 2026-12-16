import { Link } from 'react-router-dom';
import { Icon } from '@/components/common/icons';
import { entries, entriesOf } from '@/data/content';
import { CRYPTO_LABS } from '@/data/cryptoLabs';

interface Item {
  to: string;
  icon: string;
  title: string;
  text: string;
  cta: string;
}

/** Platformaning kuchli tomonlari: faqat haqiqatda mavjud va sanab ko‘rsatilgan narsalar. */
export function Highlights() {
  const sourced = entries.filter((e) => e.ma && e.ma.length > 0).length;
  const items: Item[] = [
    {
      to: '/osi?tab=inkapsulyatsiya',
      icon: 'chain',
      title: 'Ko‘rib o‘rganing: tarmoq simulyatori',
      text: 'Paket qatlamlar bo‘ylab qanday o‘raladi, NAT manzilni qanday almashtiradi, ARP routerni qanday topadi: har bosqichni o‘zingiz boshqarasiz.',
      cta: 'Simulyatorni ochish',
    },
    {
      to: '/kripto',
      icon: 'key',
      title: `Qo‘lda sinab ko‘ring: ${CRYPTO_LABS.length} ta kripto laboratoriya`,
      text: 'Sezar va Vijinerdan RSA (10 bosqich) va elliptik egri chiziqlargacha: sonlarni o‘zingiz kiritib, natijani darhol ko‘rasiz.',
      cta: 'Laboratoriyalarga o‘tish',
    },
    {
      to: '/bolim/protokollar',
      icon: 'book',
      title: `Oddiy tilda: ${entriesOf('proto').length} ta protokol`,
      text: 'TCP, DNS, HTTPS, ARP va boshqalar hayotiy o‘xshatishlar bilan tushuntirilgan: avval g‘oya, keyin texnik tafsilot.',
      cta: 'Protokollarni o‘qish',
    },
    {
      to: '/bolim/hujumlar',
      icon: 'shield',
      title: `Manbali hujumlar: ${sourced} ta mavzuda manbalar ro‘yxati`,
      text: 'Har bir hujum mavzusida manbalar nomi keltirilgan (CISA, Europol, Microsoft va boshqalar): ma’lumotni o‘zingiz tekshirib ko‘rishingiz mumkin.',
      cta: 'Hujumlarni ko‘rish',
    },
  ];
  return (
    <section aria-labelledby="hl-title">
      <h2 id="hl-title" className="mb-3 text-lg font-semibold">Nima uchun shu platforma</h2>
      <ul className="grid gap-3 sm:grid-cols-2">
        {items.map((it) => (
          <li key={it.to}>
            <Link to={it.to} className="card group flex h-full gap-3 p-4 hover:shadow-pop">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent">
                <Icon name={it.icon} className="h-5 w-5" />
              </span>
              <span>
                <span className="block font-semibold group-hover:text-accent">{it.title}</span>
                <span className="mt-1 block text-sm text-muted">{it.text}</span>
                <span className="mt-2 block text-sm font-medium text-accent">{it.cta} →</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

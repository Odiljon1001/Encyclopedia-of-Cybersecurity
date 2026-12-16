import { Mail, Phone, Send } from 'lucide-react';

const CONTACTS = [
  { label: 'Telefon: +998 94 613 66 73', href: 'tel:+998946136673', Icon: Phone, external: false },
  { label: 'Telegram: @Odiljon_Tashmatov', href: 'https://t.me/Odiljon_Tashmatov', Icon: Send, external: true },
  { label: 'Email: toshmatov6673@gmail.com', href: 'mailto:toshmatov6673@gmail.com', Icon: Mail, external: false },
] as const;

export function Footer() {
  return (
    <footer className="mt-12 border-t border-line bg-surface print:hidden">
      <div className="container flex flex-col items-center gap-5 py-8 text-center">
        <h2 className="sr-only">Mening kontaktim</h2>
        <ul className="flex items-center justify-center gap-4">
          {CONTACTS.map(({ label, href, Icon, external }) => (
            <li key={label}>
              <a
                href={href}
                aria-label={label}
                title={label}
                {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-surface-2 text-muted transition-colors hover:border-accent hover:bg-accent-soft hover:text-accent"
              >
                <Icon aria-hidden="true" className="h-5 w-5" />
              </a>
            </li>
          ))}
        </ul>
        <p className="text-sm text-muted">© {new Date().getFullYear()} Kiberxavfsizlik ensiklopediyasi. Barcha huquqlar himoyalangan.</p>
      </div>
    </footer>
  );
}

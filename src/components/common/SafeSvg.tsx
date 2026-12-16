import { isSafeSvg } from '@/lib/safeSvg';
import { cn } from '@/lib/utils';

export function SafeSvg({ markup, className }: { markup: string | undefined; className?: string }) {
  if (!isSafeSvg(markup)) return null;
  return (
    <span
      aria-hidden="true"
      className={cn('inline-flex shrink-0 [&>svg]:h-full [&>svg]:w-full', className)}
      // Manba: build vaqtida allowlist bilan tekshirilgan statik ma’lumot + isSafeSvg tekshiruvi
      dangerouslySetInnerHTML={{ __html: markup }}
    />
  );
}

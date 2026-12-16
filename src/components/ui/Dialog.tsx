import * as RD from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  className?: string;
  hideClose?: boolean;
}

/** Radix Dialog ustida: fokus tuzog‘i, Escape, aria-modal avtomatik. */
export function Dialog({ open, onOpenChange, title, description, children, className, hideClose = false }: DialogProps) {
  return (
    <RD.Root open={open} onOpenChange={onOpenChange}>
      <RD.Portal>
        <RD.Overlay className="fixed inset-0 z-50 animate-fade-in bg-black/50" />
        <RD.Content
          className={cn(
            'fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 animate-slide-up overflow-y-auto rounded-lg border border-line bg-surface p-5 shadow-pop',
            className,
          )}
        >
          <RD.Title className="pr-8 text-lg font-semibold">{title}</RD.Title>
          {description ? (
            <RD.Description className="mt-2 text-sm text-muted">{description}</RD.Description>
          ) : (
            <RD.Description className="sr-only">{title}</RD.Description>
          )}
          <div className="mt-4">{children}</div>
          {hideClose ? null : (
            <RD.Close
              aria-label="Yopish"
              className="absolute right-2 top-2 flex h-11 w-11 items-center justify-center rounded-md text-muted hover:bg-surface-2"
            >
              <X aria-hidden="true" className="h-5 w-5" />
            </RD.Close>
          )}
        </RD.Content>
      </RD.Portal>
    </RD.Root>
  );
}

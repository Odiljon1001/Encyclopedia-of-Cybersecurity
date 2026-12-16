import type { ReactNode } from 'react';
import { SearchX } from 'lucide-react';

interface Props {
  title: string;
  description?: string;
  action?: ReactNode;
}

export function EmptyState({ title, description, action }: Props) {
  return (
    <div className="card flex flex-col items-center gap-2 px-6 py-10 text-center">
      <SearchX aria-hidden="true" className="h-8 w-8 text-muted" />
      <h2 className="text-base font-semibold">{title}</h2>
      {description ? <p className="max-w-sm text-sm text-muted">{description}</p> : null}
      {action ? <div className="mt-2">{action}</div> : null}
    </div>
  );
}

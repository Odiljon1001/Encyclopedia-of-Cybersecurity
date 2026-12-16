import { useEffect } from 'react';

const BASE = 'Kiberxavfsizlik ensiklopediyasi';

export function useDocumentTitle(title?: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${BASE}` : BASE;
  }, [title]);
}

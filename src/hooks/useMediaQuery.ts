import { useEffect, useState } from 'react';

const supported = (): boolean => typeof window !== 'undefined' && typeof window.matchMedia === 'function';

/** CSS media query holatini kuzatadi (matchMedia yo‘q muhitda — false). */
export function useMediaQuery(query: string): boolean {
  const [matches, setMatches] = useState<boolean>(() => (supported() ? window.matchMedia(query).matches : false));
  useEffect(() => {
    if (!supported()) return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** Tailwind `lg` (1024px) bilan mos: doimiy yon panel shu kenglikdan boshlanadi. */
export const DESKTOP_QUERY = '(min-width: 1024px)';

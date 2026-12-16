import '@testing-library/jest-dom/vitest';
import { webcrypto } from 'node:crypto';
import { cleanup, configure } from '@testing-library/react';
import { afterEach, beforeEach } from 'vitest';
import { useAuthStore } from '@/store/auth';
import { useToastStore } from '@/store/toast';

// Sahifalar lazy yuklanadi; parallel ishda birinchi import 1 soniyadan oshishi mumkin
configure({ asyncUtilTimeout: 5000 });

// jsdom'da crypto.subtle yo‘q: Node'ning Web Crypto'sini ulaymiz
if (!globalThis.crypto?.subtle) {
  Object.defineProperty(globalThis, 'crypto', { value: webcrypto, configurable: true });
}

if (typeof window !== 'undefined') {
  window.matchMedia ??= (query: string): MediaQueryList =>
    ({
      matches: false,
      media: query,
      onchange: null,
      addEventListener: () => undefined,
      removeEventListener: () => undefined,
      addListener: () => undefined,
      removeListener: () => undefined,
      dispatchEvent: () => false,
    }) as MediaQueryList;
  window.scrollTo = () => undefined;
}

beforeEach(() => {
  if (typeof window !== 'undefined') window.localStorage.clear();
  useAuthStore.setState({ user: null, levelUp: null });
  useToastStore.getState().clear();
});

afterEach(() => {
  cleanup();
});

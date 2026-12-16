/** localStorage ustidan xavfsiz qatlam: bloklangan/yopiq bo‘lsa ham ilova ishlayveradi. */
export interface KV {
  get(key: string): string | null;
  set(key: string, value: string): boolean;
  remove(key: string): void;
}

export const browserKV: KV = {
  get(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key, value) {
    try {
      window.localStorage.setItem(key, value);
      return true;
    } catch {
      return false;
    }
  },
  remove(key) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* e’tibor berilmaydi */
    }
  },
};

export function memoryKV(initial: Record<string, string> = {}): KV {
  const map = new Map(Object.entries(initial));
  return {
    get: (k) => map.get(k) ?? null,
    set: (k, v) => {
      map.set(k, v);
      return true;
    },
    remove: (k) => void map.delete(k),
  };
}

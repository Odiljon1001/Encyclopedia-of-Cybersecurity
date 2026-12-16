/**
 * Yangi Node (22+) o‘zining eksperimental `localStorage` global'ini qo‘yadi; `--localstorage-file`
 * berilmasa u `undefined` qaytaradi va jsdom'ning localStorage'ini yopib qo‘yadi.
 * Shunda `localStorage` yaroqsiz bo‘lsa, xotiradagi oddiy Storage o‘rnatamiz (testlar Node versiyasiga bog‘liq bo‘lmasin).
 */
class MemoryStorage {
  private data = new Map<string, string>();
  get length(): number {
    return this.data.size;
  }
  clear(): void {
    this.data.clear();
  }
  getItem(key: string): string | null {
    return this.data.get(key) ?? null;
  }
  key(index: number): string | null {
    return [...this.data.keys()][index] ?? null;
  }
  removeItem(key: string): void {
    this.data.delete(key);
  }
  setItem(key: string, value: string): void {
    this.data.set(key, String(value));
  }
}

function usable(): boolean {
  try {
    const s = (globalThis as { localStorage?: Storage }).localStorage;
    return typeof s?.clear === 'function' && typeof s.getItem === 'function';
  } catch {
    return false;
  }
}

if (!usable()) {
  const storage = new MemoryStorage();
  for (const target of [globalThis, typeof window !== 'undefined' ? window : undefined]) {
    if (!target) continue;
    try {
      Object.defineProperty(target, 'localStorage', { value: storage, configurable: true, writable: true });
    } catch {
      /* o‘rnatib bo‘lmadi — keyingi target */
    }
  }
}

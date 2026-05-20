/**
 * Vitest test setup — patches the test environment with anything jsdom
 * may not provide. Currently: a localStorage polyfill if missing or
 * partial. Keeps tests environment-independent.
 */

function makeStorage(): Storage {
  const data = new Map<string, string>();
  return {
    get length() { return data.size; },
    clear: () => data.clear(),
    getItem: (k: string) => (data.has(k) ? (data.get(k) as string) : null),
    setItem: (k: string, v: string) => { data.set(k, String(v)); },
    removeItem: (k: string) => { data.delete(k); },
    key: (i: number) => Array.from(data.keys())[i] ?? null,
  };
}

if (typeof window !== "undefined") {
  if (typeof window.localStorage?.clear !== "function") {
    Object.defineProperty(window, "localStorage", { value: makeStorage(), configurable: true });
  }
}

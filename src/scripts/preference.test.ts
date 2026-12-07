import { afterEach, describe, expect, it, vi } from 'vitest';
import { remember } from './preference';

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('remember', () => {
  it('stores the value under the key', () => {
    const store = new Map<string, string>();

    vi.stubGlobal('localStorage', {
      setItem: (key: string, value: string) => store.set(key, value),
    });
    remember('theme', 'dark');

    expect(store.get('theme')).toBe('dark');
  });

  it.each([
    ['a full quota', new DOMException('Quota exceeded', 'QuotaExceededError')],
    ['blocked site data', new DOMException('Denied', 'SecurityError')],
    ['a plain error', new TypeError('setItem is not a function')],
  ])('keeps the page running when storage throws %s', (_case, error) => {
    vi.stubGlobal('localStorage', {
      setItem: () => {
        throw error;
      },
    });

    expect(() => remember('motion', 'off')).not.toThrow();
  });

  it('keeps the page running when reading localStorage itself throws', () => {
    vi.stubGlobal('localStorage', undefined);

    expect(() => remember('theme', 'light')).not.toThrow();
  });
});

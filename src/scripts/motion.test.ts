import { afterEach, describe, expect, it, vi } from 'vitest';

afterEach(() => {
  vi.unstubAllGlobals();
  vi.resetModules();
});

async function loadWith(reduced: boolean, motion: string | undefined) {
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: reduced && query === '(prefers-reduced-motion: reduce)',
  }));
  vi.stubGlobal('document', {
    documentElement: { dataset: motion === undefined ? {} : { motion } },
  });

  const { motionAllowed } = await import('./motion');

  return motionAllowed();
}

describe('motionAllowed', () => {
  it.each([
    ['the system asks for reduced motion', true, 'on', false],
    ['the visitor turned animation off', false, 'off', false],
    ['both switches are off', true, 'off', false],
    ['nothing turns it off', false, 'on', true],
    ['no preference has been written yet', false, undefined, true],
    ['the stored value is not on or off', false, 'paused', true],
  ])('when %s', async (_case, reduced, motion, expected) => {
    expect(await loadWith(reduced, motion)).toBe(expected);
  });
});

const reducedQuery = matchMedia('(prefers-reduced-motion: reduce)');

export function motionAllowed(): boolean {
  return (
    !reducedQuery.matches && document.documentElement.dataset.motion !== 'off'
  );
}

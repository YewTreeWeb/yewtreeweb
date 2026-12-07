// Private browsing can make storage throw; preferences then last for the page view only.
export function remember(key: string, value: string): void {
  try {
    localStorage.setItem(key, value);
  } catch {}
}

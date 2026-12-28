/** Saved choice first, then the system setting. */
export function applyTheme(): void {
  let saved: string | null = null;
  try {
    saved = localStorage.getItem('theme');
  } catch {
    // Storage is blocked: follow the system.
  }
  const dark = saved === 'dark' || (saved !== 'light' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.classList.toggle('dark', dark);
}

// Runs before the page is painted, so that the html element already carries the
// visitor's theme. The browser gets the function's text alone, so it must not
// use anything defined outside of it.
export const themeScript = `(${applyTheme.toString()})();`;

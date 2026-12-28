'use client';

import { useSyncExternalStore } from 'react';

// The dark class on <html> is the single source of truth. themeScript sets it
// before the first paint; every page and the bottom menu only read it.
const root = () => document.documentElement;

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(root(), { attributes: true, attributeFilter: ['class'] });
  return () => observer.disconnect();
}

function toggleTheme() {
  const dark = root().classList.toggle('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light');
}

const noSubscription = () => () => {};

export function useDarkMode() {
  // The last argument is the value used for the server HTML and for the first
  // browser render. Both have to match, otherwise React discards the HTML.
  const isDarkMode = useSyncExternalStore(subscribe, () => root().classList.contains('dark'), () => true);
  const isClient = useSyncExternalStore(noSubscription, () => true, () => false);

  return { isDarkMode, isClient, toggleTheme };
}

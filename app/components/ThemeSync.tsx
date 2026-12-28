'use client';
import { useLayoutEffect } from 'react';
import { applyTheme } from '../lib/themeScript';

// The page of a removed product arrives empty and is drawn in the browser, and
// scripts inserted that way never run. Without this the theme would stay unset
// there and on every page opened from it.
export default function ThemeSync() {
  useLayoutEffect(applyTheme, []);
  return null;
}

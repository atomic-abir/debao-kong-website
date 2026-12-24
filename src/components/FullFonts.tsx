'use client';

import { useEffect } from 'react';

/** Loads the complete CJK font lists after the page is ready, so they never delay the first view. */
export function FullFonts() {
  useEffect(() => { void import('./full-fonts'); }, []);
  return null;
}

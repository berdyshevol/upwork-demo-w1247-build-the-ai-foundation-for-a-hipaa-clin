'use client';
import { useEffect, useState } from 'react';

/** False during SSR and until React has attached handlers; controls stay disabled so no click is lost. */
export function useHydrated(): boolean {
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return ready;
}

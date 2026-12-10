'use client';

import { useEffect } from 'react';

import { startMonitoring } from '@/lib/monitoring';

/** Starts browser error reporting once the page is interactive; renders nothing. */
export function Monitoring() {
  useEffect(() => {
    startMonitoring();
  }, []);
  return null;
}

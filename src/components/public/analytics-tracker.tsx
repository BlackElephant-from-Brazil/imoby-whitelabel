'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams } from 'next/navigation';
import { getOrCreateSessionId, track } from '@/lib/analytics/track-client';

/**
 * Mounted once in the public layout. Ensures the session cookie exists
 * and fires page_view on every navigation.
 */
export function AnalyticsTracker() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    getOrCreateSessionId();
  }, []);

  useEffect(() => {
    const fullPath = `${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`;
    if (lastPath.current === fullPath) return;
    lastPath.current = fullPath;
    track({ event_type: 'page_view', path: fullPath });
  }, [pathname, searchParams]);

  return null;
}

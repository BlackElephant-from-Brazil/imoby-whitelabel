'use client';

const COOKIE_NAME = 'imoby_session';
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export type TrackEventType = 'page_view' | 'property_view' | 'contact_click' | 'search_submit';

export type TrackPayload = {
  event_type: TrackEventType;
  path: string;
  property_id?: string | null;
  metadata?: Record<string, unknown>;
};

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]+)`));
  return match ? decodeURIComponent(match[1]) : null;
}

function writeCookie(name: string, value: string, maxAgeSeconds: number) {
  if (typeof document === 'undefined') return;
  const secure = location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${name}=${encodeURIComponent(value)}; Max-Age=${maxAgeSeconds}; Path=/; SameSite=Lax${secure}`;
}

export function getOrCreateSessionId(): string {
  const existing = readCookie(COOKIE_NAME);
  if (existing) return existing;
  const fresh =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  writeCookie(COOKIE_NAME, fresh, COOKIE_MAX_AGE);
  return fresh;
}

/**
 * Fire-and-forget tracker.
 * Uses sendBeacon when available (won't block navigation),
 * otherwise fetch with keepalive.
 */
export function track(payload: TrackPayload): void {
  if (typeof window === 'undefined') return;
  const session_id = getOrCreateSessionId();
  const body = JSON.stringify({ ...payload, session_id });
  const url = '/api/analytics/track';

  try {
    if (navigator.sendBeacon) {
      const blob = new Blob([body], { type: 'application/json' });
      const ok = navigator.sendBeacon(url, blob);
      if (ok) return;
    }
  } catch {
    // fall through
  }
  fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body,
    keepalive: true,
  }).catch(() => {
    /* swallow */
  });
}

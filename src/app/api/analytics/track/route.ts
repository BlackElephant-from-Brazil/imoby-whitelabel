import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { isLikelyBot } from '@/lib/analytics/bot-filter';
import type { Json } from '@/lib/supabase/types';

const bodySchema = z.object({
  event_type: z.enum(['page_view', 'property_view', 'contact_click', 'search_submit']),
  path: z.string().trim().min(1).max(2048),
  session_id: z.string().trim().min(8).max(64),
  property_id: z.string().uuid().optional().nullable(),
  metadata: z.record(z.string(), z.unknown()).optional().nullable(),
});

// In-memory rate limit per session (best-effort, per Netlify function instance).
const RATE_WINDOW_MS = 60_000;
const RATE_MAX_PER_SESSION = 90;
const counters = new Map<string, { count: number; resetAt: number }>();

function checkRate(sessionId: string): boolean {
  const now = Date.now();
  const cur = counters.get(sessionId);
  if (!cur || cur.resetAt <= now) {
    counters.set(sessionId, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  cur.count += 1;
  return cur.count <= RATE_MAX_PER_SESSION;
}

export async function POST(req: Request) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new NextResponse(null, { status: 204 });
  }
  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) return new NextResponse(null, { status: 204 });

  const userAgent = req.headers.get('user-agent');
  if (isLikelyBot(userAgent)) return new NextResponse(null, { status: 204 });

  if (!checkRate(parsed.data.session_id)) {
    return new NextResponse(null, { status: 204 });
  }

  const referer = req.headers.get('referer');
  const country =
    req.headers.get('x-country') ||
    req.headers.get('x-vercel-ip-country') ||
    req.headers.get('x-nf-country') ||
    null;

  const sb = getSupabaseServiceRole();
  await sb
    .from('analytics_events')
    .insert({
      event_type: parsed.data.event_type,
      path: parsed.data.path,
      session_id: parsed.data.session_id,
      property_id: parsed.data.property_id ?? null,
      user_agent: userAgent,
      referer,
      country,
      metadata: (parsed.data.metadata ?? {}) as Json,
    })
    .then(
      () => {},
      () => {},
    );

  return new NextResponse(null, { status: 204 });
}

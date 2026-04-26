import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { periodCutoff, periodDays, type Period } from './period';

export type Kpis = {
  visits: number;
  uniqueVisitors: number;
  propertyViews: number;
  contactClicks: number;
  conversionRate: number; // 0..1
  publishedProperties: number;
  draftProperties: number;
};

export type DailyPoint = {
  day: string; // YYYY-MM-DD
  page_view: number;
  property_view: number;
};

export type TopPropertyRow = {
  id: string;
  code: string;
  title: string;
  slug: string;
  cover_path: string | null;
  views: number;
  clicks: number;
};

export type RecentSearch = {
  id: number;
  occurred_at: string;
  metadata: Record<string, unknown>;
};

export async function getKpis(period: Period): Promise<Kpis> {
  const sb = getSupabaseServiceRole();
  const cutoff = periodCutoff(period).toISOString();

  const [
    { count: visits },
    { count: propertyViews },
    { count: contactClicks },
    { data: distinctRows },
    { count: publishedProperties },
    { count: draftProperties },
  ] = await Promise.all([
    sb
      .from('analytics_events')
      .select('*', { count: 'exact', head: true })
      .eq('event_type', 'page_view')
      .gte('occurred_at', cutoff),
    sb
      .from('analytics_events')
      .select('*', { count: 'exact', head: true })
      .eq('event_type', 'property_view')
      .gte('occurred_at', cutoff),
    sb
      .from('analytics_events')
      .select('*', { count: 'exact', head: true })
      .eq('event_type', 'contact_click')
      .gte('occurred_at', cutoff),
    sb.from('analytics_events').select('session_id').gte('occurred_at', cutoff).limit(50000),
    sb
      .from('properties')
      .select('*', { count: 'exact', head: true })
      .not('published_at', 'is', null),
    sb.from('properties').select('*', { count: 'exact', head: true }).is('published_at', null),
  ]);

  const uniqueVisitors = new Set((distinctRows ?? []).map((r) => r.session_id)).size;
  const pv = propertyViews ?? 0;
  const conversionRate = pv > 0 ? (contactClicks ?? 0) / pv : 0;

  return {
    visits: visits ?? 0,
    uniqueVisitors,
    propertyViews: pv,
    contactClicks: contactClicks ?? 0,
    conversionRate,
    publishedProperties: publishedProperties ?? 0,
    draftProperties: draftProperties ?? 0,
  };
}

/**
 * Daily timeseries of page_view + property_view aggregated client-side.
 * Returns one entry per day in the period, even if zero events.
 */
export async function getDailyTimeseries(period: Period): Promise<DailyPoint[]> {
  const sb = getSupabaseServiceRole();
  const cutoff = periodCutoff(period);
  const days = periodDays(period);

  const { data } = await sb
    .from('analytics_events')
    .select('event_type, occurred_at')
    .in('event_type', ['page_view', 'property_view'])
    .gte('occurred_at', cutoff.toISOString())
    .limit(100000);

  const buckets = new Map<string, { page_view: number; property_view: number }>();
  for (let i = 0; i < days; i++) {
    const d = new Date(cutoff.getTime() + i * 24 * 60 * 60 * 1000);
    const key = d.toISOString().slice(0, 10);
    buckets.set(key, { page_view: 0, property_view: 0 });
  }
  (data ?? []).forEach((row) => {
    const key = (row.occurred_at as string).slice(0, 10);
    const cur = buckets.get(key);
    if (!cur) return;
    if (row.event_type === 'page_view') cur.page_view += 1;
    else if (row.event_type === 'property_view') cur.property_view += 1;
  });
  return Array.from(buckets.entries()).map(([day, v]) => ({ day, ...v }));
}

export async function getTopProperties(period: Period, limit = 10): Promise<TopPropertyRow[]> {
  const sb = getSupabaseServiceRole();
  const cutoff = periodCutoff(period).toISOString();

  const [{ data: viewRows }, { data: clickRows }] = await Promise.all([
    sb
      .from('analytics_events')
      .select('property_id')
      .eq('event_type', 'property_view')
      .not('property_id', 'is', null)
      .gte('occurred_at', cutoff)
      .limit(100000),
    sb
      .from('analytics_events')
      .select('property_id')
      .eq('event_type', 'contact_click')
      .not('property_id', 'is', null)
      .gte('occurred_at', cutoff)
      .limit(100000),
  ]);

  const views = new Map<string, number>();
  (viewRows ?? []).forEach((r) => {
    if (!r.property_id) return;
    views.set(r.property_id, (views.get(r.property_id) ?? 0) + 1);
  });
  const clicks = new Map<string, number>();
  (clickRows ?? []).forEach((r) => {
    if (!r.property_id) return;
    clicks.set(r.property_id, (clicks.get(r.property_id) ?? 0) + 1);
  });

  const ids = Array.from(views.keys());
  if (ids.length === 0) return [];

  const [{ data: properties }, { data: covers }] = await Promise.all([
    sb.from('properties').select('id, code, title, slug').in('id', ids),
    sb
      .from('property_images')
      .select('property_id, storage_path')
      .in('property_id', ids)
      .eq('is_cover', true),
  ]);

  const coverByProp = new Map<string, string>();
  (covers ?? []).forEach((c) => coverByProp.set(c.property_id, c.storage_path));

  return (properties ?? [])
    .map((p) => ({
      id: p.id,
      code: p.code,
      title: p.title,
      slug: p.slug,
      cover_path: coverByProp.get(p.id) ?? null,
      views: views.get(p.id) ?? 0,
      clicks: clicks.get(p.id) ?? 0,
    }))
    .sort((a, b) => b.views - a.views)
    .slice(0, limit);
}

export async function getRecentSearches(limit = 10): Promise<RecentSearch[]> {
  const sb = getSupabaseServiceRole();
  const { data } = await sb
    .from('analytics_events')
    .select('id, occurred_at, metadata')
    .eq('event_type', 'search_submit')
    .order('occurred_at', { ascending: false })
    .limit(limit);
  return (data ?? []).map((r) => ({
    id: r.id,
    occurred_at: r.occurred_at,
    metadata: (r.metadata ?? {}) as Record<string, unknown>,
  }));
}

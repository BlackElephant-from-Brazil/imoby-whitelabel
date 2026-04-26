'use client';

import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { PERIOD_LABELS, PERIODS, type Period } from '@/lib/analytics/period';
import { cn } from '@/lib/utils';

export function PeriodTabs({ current }: { current: Period }) {
  const params = useSearchParams();

  function buildHref(p: Period): string {
    const next = new URLSearchParams(params.toString());
    if (p === '30d') next.delete('periodo');
    else next.set('periodo', p);
    const qs = next.toString();
    return `/admin${qs ? `?${qs}` : ''}`;
  }

  return (
    <nav className="border-border bg-card flex items-center gap-1 border p-1">
      {PERIODS.map((p) => (
        <Link
          key={p}
          href={buildHref(p)}
          className={cn(
            'px-3 py-1.5 text-xs font-medium tracking-wide uppercase transition-colors',
            current === p
              ? 'bg-foreground text-background'
              : 'text-foreground/60 hover:text-foreground',
          )}
        >
          {PERIOD_LABELS[p]}
        </Link>
      ))}
    </nav>
  );
}

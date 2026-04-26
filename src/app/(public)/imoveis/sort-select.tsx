'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { SORT_KEYS, SORT_LABELS, type SortKey } from '@/lib/properties/filter-parser';

export function SortSelect({ current }: { current: SortKey }) {
  const router = useRouter();
  const params = useSearchParams();

  function onChange(value: SortKey) {
    const next = new URLSearchParams(params.toString());
    if (value === 'recentes') next.delete('ordem');
    else next.set('ordem', value);
    next.delete('pagina');
    router.push(`/imoveis?${next.toString()}`);
  }

  return (
    <div className="flex items-center gap-2 text-sm">
      <label className="text-foreground/55 text-xs tracking-wide uppercase" htmlFor="sort">
        Ordenar por
      </label>
      <select
        id="sort"
        value={current}
        onChange={(e) => onChange(e.target.value as SortKey)}
        className="border-input bg-card focus-visible:outline-ring/30 h-9 border px-2 text-sm focus-visible:outline-2"
      >
        {SORT_KEYS.map((k) => (
          <option key={k} value={k}>
            {SORT_LABELS[k]}
          </option>
        ))}
      </select>
    </div>
  );
}

'use client';

import { useEffect, useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  ALL_CATEGORIES,
  CATEGORY_LABELS,
  TYPES_BY_CATEGORY,
  TYPE_LABELS,
} from '@/lib/properties/constants';
import { serializeFilters } from '@/lib/properties/filter-parser';
import type { CityLite, NeighborhoodLite } from '@/lib/properties/public-queries';
import type { PropertyType } from '@/lib/supabase/types';
import { track } from '@/lib/analytics/track-client';

type Props = {
  cities: CityLite[];
};

export function HomeSearchForm({ cities }: Props) {
  const router = useRouter();
  const [type, setType] = useState<PropertyType | ''>('');
  const [citySlug, setCitySlug] = useState<string>('');
  const [neighborhoodSlugs, setNeighborhoodSlugs] = useState<string[]>([]);
  const [neighborhoods, setNeighborhoods] = useState<NeighborhoodLite[]>([]);
  const [loadingNbs, setLoadingNbs] = useState(false);
  const [isPending, startTransition] = useTransition();

  // Fetch neighborhoods when city changes.
  useEffect(() => {
    if (!citySlug) {
      setNeighborhoods([]);
      setNeighborhoodSlugs([]);
      return;
    }
    setLoadingNbs(true);
    fetch(`/api/public/neighborhoods?cidade=${encodeURIComponent(citySlug)}`)
      .then((r) => r.json())
      .then((data: { neighborhoods: NeighborhoodLite[] }) => {
        setNeighborhoods(data.neighborhoods ?? []);
        setNeighborhoodSlugs([]);
      })
      .catch(() => setNeighborhoods([]))
      .finally(() => setLoadingNbs(false));
  }, [citySlug]);

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    const qs = serializeFilters({
      tipos: type ? [type] : [],
      cidadeSlug: citySlug || null,
      bairrosSlugs: neighborhoodSlugs,
    });
    track({
      event_type: 'search_submit',
      path: '/',
      metadata: {
        source: 'home',
        tipo: type || null,
        cidade: citySlug || null,
        bairros: neighborhoodSlugs,
      },
    });
    startTransition(() => {
      router.push(`/imoveis${qs ? `?${qs}` : ''}`);
    });
  }

  function toggleNeighborhood(slug: string) {
    setNeighborhoodSlugs((prev) =>
      prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug],
    );
  }

  return (
    <form
      onSubmit={onSubmit}
      className="bg-card shadow-float relative -mt-12 grid gap-6 p-8 md:grid-cols-12 lg:gap-8 lg:p-10"
    >
      <FieldGroup label="Tipo" className="md:col-span-3">
        <select
          value={type}
          onChange={(e) => setType(e.target.value as PropertyType | '')}
          className="border-input bg-card focus-visible:outline-ring/30 h-11 w-full border px-3 text-sm focus-visible:outline-2"
        >
          <option value="">Qualquer tipo</option>
          {ALL_CATEGORIES.map((cat) => (
            <optgroup key={cat} label={CATEGORY_LABELS[cat]}>
              {TYPES_BY_CATEGORY[cat].map((t) => (
                <option key={t} value={t}>
                  {TYPE_LABELS[t]}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </FieldGroup>

      <FieldGroup label="Cidade" className="md:col-span-3">
        <select
          value={citySlug}
          onChange={(e) => setCitySlug(e.target.value)}
          className="border-input bg-card focus-visible:outline-ring/30 h-11 w-full border px-3 text-sm focus-visible:outline-2"
        >
          <option value="">Qualquer cidade</option>
          {cities.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name} — {c.state_code}
            </option>
          ))}
        </select>
      </FieldGroup>

      <FieldGroup label="Bairro" className="md:col-span-4">
        <NeighborhoodMulti
          neighborhoods={neighborhoods}
          loading={loadingNbs}
          disabled={!citySlug}
          selected={neighborhoodSlugs}
          onToggle={toggleNeighborhood}
        />
      </FieldGroup>

      <div className="md:col-span-2 md:flex md:items-end">
        <Button type="submit" disabled={isPending} className="h-11 w-full gap-2">
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Search className="h-4 w-4" />
          )}
          Buscar
        </Button>
      </div>
    </form>
  );
}

function FieldGroup({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={className}>
      <p className="text-eyebrow mb-3">{label}</p>
      {children}
    </div>
  );
}

function NeighborhoodMulti({
  neighborhoods,
  loading,
  disabled,
  selected,
  onToggle,
}: {
  neighborhoods: NeighborhoodLite[];
  loading: boolean;
  disabled: boolean;
  selected: string[];
  onToggle: (slug: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const summary = useMemo(() => {
    if (selected.length === 0) return 'Qualquer bairro';
    if (selected.length === 1) {
      const nb = neighborhoods.find((n) => n.slug === selected[0]);
      return nb?.name ?? '1 bairro';
    }
    return `${selected.length} bairros`;
  }, [selected, neighborhoods]);

  if (disabled) {
    return (
      <div className="border-input bg-muted/30 text-foreground/45 flex h-11 items-center border px-3 text-sm">
        Selecione uma cidade primeiro
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        className="border-input bg-card focus-visible:outline-ring/30 flex h-11 w-full items-center justify-between border px-3 text-left text-sm focus-visible:outline-2"
      >
        <span className={selected.length > 0 ? 'text-foreground' : 'text-foreground/55'}>
          {summary}
        </span>
        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      </button>
      {open && (
        <div
          onMouseLeave={() => setOpen(false)}
          className="bg-card border-border shadow-float absolute top-full right-0 left-0 z-30 mt-1 max-h-64 overflow-auto border"
        >
          {neighborhoods.length === 0 ? (
            <p className="text-foreground/55 p-3 text-xs">Sem bairros disponíveis.</p>
          ) : (
            <ul>
              {neighborhoods.map((nb) => {
                const checked = selected.includes(nb.slug);
                return (
                  <li key={nb.id}>
                    <label className="hover:bg-muted flex cursor-pointer items-center gap-2 px-3 py-2 text-sm">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => onToggle(nb.slug)}
                        className="border-border accent-foreground h-4 w-4"
                      />
                      <span>{nb.name}</span>
                    </label>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

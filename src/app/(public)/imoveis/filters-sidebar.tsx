'use client';

import { useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, Filter, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  ALL_AMENITIES,
  ALL_CATEGORIES,
  AMENITY_LABELS,
  CATEGORY_LABELS,
  TYPES_BY_CATEGORY,
  TYPE_LABELS,
} from '@/lib/properties/constants';
import { serializeFilters, type PublicFilters } from '@/lib/properties/filter-parser';
import { track } from '@/lib/analytics/track-client';
import type { CityLite, NeighborhoodLite } from '@/lib/properties/public-queries';
import type { Amenity, PropertyCategory, PropertyType } from '@/lib/supabase/types';
import { cn } from '@/lib/utils';

type Props = {
  filters: PublicFilters;
  cities: CityLite[];
  initialNeighborhoods: NeighborhoodLite[];
};

export function FiltersSidebar({ filters, cities, initialNeighborhoods }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false); // mobile drawer
  const [draft, setDraft] = useState<PublicFilters>(filters);
  const [neighborhoods, setNeighborhoods] = useState<NeighborhoodLite[]>(initialNeighborhoods);
  const [, startTransition] = useTransition();

  useEffect(() => {
    setDraft(filters);
  }, [filters]);

  useEffect(() => {
    if (!draft.cidadeSlug) {
      setNeighborhoods([]);
      return;
    }
    if (draft.cidadeSlug === filters.cidadeSlug) {
      setNeighborhoods(initialNeighborhoods);
      return;
    }
    fetch(`/api/public/neighborhoods?cidade=${encodeURIComponent(draft.cidadeSlug)}`)
      .then((r) => r.json())
      .then((data: { neighborhoods: NeighborhoodLite[] }) =>
        setNeighborhoods(data.neighborhoods ?? []),
      )
      .catch(() => setNeighborhoods([]));
  }, [draft.cidadeSlug, filters.cidadeSlug, initialNeighborhoods]);

  function apply(next: PublicFilters) {
    track({
      event_type: 'search_submit',
      path: '/imoveis',
      metadata: {
        source: 'sidebar',
        finalidade: next.finalidade,
        categoria: next.categoria,
        tipos: next.tipos,
        cidade: next.cidadeSlug,
        bairros: next.bairrosSlugs,
        precoMin: next.precoMin,
        precoMax: next.precoMax,
        quartosMin: next.quartosMin,
        banheirosMin: next.banheirosMin,
        vagasMin: next.vagasMin,
        areaMin: next.areaMin,
        areaMax: next.areaMax,
        comodidades: next.comodidades,
        q: next.q || null,
      },
    });
    startTransition(() => {
      router.push(`/imoveis?${serializeFilters({ ...next, pagina: 1 })}`);
    });
    setOpen(false);
  }

  function reset() {
    router.push('/imoveis');
    setOpen(false);
  }

  const content = (
    <div className="space-y-7 text-sm">
      <FilterGroup title="Finalidade">
        <div className="flex gap-2">
          {(['alugar', 'comprar'] as const).map((p) => (
            <ChipToggle
              key={p}
              checked={draft.finalidade === p}
              onClick={() => setDraft((d) => ({ ...d, finalidade: d.finalidade === p ? null : p }))}
              label={p === 'alugar' ? 'Alugar' : 'Comprar'}
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Categoria">
        <select
          value={draft.categoria ?? ''}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              categoria: (e.target.value || null) as PropertyCategory | null,
              tipos: [],
            }))
          }
          className="border-input bg-card focus-visible:outline-ring/30 h-9 w-full border px-2 text-sm focus-visible:outline-2"
        >
          <option value="">Todas</option>
          {ALL_CATEGORIES.map((c) => (
            <option key={c} value={c}>
              {CATEGORY_LABELS[c]}
            </option>
          ))}
        </select>
      </FilterGroup>

      <FilterGroup title="Tipo">
        <div className="flex flex-wrap gap-1.5">
          {(draft.categoria ? TYPES_BY_CATEGORY[draft.categoria] : []).length === 0
            ? ALL_CATEGORIES.flatMap((c) => TYPES_BY_CATEGORY[c]).map((t) => (
                <ChipToggle
                  key={t}
                  checked={draft.tipos.includes(t)}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      tipos: d.tipos.includes(t) ? d.tipos.filter((x) => x !== t) : [...d.tipos, t],
                    }))
                  }
                  label={TYPE_LABELS[t]}
                  small
                />
              ))
            : (TYPES_BY_CATEGORY[draft.categoria!] as PropertyType[]).map((t) => (
                <ChipToggle
                  key={t}
                  checked={draft.tipos.includes(t)}
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      tipos: d.tipos.includes(t) ? d.tipos.filter((x) => x !== t) : [...d.tipos, t],
                    }))
                  }
                  label={TYPE_LABELS[t]}
                  small
                />
              ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Cidade">
        <select
          value={draft.cidadeSlug ?? ''}
          onChange={(e) =>
            setDraft((d) => ({
              ...d,
              cidadeSlug: e.target.value || null,
              bairrosSlugs: [],
            }))
          }
          className="border-input bg-card focus-visible:outline-ring/30 h-9 w-full border px-2 text-sm focus-visible:outline-2"
        >
          <option value="">Todas</option>
          {cities.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name} — {c.state_code}
            </option>
          ))}
        </select>
      </FilterGroup>

      {draft.cidadeSlug && neighborhoods.length > 0 && (
        <FilterGroup title="Bairro">
          <ul className="max-h-48 space-y-1 overflow-auto pr-1">
            {neighborhoods.map((nb) => (
              <li key={nb.id}>
                <label className="hover:bg-muted flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1">
                  <input
                    type="checkbox"
                    checked={draft.bairrosSlugs.includes(nb.slug)}
                    onChange={() =>
                      setDraft((d) => ({
                        ...d,
                        bairrosSlugs: d.bairrosSlugs.includes(nb.slug)
                          ? d.bairrosSlugs.filter((s) => s !== nb.slug)
                          : [...d.bairrosSlugs, nb.slug],
                      }))
                    }
                    className="border-border accent-foreground h-4 w-4"
                  />
                  <span>{nb.name}</span>
                </label>
              </li>
            ))}
          </ul>
        </FilterGroup>
      )}

      <FilterGroup title="Preço (R$)">
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={draft.precoMin ?? ''}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                precoMin: e.target.value ? Number(e.target.value) : null,
              }))
            }
            className="h-9"
          />
          <Input
            type="number"
            placeholder="Max"
            value={draft.precoMax ?? ''}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                precoMax: e.target.value ? Number(e.target.value) : null,
              }))
            }
            className="h-9"
          />
        </div>
      </FilterGroup>

      <MinNumberGroup
        title="Quartos"
        value={draft.quartosMin}
        options={[1, 2, 3, 4]}
        onChange={(v) => setDraft((d) => ({ ...d, quartosMin: v }))}
      />
      <MinNumberGroup
        title="Banheiros"
        value={draft.banheirosMin}
        options={[1, 2, 3]}
        onChange={(v) => setDraft((d) => ({ ...d, banheirosMin: v }))}
      />
      <MinNumberGroup
        title="Vagas"
        value={draft.vagasMin}
        options={[1, 2, 3]}
        onChange={(v) => setDraft((d) => ({ ...d, vagasMin: v }))}
      />

      <FilterGroup title="Área (m²)">
        <div className="grid grid-cols-2 gap-2">
          <Input
            type="number"
            placeholder="Min"
            value={draft.areaMin ?? ''}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                areaMin: e.target.value ? Number(e.target.value) : null,
              }))
            }
            className="h-9"
          />
          <Input
            type="number"
            placeholder="Max"
            value={draft.areaMax ?? ''}
            onChange={(e) =>
              setDraft((d) => ({
                ...d,
                areaMax: e.target.value ? Number(e.target.value) : null,
              }))
            }
            className="h-9"
          />
        </div>
      </FilterGroup>

      <FilterGroup title="Comodidades">
        <div className="flex flex-wrap gap-1.5">
          {ALL_AMENITIES.map((a) => (
            <ChipToggle
              key={a}
              checked={draft.comodidades.includes(a)}
              onClick={() =>
                setDraft((d) => ({
                  ...d,
                  comodidades: d.comodidades.includes(a)
                    ? d.comodidades.filter((x) => x !== a)
                    : [...d.comodidades, a as Amenity],
                }))
              }
              label={AMENITY_LABELS[a]}
              small
            />
          ))}
        </div>
      </FilterGroup>

      <FilterGroup title="Busca livre">
        <Input
          value={draft.q}
          onChange={(e) => setDraft((d) => ({ ...d, q: e.target.value }))}
          placeholder="Código, palavra-chave…"
          className="h-9"
        />
      </FilterGroup>

      <div className="flex flex-col gap-2 pt-2">
        <Button onClick={() => apply(draft)} className="h-10">
          Aplicar filtros
        </Button>
        <Button variant="outline" onClick={reset} className="h-9 gap-2">
          <RotateCcw className="h-3.5 w-3.5" />
          Limpar tudo
        </Button>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop */}
      <div className="hidden lg:block">{content}</div>

      {/* Mobile trigger */}
      <div className="lg:hidden">
        <Button onClick={() => setOpen(true)} variant="outline" className="h-10 w-full gap-2">
          <Filter className="h-4 w-4" />
          Filtros
        </Button>
      </div>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/40" onClick={() => setOpen(false)} />
          <div className="bg-background absolute inset-y-0 right-0 flex w-full max-w-sm flex-col overflow-y-auto p-6">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-2xl">Filtros</h2>
              <button
                type="button"
                onClick={() => setOpen(false)}
                className="text-foreground/55 hover:text-foreground text-sm"
              >
                Fechar
              </button>
            </div>
            {content}
          </div>
        </div>
      )}
    </>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="text-foreground/55 text-[11px] font-medium tracking-[0.16em] uppercase">
        {title}
      </h3>
      {children}
    </div>
  );
}

function MinNumberGroup({
  title,
  value,
  options,
  onChange,
}: {
  title: string;
  value: number | null;
  options: number[];
  onChange: (v: number | null) => void;
}) {
  return (
    <FilterGroup title={`${title} (mín)`}>
      <div className="flex gap-1.5">
        {options.map((n) => (
          <button
            key={n}
            type="button"
            onClick={() => onChange(value === n ? null : n)}
            className={cn(
              'border-border h-8 flex-1 border text-xs',
              value === n
                ? 'bg-foreground text-background border-foreground'
                : 'bg-card text-foreground/70 hover:border-foreground/40',
            )}
          >
            {n === options[options.length - 1] ? `${n}+` : n}
          </button>
        ))}
      </div>
    </FilterGroup>
  );
}

function ChipToggle({
  checked,
  onClick,
  label,
  small,
}: {
  checked: boolean;
  onClick: () => void;
  label: string;
  small?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'border transition-colors',
        small ? 'px-2 py-1 text-[11px]' : 'px-3 py-1.5 text-xs',
        checked
          ? 'border-foreground bg-foreground text-background'
          : 'border-border bg-card text-foreground/70 hover:border-foreground/40 hover:text-foreground',
      )}
    >
      {label}
      {checked && <ChevronDown className="ml-1 inline h-3 w-3 rotate-180" />}
    </button>
  );
}

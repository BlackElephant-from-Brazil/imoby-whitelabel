'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useTransition, useState } from 'react';
import { ChevronLeft, ChevronRight, ImageOff, MoreHorizontal } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import {
  publishPropertyAction,
  setPropertyStatusAction,
  toggleFeaturedAction,
} from '@/lib/properties/actions';
import {
  ALL_CATEGORIES,
  ALL_STATUSES,
  CATEGORY_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
} from '@/lib/properties/constants';
import { formatBRL } from '@/lib/format/brl';
import { publicStorageUrl } from '@/lib/storage/public-url';
import type { PropertyListItem } from '@/lib/properties/queries';
import type { PropertyStatus } from '@/lib/supabase/types';
import { cn } from '@/lib/utils';

type Filters = {
  status: string;
  finalidade: string;
  category: string;
  q: string;
};

type Props = {
  items: PropertyListItem[];
  total: number;
  page: number;
  pageSize: number;
  filters: Filters;
};

export function PropertyList({ items, total, page, pageSize, filters }: Props) {
  const router = useRouter();
  const params = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(filters.q);

  function setParam(name: string, value: string | null) {
    const next = new URLSearchParams(params.toString());
    if (value && value !== 'all' && value !== '') next.set(name, value);
    else next.delete(name);
    if (name !== 'page') next.delete('page');
    router.push(`/admin/imoveis?${next.toString()}`);
  }

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="space-y-4">
      <Card className="border-border bg-card flex flex-wrap items-end gap-3 p-4 shadow-none">
        <div className="min-w-[180px] flex-1">
          <label className="text-foreground/55 mb-1 block text-[11px] font-medium tracking-wide uppercase">
            Busca
          </label>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setParam('q', searchTerm);
            }}
          >
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Código, título…"
              className="h-9"
            />
          </form>
        </div>
        <SelectFilter
          label="Status"
          value={filters.status}
          onChange={(v) => setParam('status', v)}
          options={[
            { value: 'all', label: 'Todos' },
            ...ALL_STATUSES.map((s) => ({ value: s, label: STATUS_LABELS[s] })),
          ]}
        />
        <SelectFilter
          label="Finalidade"
          value={filters.finalidade}
          onChange={(v) => setParam('finalidade', v)}
          options={[
            { value: 'all', label: 'Todas' },
            { value: 'rent', label: 'Para alugar' },
            { value: 'sale', label: 'Para vender' },
          ]}
        />
        <SelectFilter
          label="Categoria"
          value={filters.category}
          onChange={(v) => setParam('category', v)}
          options={[
            { value: 'all', label: 'Todas' },
            ...ALL_CATEGORIES.map((c) => ({ value: c, label: CATEGORY_LABELS[c] })),
          ]}
        />
      </Card>

      {items.length === 0 ? (
        <Card className="border-border bg-card border-dashed p-12 text-center shadow-none">
          <p className="text-foreground/60 text-sm">
            Nenhum imóvel encontrado com os filtros atuais.
          </p>
        </Card>
      ) : (
        <Card className="border-border bg-card overflow-hidden p-0 shadow-none">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/50 border-border border-b text-left">
                <tr className="text-foreground/55 text-[11px] font-medium tracking-[0.14em] uppercase">
                  <th className="px-4 py-3">Imóvel</th>
                  <th className="px-4 py-3">Tipo</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3">Finalidade</th>
                  <th className="px-4 py-3">Preço</th>
                  <th className="px-4 py-3">Destaque</th>
                  <th className="px-4 py-3 text-right">Ações</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item) => (
                  <PropertyRow key={item.id} item={item} />
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between text-sm">
          <span className="text-foreground/55">
            Página {page} de {totalPages}
          </span>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setParam('page', String(page - 1))}
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setParam('page', String(page + 1))}
            >
              Próxima
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function SelectFilter({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  options: { value: string; label: string }[];
}) {
  return (
    <div className="min-w-[140px]">
      <label className="text-foreground/55 mb-1 block text-[11px] font-medium tracking-wide uppercase">
        {label}
      </label>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="border-input bg-card focus-visible:outline-ring/30 h-9 w-full border px-2 text-sm focus-visible:outline-2"
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
}

function PropertyRow({ item }: { item: PropertyListItem }) {
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);

  const purposeBadges: string[] = [];
  if (item.for_rent) purposeBadges.push('Aluguel');
  if (item.for_sale) purposeBadges.push('Venda');

  const priceLabel = item.for_sale
    ? formatBRL(item.sale_price)
    : item.for_rent
      ? `${formatBRL(item.rent_price)}/mês`
      : '—';

  const cover = item.cover ? publicStorageUrl('properties', item.cover.storage_path) : null;
  const isPublished = !!item.published_at;

  return (
    <tr className="border-border/60 hover:bg-muted/30 border-b last:border-b-0">
      <td className="px-4 py-3">
        <Link
          href={`/admin/imoveis/${item.id}`}
          className="hover:text-foreground/80 flex items-center gap-3"
        >
          <div className="bg-muted relative h-12 w-16 shrink-0 overflow-hidden">
            {cover ? (
              <Image src={cover} alt="" fill sizes="64px" className="object-cover" unoptimized />
            ) : (
              <div className="text-foreground/30 flex h-full items-center justify-center">
                <ImageOff className="h-4 w-4" />
              </div>
            )}
          </div>
          <div>
            <div className="text-foreground/55 font-mono text-[11px]">{item.code}</div>
            <div className="font-medium">{item.title}</div>
            {item.city_name && (
              <div className="text-foreground/55 text-xs">
                {item.neighborhood_name ? `${item.neighborhood_name} · ` : ''}
                {item.city_name}
              </div>
            )}
          </div>
        </Link>
      </td>
      <td className="text-foreground/75 px-4 py-3">{TYPE_LABELS[item.type]}</td>
      <td className="px-4 py-3">
        <span
          className={cn(
            'inline-flex items-center border px-2 py-0.5 text-[11px] tracking-wide uppercase',
            item.status === 'available' && 'border-green-700/30 bg-green-50 text-green-900',
            item.status === 'reserved' && 'border-amber-700/30 bg-amber-50 text-amber-900',
            item.status === 'rented' && 'border-blue-700/30 bg-blue-50 text-blue-900',
            item.status === 'sold' && 'border-violet-700/30 bg-violet-50 text-violet-900',
            item.status === 'inactive' && 'border-border bg-muted text-foreground/60',
          )}
        >
          {STATUS_LABELS[item.status]}
        </span>
        {!isPublished && (
          <span className="text-foreground/55 ml-2 text-[11px] italic">rascunho</span>
        )}
      </td>
      <td className="text-foreground/75 px-4 py-3">{purposeBadges.join(' · ') || '—'}</td>
      <td className="px-4 py-3 font-medium tabular-nums">{priceLabel}</td>
      <td className="px-4 py-3">
        {item.is_main_featured && (
          <span className="bg-foreground text-background mr-1 inline-flex px-1.5 py-0.5 text-[10px] tracking-wide uppercase">
            Principal
          </span>
        )}
        {item.is_featured && (
          <span className="border-foreground/30 inline-flex border px-1.5 py-0.5 text-[10px] tracking-wide uppercase">
            Destaque
          </span>
        )}
      </td>
      <td className="px-4 py-3 text-right">
        <div className="relative inline-block">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => setOpen((v) => !v)}
            disabled={isPending}
            className="h-8 px-2"
            aria-label="Mais ações"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
          {open && (
            <div
              onMouseLeave={() => setOpen(false)}
              className="bg-card border-border shadow-float absolute top-full right-0 z-20 mt-1 w-52 border py-1 text-left text-sm"
            >
              <Link
                href={`/admin/imoveis/${item.id}`}
                className="hover:bg-muted block px-3 py-2"
                onClick={() => setOpen(false)}
              >
                Editar
              </Link>
              <button
                type="button"
                className="hover:bg-muted block w-full px-3 py-2 text-left"
                onClick={() => {
                  setOpen(false);
                  startTransition(() => publishPropertyAction(item.id, !isPublished));
                }}
              >
                {isPublished ? 'Despublicar' : 'Publicar'}
              </button>
              <button
                type="button"
                className="hover:bg-muted block w-full px-3 py-2 text-left"
                onClick={() => {
                  setOpen(false);
                  startTransition(() => toggleFeaturedAction(item.id, !item.is_featured));
                }}
              >
                {item.is_featured ? 'Remover de destaque' : 'Marcar como destaque'}
              </button>
              <button
                type="button"
                className="hover:bg-muted block w-full px-3 py-2 text-left"
                onClick={() => {
                  setOpen(false);
                  const next: PropertyStatus =
                    item.status === 'inactive' ? 'available' : 'inactive';
                  startTransition(() => setPropertyStatusAction(item.id, next));
                }}
              >
                {item.status === 'inactive' ? 'Reativar' : 'Arquivar'}
              </button>
            </div>
          )}
        </div>
      </td>
    </tr>
  );
}

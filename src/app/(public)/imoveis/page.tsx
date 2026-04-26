import Link from 'next/link';
import { parsePublicFilters, serializeFilters } from '@/lib/properties/filter-parser';
import {
  getPublishedCities,
  getPublishedNeighborhoods,
  searchPublishedProperties,
} from '@/lib/properties/public-queries';
import { PropertyCard } from '@/components/public/property-card';
import { FiltersSidebar } from './filters-sidebar';
import { SortSelect } from './sort-select';
import { Pagination } from './pagination';

export const revalidate = 60;

export const metadata = {
  title: 'Imóveis',
  description: 'Catálogo completo de imóveis para alugar e comprar.',
};

export default async function ImoveisPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const filters = parsePublicFilters(sp);

  const [{ items, total, page, pageSize }, cities, neighborhoods] = await Promise.all([
    searchPublishedProperties(filters),
    getPublishedCities(),
    filters.cidadeSlug ? getPublishedNeighborhoods(filters.cidadeSlug) : Promise.resolve([]),
  ]);

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <div className="bg-background">
      <section className="mx-auto max-w-7xl px-6 pt-12 pb-6 lg:px-10 lg:pt-20">
        <p className="text-eyebrow mb-4">Catálogo</p>
        <h1 className="text-display-2 text-foreground">Encontre seu próximo imóvel.</h1>
        <p className="text-foreground/60 mt-3 text-sm">
          {total} {total === 1 ? 'imóvel disponível' : 'imóveis disponíveis'}.
        </p>
      </section>

      <section className="mx-auto grid max-w-7xl grid-cols-1 gap-10 px-6 pb-24 lg:grid-cols-[280px_1fr] lg:px-10">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <FiltersSidebar filters={filters} cities={cities} initialNeighborhoods={neighborhoods} />
        </aside>

        <div>
          <div className="border-border/60 mb-6 flex flex-wrap items-center justify-between gap-3 border-b pb-4">
            <span className="text-foreground/60 text-sm">
              {total} {total === 1 ? 'resultado' : 'resultados'}
              {totalPages > 1 && ` · página ${page} de ${totalPages}`}
            </span>
            <SortSelect current={filters.ordem} />
          </div>

          {items.length === 0 ? (
            <div className="border-border bg-card border border-dashed p-12 text-center">
              <p className="font-display text-foreground text-2xl">
                Nenhum imóvel para esses filtros.
              </p>
              <p className="text-foreground/60 mt-2 text-sm">
                Tente limpar alguns critérios ou{' '}
                <Link href="/imoveis" className="underline underline-offset-4">
                  ver todos os imóveis
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {items.map((p) => (
                <PropertyCard key={p.id} property={p} />
              ))}
            </div>
          )}

          {totalPages > 1 && (
            <div className="mt-12">
              <Pagination
                page={page}
                totalPages={totalPages}
                buildHref={(p) => `/imoveis?${serializeFilters({ ...filters, pagina: p })}`}
              />
            </div>
          )}
        </div>
      </section>
    </div>
  );
}

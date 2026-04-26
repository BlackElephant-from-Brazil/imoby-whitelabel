import Link from 'next/link';
import { Plus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { listAdminProperties } from '@/lib/properties/queries';
import type { PropertyStatus } from '@/lib/supabase/types';
import { PropertyList } from './property-list';

export const dynamic = 'force-dynamic';

type SearchParams = {
  status?: string;
  finalidade?: string;
  category?: string;
  q?: string;
  page?: string;
};

export default async function ImoveisPage({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const page = Number(params.page || '1') || 1;
  const data = await listAdminProperties({
    status: (params.status as PropertyStatus | 'all' | undefined) ?? 'all',
    finalidade: (params.finalidade as 'rent' | 'sale' | 'all' | undefined) ?? 'all',
    category:
      (params.category as 'all' | 'residential' | 'commercial' | 'mixed' | undefined) ?? 'all',
    q: params.q,
    page,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-foreground/55 mb-1 text-xs font-medium tracking-[0.18em] uppercase">
            Catálogo
          </p>
          <h1 className="font-display text-3xl tracking-tight">Imóveis</h1>
          <p className="text-foreground/60 mt-2 text-sm">
            {data.total} {data.total === 1 ? 'imóvel cadastrado' : 'imóveis cadastrados'}.
          </p>
        </div>
        <Button asChild className="h-10 gap-2">
          <Link href="/admin/imoveis/novo">
            <Plus className="h-4 w-4" />
            Novo imóvel
          </Link>
        </Button>
      </div>

      <PropertyList
        items={data.items}
        total={data.total}
        page={data.page}
        pageSize={data.pageSize}
        filters={{
          status: params.status ?? 'all',
          finalidade: params.finalidade ?? 'all',
          category: params.category ?? 'all',
          q: params.q ?? '',
        }}
      />
    </div>
  );
}

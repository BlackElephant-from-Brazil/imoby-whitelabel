import Link from 'next/link';
import Image from 'next/image';
import { ImageOff } from 'lucide-react';
import { Card } from '@/components/ui/card';
import {
  getDailyTimeseries,
  getKpis,
  getRecentSearches,
  getTopProperties,
} from '@/lib/analytics/queries';
import { parsePeriod, PERIOD_LABELS } from '@/lib/analytics/period';
import { publicStorageUrl } from '@/lib/storage/public-url';
import { PeriodTabs } from './period-tabs';
import { VisitsChart } from './visits-chart';

export const dynamic = 'force-dynamic';

type Search = { periodo?: string };

export default async function AdminDashboardPage({
  searchParams,
}: {
  searchParams: Promise<Search>;
}) {
  const sp = await searchParams;
  const period = parsePeriod(sp.periodo);

  const [kpis, daily, top, searches] = await Promise.all([
    getKpis(period),
    getDailyTimeseries(period),
    getTopProperties(period, 10),
    getRecentSearches(10),
  ]);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-foreground/55 mb-1 text-xs font-medium tracking-[0.18em] uppercase">
            Visão geral
          </p>
          <h1 className="font-display text-3xl tracking-tight">Dashboard</h1>
          <p className="text-foreground/60 mt-2 text-sm">
            Métricas dos últimos {PERIOD_LABELS[period].toLowerCase()}.
          </p>
        </div>
        <PeriodTabs current={period} />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        <Kpi label="Visitas" value={kpis.visits.toLocaleString('pt-BR')} />
        <Kpi label="Visitantes únicos" value={kpis.uniqueVisitors.toLocaleString('pt-BR')} />
        <Kpi label="Visualizações de imóveis" value={kpis.propertyViews.toLocaleString('pt-BR')} />
        <Kpi label="Cliques em contato" value={kpis.contactClicks.toLocaleString('pt-BR')} />
        <Kpi
          label="Conversão"
          value={`${(kpis.conversionRate * 100).toFixed(1).replace('.', ',')}%`}
          hint="cliques / visualizações"
        />
        <Kpi label="Imóveis publicados" value={kpis.publishedProperties.toLocaleString('pt-BR')} />
        <Kpi label="Imóveis em rascunho" value={kpis.draftProperties.toLocaleString('pt-BR')} />
      </div>

      <Card className="border-border bg-card p-6 shadow-none">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-foreground/55 text-[11px] font-medium tracking-[0.16em] uppercase">
              Tráfego
            </h2>
            <p className="font-display mt-1 text-xl">Visitas por dia</p>
          </div>
          <Legend />
        </div>
        <VisitsChart data={daily} />
      </Card>

      <div className="grid gap-6 xl:grid-cols-[3fr_2fr]">
        <Card className="border-border bg-card p-0 shadow-none">
          <div className="border-border border-b p-6">
            <h2 className="text-foreground/55 text-[11px] font-medium tracking-[0.16em] uppercase">
              Top imóveis
            </h2>
            <p className="font-display mt-1 text-xl">Mais visualizados no período</p>
          </div>
          {top.length === 0 ? (
            <div className="text-foreground/55 p-8 text-center text-sm italic">
              Sem dados de visualização ainda.
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-muted/40 border-border border-b text-left">
                <tr className="text-foreground/55 text-[11px] font-medium tracking-[0.14em] uppercase">
                  <th className="px-6 py-3">Imóvel</th>
                  <th className="px-4 py-3 text-right">Views</th>
                  <th className="px-4 py-3 text-right">Cliques</th>
                  <th className="px-4 py-3 text-right">Conv.</th>
                </tr>
              </thead>
              <tbody>
                {top.map((p) => {
                  const conv = p.views > 0 ? (p.clicks / p.views) * 100 : 0;
                  return (
                    <tr key={p.id} className="border-border/60 border-b last:border-b-0">
                      <td className="px-6 py-3">
                        <Link
                          href={`/admin/imoveis/${p.id}`}
                          className="hover:text-foreground/80 flex items-center gap-3"
                        >
                          <div className="bg-muted relative h-10 w-14 shrink-0 overflow-hidden">
                            {p.cover_path ? (
                              <Image
                                src={publicStorageUrl('properties', p.cover_path)}
                                alt=""
                                fill
                                sizes="56px"
                                className="object-cover"
                                unoptimized
                              />
                            ) : (
                              <div className="text-foreground/30 flex h-full items-center justify-center">
                                <ImageOff className="h-3 w-3" />
                              </div>
                            )}
                          </div>
                          <div>
                            <div className="text-foreground/55 font-mono text-[11px]">{p.code}</div>
                            <div className="font-medium">{p.title}</div>
                          </div>
                        </Link>
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {p.views.toLocaleString('pt-BR')}
                      </td>
                      <td className="px-4 py-3 text-right tabular-nums">
                        {p.clicks.toLocaleString('pt-BR')}
                      </td>
                      <td className="text-foreground/70 px-4 py-3 text-right tabular-nums">
                        {conv.toFixed(1).replace('.', ',')}%
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </Card>

        <Card className="border-border bg-card p-0 shadow-none">
          <div className="border-border border-b p-6">
            <h2 className="text-foreground/55 text-[11px] font-medium tracking-[0.16em] uppercase">
              Buscas recentes
            </h2>
            <p className="font-display mt-1 text-xl">Últimas buscas no site</p>
          </div>
          {searches.length === 0 ? (
            <div className="text-foreground/55 p-8 text-center text-sm italic">
              Nenhuma busca registrada ainda.
            </div>
          ) : (
            <ul className="divide-border/60 divide-y">
              {searches.map((s) => (
                <li key={s.id} className="px-6 py-3 text-sm">
                  <div className="text-foreground/55 mb-1 text-[11px] tracking-wide uppercase">
                    {new Date(s.occurred_at).toLocaleString('pt-BR', {
                      day: '2-digit',
                      month: '2-digit',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </div>
                  <SearchSummary metadata={s.metadata} />
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>
    </div>
  );
}

function Kpi({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <Card className="border-border bg-card p-5 shadow-none">
      <div className="text-foreground/55 text-[11px] font-medium tracking-[0.16em] uppercase">
        {label}
      </div>
      <div className="font-display mt-3 text-3xl tabular-nums">{value}</div>
      {hint && <div className="text-foreground/45 mt-1 text-xs">{hint}</div>}
    </Card>
  );
}

function Legend() {
  return (
    <div className="text-foreground/65 flex items-center gap-4 text-xs">
      <span className="flex items-center gap-1.5">
        <span className="bg-foreground inline-block h-0.5 w-4" />
        Visitas
      </span>
      <span className="flex items-center gap-1.5">
        <span className="bg-accent inline-block h-0.5 w-4" />
        Visualizações
      </span>
    </div>
  );
}

function SearchSummary({ metadata }: { metadata: Record<string, unknown> }) {
  const parts: string[] = [];
  const m = metadata as Record<string, unknown>;
  if (m.finalidade) parts.push(String(m.finalidade));
  if (m.categoria) parts.push(String(m.categoria));
  if (Array.isArray(m.tipos) && m.tipos.length > 0)
    parts.push(`tipos: ${(m.tipos as string[]).join(', ')}`);
  if (m.cidade) parts.push(`cidade: ${String(m.cidade)}`);
  if (Array.isArray(m.bairros) && m.bairros.length > 0)
    parts.push(`bairros: ${(m.bairros as string[]).join(', ')}`);
  if (m.precoMin || m.precoMax) parts.push(`preço: ${m.precoMin ?? '·'}–${m.precoMax ?? '·'}`);
  if (m.q) parts.push(`busca: "${String(m.q)}"`);
  if (parts.length === 0) return <span className="text-foreground/55 italic">sem filtros</span>;
  return (
    <ul className="flex flex-wrap gap-1.5">
      {parts.map((p, i) => (
        <li
          key={i}
          className="border-border bg-muted/40 inline-flex border px-2 py-0.5 text-[11px]"
        >
          {p}
        </li>
      ))}
    </ul>
  );
}

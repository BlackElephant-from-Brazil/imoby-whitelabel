import { Card } from '@/components/ui/card';

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <p className="text-foreground/55 mb-1 text-xs font-medium tracking-[0.18em] uppercase">
          Visão geral
        </p>
        <h1 className="font-display text-3xl tracking-tight">Dashboard</h1>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          { label: 'Visitas (30d)', value: '—' },
          { label: 'Cliques de contato', value: '—' },
          { label: 'Imóveis publicados', value: '—' },
        ].map((kpi) => (
          <Card key={kpi.label} className="border-border bg-card p-5 shadow-none">
            <div className="text-foreground/55 text-[11px] font-medium tracking-[0.16em] uppercase">
              {kpi.label}
            </div>
            <div className="mt-3 text-2xl font-medium tabular-nums">{kpi.value}</div>
          </Card>
        ))}
      </div>

      <Card className="border-border bg-card border-dashed p-8 text-center shadow-none">
        <p className="text-foreground/60 text-sm">
          Métricas, gráficos e tabelas serão habilitados no Plano 5 (Analytics).
        </p>
      </Card>
    </div>
  );
}

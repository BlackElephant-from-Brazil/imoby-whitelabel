# Plano 5 — Analytics + Dashboard — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Coletar eventos de uso do site público (page_view, property_view, contact_click, search_submit) sem violar a LGPD (sem PII, sem IP gravado), e exibir indicadores e gráficos em `/admin` (KPIs, série temporal de visitas, top imóveis, buscas recentes), com seletor de período.

**Architecture:** Endpoint público `/api/analytics/track` recebe POST JSON com schema zod, descarta payloads de bots/inválidos, registra em `analytics_events` via service-role. Cliente: `<AnalyticsTracker />` montado uma vez no layout público garante cookie `imoby_session` (UUID, 30d) e dispara `page_view` em toda navegação via `usePathname`. Eventos custom (property_view, contact_click, search_submit) são disparados pontualmente. Dashboard agrega via SQL no Server Component, com seletor de janela. Recharts para gráfico de linha.

**Tech Stack:** Next.js 15 (Server Components + API routes), `recharts` (instalar), `date-fns` (já instalado).

---

## File Structure

### Bibliotecas

- `src/lib/analytics/track-client.ts` — helpers do client (`getOrCreateSession`, `track(...)`)
- `src/lib/analytics/server-track.ts` — Server Action para `contact_click` quando dispara fora do tracker (compõe com sendBeacon do client)
- `src/lib/analytics/queries.ts` — queries do dashboard (kpis, daily timeseries, top properties, recent searches)
- `src/lib/analytics/bot-filter.ts` — regex de detecção de bots
- `src/lib/analytics/period.ts` — `Period` type (7d/30d/90d/12m) + util de cutoff

### App routes

- `src/app/api/analytics/track/route.ts` — ingest público

### Componentes

- `src/components/public/analytics-tracker.tsx` — Client component montado no layout público
- `src/components/public/track-event.tsx` — pequeno wrapper "fire-and-forget" para chamadas inline (opcional)

### Atualizações

- `src/app/(public)/layout.tsx` — incluir `<AnalyticsTracker />`
- `src/app/(public)/imoveis/[slug]/page.tsx` — disparar `property_view` no client (componente `PropertyViewTracker`)
- `src/app/(public)/imoveis/[slug]/whatsapp-cta.tsx` — disparar `contact_click` antes de seguir o link
- `src/app/(public)/imoveis/page.tsx` ou `filters-sidebar.tsx` — disparar `search_submit` ao aplicar filtros
- `src/components/public/home-search-form.tsx` — disparar `search_submit` no submit
- `src/app/admin/(dashboard)/page.tsx` — substituir KPI placeholders por valores reais + gráfico + tabelas

### Dependências

- `recharts` — instalar

---

## Tasks resumidas

| #   | Task                                                        | Files                                         |
| --- | ----------------------------------------------------------- | --------------------------------------------- |
| 1   | Instalar `recharts`                                         | `package.json`                                |
| 2   | bot-filter + period + track-client + server endpoint        | `lib/analytics/*` + `app/api/analytics/track` |
| 3   | AnalyticsTracker (cookie + page_view) + integrar no layout  | `components/public/analytics-tracker.tsx`     |
| 4   | Disparar property_view, contact_click, search_submit        | páginas existentes                            |
| 5   | Queries do dashboard                                        | `lib/analytics/queries.ts`                    |
| 6   | Dashboard com KPIs + gráfico + tabelas + seletor de período | `admin/(dashboard)/page.tsx` + componentes    |
| 7   | QA + build + commit                                         | -                                             |

---

## Decisões importantes

### Cookie de sessão

- Nome: `imoby_session`. Valor: UUID v4. Max-Age: 30 dias.
- HTTP-only **falso** porque o client precisa ler para enviar no body do POST. SameSite=Lax. Secure em produção.
- Sem PII. Sem fingerprint.

### LGPD

- IP **não gravado** (a coluna `ip` em `auth_login_attempts` é só para rate limit do admin)
- `analytics_events` só guarda: `event_type`, `path`, `session_id`, `user_agent` (livre, comum), `referer`, `country` (header geo do CDN, se houver), `metadata` JSON
- Possível adicionar header de geolocalização do Netlify futuramente (não bloqueia)

### Bot filter

Regex em user-agent: `/bot|crawler|spider|scraper|preview|fetch|curl|wget|node-fetch|axios/i`. Eventos com UA que combinam são descartados silenciosamente (status 204 igual aos outros).

### sendBeacon

Cliente prefere `navigator.sendBeacon` para não bloquear navegação. Fallback para `fetch` com keepalive.

### Rate limit do endpoint

Pequeno: 60 req/min/session. Implementação simples in-memory por instância (suficiente — Netlify funções podem rebootar). Para algo mais robusto: tabela. Por agora in-memory.

### Dashboard — janela

`?periodo=30d` (default) | `7d` | `90d` | `12m`. Cada janela vira um cutoff `now() - interval`.

### KPIs

| KPI                      | SQL                                                               |
| ------------------------ | ----------------------------------------------------------------- |
| Visitas totais           | `count(*) WHERE event_type='page_view' AND occurred_at >= cutoff` |
| Visitantes únicos        | `count(DISTINCT session_id) WHERE occurred_at >= cutoff`          |
| Visualizações de imóveis | `count(*) WHERE event_type='property_view'`                       |
| Cliques em contato       | `count(*) WHERE event_type='contact_click'`                       |
| Conversão                | `clicks / property_views` (formatado %)                           |
| Imóveis publicados       | `count(*) FROM properties WHERE published_at IS NOT NULL`         |
| Imóveis em rascunho      | `count(*) FROM properties WHERE published_at IS NULL`             |

### Gráfico de visitas

Linha com 2 séries: `page_view` e `property_view`, agregado por dia (`date_trunc('day', occurred_at)`).

### Top imóveis

Top 10 por views no período. Junta com `properties` (cover, code, title) + count de `contact_click` por property_id.

### Buscas recentes

Últimas 10 `search_submit`. metadata JSON contém os filtros aplicados. Renderizar como pílulas.

---

## Não cobertos

- Real-time / dashboards live (não-objetivo)
- A/B testing (não-objetivo)
- Funnels avançados (não-objetivo)
- Materialized views de rollup (deixar para escala futura)

# Plano 4 — Site Público (Listagem + Detalhe + SEO) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Tornar visitável a página de listagem `/imoveis` (filtros laterais completos, ordenação, paginação) e a página de detalhe `/imoveis/[slug]` (galeria, descrição, comodidades, mapa-via-endereço, botão WhatsApp). Tornar funcionais os filtros na home (tipo, cidade, bairro). Adicionar SEO (metadata por imóvel, sitemap, robots).

**Architecture:** Server Components do App Router para listagem e detalhe (SSR + ISR via `revalidate = 60`). Filtros lidos dos searchParams. Sidebar do `/imoveis` é Client Component que controla a URL. Galeria do detalhe é Client com `embla-carousel-react` (já instalado). WhatsApp é link `wa.me` com mensagem pré-preenchida. SEO via `generateMetadata` por slug, `sitemap.ts` itera todos os imóveis publicados.

**Tech Stack:** Next.js 15 SSR + ISR, embla-carousel-react (instalado), formatters do Plano 2, queries do Plano 3, design tokens.

---

## File Structure

### Bibliotecas

- `src/lib/properties/public-queries.ts` — `searchPublishedProperties(filters)`, `getPublishedPropertyBySlug(slug)`, `getDistinctCities()`, `getDistinctNeighborhoods(cityId|citySlug)`, `getAllPublishedSlugs()`
- `src/lib/properties/filter-parser.ts` — parse de searchParams para tipo seguro

### Site público — páginas

- `src/app/(public)/imoveis/page.tsx` — listagem
- `src/app/(public)/imoveis/[slug]/page.tsx` — detalhe (com generateMetadata)
- `src/app/(public)/imoveis/loading.tsx` — skeleton da listagem
- `src/app/(public)/imoveis/[slug]/loading.tsx` — skeleton do detalhe
- `src/app/(public)/sitemap.ts` — sitemap dinâmico
- `src/app/robots.ts` — robots.txt
- `src/app/(public)/imoveis/filters-sidebar.tsx` — Client component com todos os filtros
- `src/app/(public)/imoveis/sort-select.tsx` — Client component
- `src/app/(public)/imoveis/pagination.tsx` — Client component
- `src/app/(public)/imoveis/[slug]/property-gallery.tsx` — Client component (embla)
- `src/app/(public)/imoveis/[slug]/whatsapp-cta.tsx` — Client component (link wa.me)

### Componentes públicos

- `src/components/public/home-search-form.tsx` — substitui placeholder do hero (tipo agrupado, cidade, bairro)

### Atualizações

- `src/app/(public)/page.tsx` — substituir placeholder do filtro pelo `<HomeSearchForm>` real

---

## Tasks resumidas

| #   | Task                                                                   | Files                                              | Type   |
| --- | ---------------------------------------------------------------------- | -------------------------------------------------- | ------ |
| 1   | filter-parser + public-queries (search/get/cities/neighborhoods/slugs) | `lib/properties/{filter-parser,public-queries}.ts` | código |
| 2   | HomeSearchForm (Client) e integração na home                           | `components/public/home-search-form.tsx`           | código |
| 3   | /imoveis page (Server) + filters-sidebar + sort + pagination           | `app/(public)/imoveis/*`                           | código |
| 4   | /imoveis loading skeletons                                             | `app/(public)/imoveis/loading.tsx` etc             | código |
| 5   | /imoveis/[slug] page (detalhe)                                         | `app/(public)/imoveis/[slug]/page.tsx`             | código |
| 6   | property-gallery (embla)                                               | `app/(public)/imoveis/[slug]/property-gallery.tsx` | código |
| 7   | whatsapp-cta + link wa.me com mensagem                                 | `app/(public)/imoveis/[slug]/whatsapp-cta.tsx`     | código |
| 8   | generateMetadata por slug (title/description/og)                       | `app/(public)/imoveis/[slug]/page.tsx`             | código |
| 9   | sitemap.ts + robots.ts                                                 | `app/sitemap.ts` + `app/robots.ts`                 | código |
| 10  | QA + build + commit                                                    | -                                                  | QA     |

---

## Decisões importantes

### Filtros na URL

`/imoveis?finalidade=alugar&categoria=residencial&tipo=apartment,house&cidade=sao-paulo&bairro=vila-madalena,pinheiros&precoMin=1000&precoMax=5000&quartos=2&banheiros=1&vagas=1&areaMin=50&areaMax=200&comodidades=pool,gym&q=...&ordem=recentes&pagina=1`

- Cada filtro é opcional. URL é a única source-of-truth.
- Sidebar é Client Component — atualiza URL via `router.push`.
- Submit dos filtros do hero da home → `router.push('/imoveis?...')`.

### Cidade/bairro via slug

- `cidade` e `bairro` na URL são slugs (não UUIDs) — bonitos pra SEO depois
- Server resolve slug → id antes de filtrar

### Ordenação

`?ordem=recentes` (default) | `maior_preco` | `menor_preco` | `maior_area`

### Paginação

12 por página. URL `?pagina=1`. Componente `<Pagination>` com prev/next + page numbers.

### Detalhe `/imoveis/[slug]`

Layout:

- Galeria principal (embla com thumbnails) — capa primeiro
- Cabeçalho: badges (Para Alugar / Para Vender / status), título display serif, código font-mono
- Bloco de preços
- Bloco de características (ícones)
- Endereço em texto (sem mapa interativo per spec)
- Descrição (markdown via PublicMarkdown)
- Comodidades em chips
- **WhatsApp CTA fixo no rodapé mobile + lateral desktop**: link `wa.me/<number>?text=Olá! Tenho interesse no imóvel <CÓDIGO> - <TÍTULO>. Link: <URL absoluta>`

Se o imóvel não tiver `company_whatsapp` configurado em settings: ocultar botão e mostrar email/telefone.

### SEO

- `generateMetadata` no `[slug]/page.tsx`:
  - title: `"<title> | <company_name>"`
  - description: primeiros 160 chars de description (text plain)
  - openGraph.images: capa absoluta
  - canonical: `<NEXT_PUBLIC_SITE_URL>/imoveis/<slug>`
- `sitemap.ts`: rota `/`, `/imoveis`, `/imoveis/<slug>` por imóvel publicado
- `robots.ts`: allow `/`, disallow `/admin`, sitemap URL

### Performance

- ISR `export const revalidate = 60` em listagem e detalhe
- Mutations já chamam `revalidatePath` → refresh imediato

### Tracking

Eventos `page_view`, `property_view`, `contact_click`, `search_submit` ficam para o Plano 5. Nesta fase, deixar markers `// TODO(Plano 5): track`.

---

## Não cobertos

- Tracking de analytics (Plano 5)
- Mapa interativo na página de detalhe (não-objetivo)
- Compartilhamento social rich (apenas OG básico)

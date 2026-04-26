# Imoby Whitelabel — CMS Imobiliário (Design)

**Data:** 2026-04-26
**Status:** Aprovado para implementação
**Autor:** Brainstorming colaborativo (Guilherme + Claude)

---

## 1. Visão geral

CMS de imobiliária white-label, **single-tenant**: cada cliente recebe seu próprio deploy, banco Supabase próprio e domínio próprio. O repositório é o "molde" — para cada novo cliente, faz-se fork/clone, configura-se `.env`, aplica-se migrations + seed e configura-se Netlify.

O sistema atende dois públicos:

- **Visitantes do site público**: home com hero/filtros, listagem de imóveis com filtros laterais, página de detalhe do imóvel, sobre, rodapé. Sem login, sem nenhum botão de admin visível.
- **Admin único**: acessa via `/admin/login`. Cadastra imóveis, edita conteúdo do site, vê métricas. Credenciais iniciais `admin` / `123123`, editáveis no painel.

O sistema **não realiza vendas** — apenas exibe imóveis e captura interesse via clique no botão WhatsApp. Coleta métricas de acesso e cliques de contato para insights do admin.

## 2. Stack

| Camada           | Escolha                                                                                  |
| ---------------- | ---------------------------------------------------------------------------------------- |
| Framework        | **Next.js 15 (App Router)** — Server Components no site público, Server Actions no admin |
| Estilo           | **TailwindCSS** + **shadcn/ui**                                                          |
| Banco            | **Supabase Postgres** com migrations versionadas                                         |
| Storage de mídia | **Supabase Storage** (abstraído atrás de `lib/storage/` para migrar para S3 futuramente) |
| Auth admin       | Tabela própria `admin_credentials` + cookie HTTP-only com JWT (`jose`)                   |
| Mapas            | **Google Places Autocomplete API** (proxy server-side)                                   |
| Deploy           | **Netlify** com `@netlify/plugin-nextjs`, deploy automático via push no Git              |
| Locale           | **pt-BR**, moeda BRL, datas `dd/mm/aaaa`                                                 |

### Bibliotecas principais

| Categoria        | Ferramenta                                    |
| ---------------- | --------------------------------------------- |
| Forms            | `react-hook-form` + `@hookform/resolvers/zod` |
| Validação        | `zod` (compartilhada entre client e server)   |
| Tabelas admin    | `@tanstack/react-table`                       |
| Markdown         | `react-markdown` + `remark-gfm`               |
| Charts           | `recharts`                                    |
| Drag-drop upload | `react-dropzone`                              |
| JWT              | `jose`                                        |
| Hashing          | `bcryptjs`                                    |
| Supabase         | `@supabase/supabase-js` + `@supabase/ssr`     |
| Datas            | `date-fns` (locale pt-BR)                     |

### Tooling

`npm`, `eslint` (config `next/core-web-vitals`), `prettier` (com plugin Tailwind), `tsc --noEmit`, `vitest`.

## 3. Estrutura de pastas

```
imoby-whitelabel/
├── src/
│   ├── app/
│   │   ├── (public)/                 # site público
│   │   │   ├── layout.tsx            # header + rodapé do site
│   │   │   ├── page.tsx              # home
│   │   │   ├── imoveis/
│   │   │   │   ├── page.tsx          # listagem com filtros laterais
│   │   │   │   └── [slug]/page.tsx   # detalhe do imóvel
│   │   │   └── sitemap.ts            # sitemap dinâmico
│   │   ├── admin/
│   │   │   ├── layout.tsx            # protegido por middleware
│   │   │   ├── login/page.tsx        # única rota pública sob /admin
│   │   │   ├── page.tsx              # dashboard
│   │   │   ├── imoveis/              # CRUD de imóveis
│   │   │   ├── conteudo/             # site_settings, sobre, hero, empresa, redes, SEO
│   │   │   ├── carrossel/            # hero_slides
│   │   │   └── conta/                # editar credenciais admin
│   │   ├── admin/api/
│   │   │   ├── places/autocomplete/  # proxy Google Places (protegido)
│   │   │   └── places/details/       # proxy Google Place Details (protegido)
│   │   ├── api/
│   │   │   └── analytics/track/      # ingest público de eventos
│   │   ├── robots.ts
│   │   └── layout.tsx                # root: lang="pt-BR", fontes, providers
│   ├── components/
│   │   ├── public/                   # componentes do site público
│   │   ├── admin/                    # componentes do painel
│   │   └── ui/                       # shadcn primitives
│   ├── lib/
│   │   ├── supabase/                 # clients (server, browser, service-role) + types gerados
│   │   ├── storage/                  # interface StorageDriver + impl Supabase
│   │   ├── auth/                     # session, hash, middleware helpers
│   │   ├── places/                   # cliente Google Places + extração de endereço + normalização
│   │   ├── analytics/                # cliente de tracking + queries de dashboard
│   │   ├── format/                   # BRL, datas, slug
│   │   ├── validations/              # zod schemas compartilhados
│   │   └── env.ts                    # validação fail-fast de env vars
│   └── middleware.ts                 # protege /admin/* (exceto /admin/login)
├── supabase/
│   ├── migrations/                   # SQL versionado
│   └── seed.sql                      # seed do admin + site_settings vazio
├── docs/superpowers/specs/
├── public/
├── netlify.toml
└── .env.example
```

## 4. Camada de storage

Interface única em `src/lib/storage/index.ts`:

```ts
export interface StorageDriver {
  upload(file: File, path: string): Promise<{ path: string; url: string }>;
  delete(path: string): Promise<void>;
  getPublicUrl(path: string): string;
  getSignedUrl(path: string, expiresIn: number): Promise<string>;
}
```

Implementação atual: `SupabaseStorageDriver`. Buckets:

- `properties` (público) — fotos de imóveis
- `site` (público) — logo, banner do hero, imagem do sobre, favicon

Quando migrar para S3, cria-se `S3StorageDriver` implementando a mesma interface — chamadores não mudam.

## 5. Schema do banco

### Enums

```sql
CREATE TYPE property_category AS ENUM ('residential', 'commercial', 'mixed');

CREATE TYPE property_type AS ENUM (
  'apartment', 'penthouse', 'house', 'townhouse', 'studio',  -- residencial
  'commercial_room', 'store', 'warehouse',                   -- comercial
  'land', 'farm'                                             -- misto
);

CREATE TYPE property_status AS ENUM (
  'available', 'reserved', 'rented', 'sold', 'inactive'
);

CREATE TYPE amenity AS ENUM (
  'pool', 'barbecue', 'gym', 'concierge_24h', 'elevator',
  'party_room', 'playground', 'furnished', 'pet_friendly', 'air_conditioning'
);

CREATE TYPE analytics_event_type AS ENUM (
  'page_view', 'property_view', 'contact_click', 'search_submit'
);
```

### Tabelas

#### `admin_credentials` — singleton

```sql
CREATE TABLE admin_credentials (
  id            int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  username      text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  updated_at    timestamptz NOT NULL DEFAULT now()
);
```

#### `auth_login_attempts` — rate limiting

```sql
CREATE TABLE auth_login_attempts (
  id           bigserial PRIMARY KEY,
  ip           text NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now(),
  succeeded    boolean NOT NULL
);
CREATE INDEX auth_login_attempts_ip_time_idx
  ON auth_login_attempts (ip, attempted_at DESC);
```

#### `cities` — geradas via Google Places

```sql
CREATE TABLE cities (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  state_code   text NOT NULL,        -- "SP", "RJ"
  country_code text NOT NULL DEFAULT 'BR',
  slug         text NOT NULL,
  normalized   text NOT NULL,        -- lower + sem acentos
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (country_code, state_code, normalized)
);
CREATE INDEX cities_slug_idx ON cities (slug);
```

#### `neighborhoods` — geradas via Google Places

```sql
CREATE TABLE neighborhoods (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  city_id    uuid NOT NULL REFERENCES cities(id) ON DELETE RESTRICT,
  name       text NOT NULL,
  slug       text NOT NULL,
  normalized text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (city_id, normalized)
);
CREATE INDEX neighborhoods_city_idx ON neighborhoods (city_id);
CREATE INDEX neighborhoods_slug_idx ON neighborhoods (slug);
```

#### `properties`

```sql
CREATE TABLE properties (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code              text NOT NULL UNIQUE,             -- "IMB-0042"
  slug              text NOT NULL UNIQUE,             -- "apartamento-vila-madalena-sao-paulo-imb-0042"
  title             text NOT NULL,
  description       text NOT NULL DEFAULT '',
  category          property_category NOT NULL,
  type              property_type NOT NULL,
  status            property_status NOT NULL DEFAULT 'available',

  for_rent          boolean NOT NULL DEFAULT false,
  for_sale          boolean NOT NULL DEFAULT false,
  rent_price        numeric(12,2),
  sale_price        numeric(12,2),
  condo_fee         numeric(12,2),
  iptu              numeric(12,2),

  area_total        numeric(10,2),
  area_useful       numeric(10,2),
  bedrooms          smallint NOT NULL DEFAULT 0,
  suites            smallint NOT NULL DEFAULT 0,
  bathrooms         smallint NOT NULL DEFAULT 0,
  parking_spaces    smallint NOT NULL DEFAULT 0,

  street            text,
  number            text,
  complement        text,
  neighborhood_id   uuid REFERENCES neighborhoods(id) ON DELETE RESTRICT,
  postal_code       text,
  latitude          numeric(10,7),
  longitude         numeric(10,7),
  google_place_id   text,
  formatted_address text,

  is_featured       boolean NOT NULL DEFAULT false,
  is_main_featured  boolean NOT NULL DEFAULT false,
  published_at      timestamptz,                     -- null = rascunho

  created_at        timestamptz NOT NULL DEFAULT now(),
  updated_at        timestamptz NOT NULL DEFAULT now(),

  CONSTRAINT type_matches_category CHECK (
    (category = 'residential' AND type IN ('apartment','penthouse','house','townhouse','studio')) OR
    (category = 'commercial'  AND type IN ('commercial_room','store','warehouse')) OR
    (category = 'mixed'       AND type IN ('land','farm'))
  ),
  CONSTRAINT has_purpose CHECK (for_rent OR for_sale),
  CONSTRAINT rent_price_when_for_rent CHECK (NOT for_rent OR rent_price IS NOT NULL),
  CONSTRAINT sale_price_when_for_sale CHECK (NOT for_sale OR sale_price IS NOT NULL)
);

-- Apenas um imóvel pode ser principal em destaque por vez
CREATE UNIQUE INDEX only_one_main_featured
  ON properties ((true)) WHERE is_main_featured;

CREATE INDEX properties_published_idx ON properties (published_at) WHERE published_at IS NOT NULL;
CREATE INDEX properties_neighborhood_idx ON properties (neighborhood_id);
CREATE INDEX properties_for_rent_idx ON properties (for_rent) WHERE for_rent;
CREATE INDEX properties_for_sale_idx ON properties (for_sale) WHERE for_sale;
CREATE INDEX properties_featured_idx ON properties (is_featured) WHERE is_featured;
CREATE INDEX properties_rent_price_idx ON properties (rent_price)
  WHERE for_rent AND published_at IS NOT NULL;
CREATE INDEX properties_sale_price_idx ON properties (sale_price)
  WHERE for_sale AND published_at IS NOT NULL;
```

**Geração automática de `code`:**

```sql
CREATE SEQUENCE property_code_seq START 1;
-- Trigger BEFORE INSERT preenche code = 'IMB-' || lpad(nextval('property_code_seq')::text, 4, '0')
-- quando code é NULL.
```

**Slug:** gerado uma única vez no primeiro insert (a partir de `tipo + bairro + cidade + código`) e **imutável** depois. Mesmo que o admin renomeie o título, edite o endereço ou mude o bairro, o slug permanece — preserva URLs indexadas no Google e evita 404 em links compartilhados. Caso o admin queira forçar regeneração, fica como ação manual via SQL (não exposta no painel).

#### `property_images`

```sql
CREATE TABLE property_images (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id  uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  storage_path text NOT NULL,
  alt_text     text,
  sort_order   smallint NOT NULL DEFAULT 0,
  is_cover     boolean NOT NULL DEFAULT false,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX one_cover_per_property
  ON property_images (property_id) WHERE is_cover;
CREATE INDEX property_images_property_idx ON property_images (property_id, sort_order);
```

#### `property_amenities`

```sql
CREATE TABLE property_amenities (
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  amenity     amenity NOT NULL,
  PRIMARY KEY (property_id, amenity)
);
```

#### `site_settings` — singleton

```sql
CREATE TABLE site_settings (
  id                int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  -- Hero
  hero_title        text NOT NULL DEFAULT '',
  hero_subtitle     text NOT NULL DEFAULT '',
  -- Sobre
  about_title       text NOT NULL DEFAULT '',
  about_body        text NOT NULL DEFAULT '',
  about_image_path  text,
  -- Empresa
  company_name      text NOT NULL DEFAULT '',
  company_phone     text,
  company_whatsapp  text,                            -- formato E.164: "+5511999999999"
  company_email     text,
  company_address   text,
  company_cnpj      text,
  company_creci     text,
  company_logo_path text,
  -- Redes sociais
  social_instagram  text,
  social_facebook   text,
  social_youtube    text,
  social_linkedin   text,
  social_tiktok     text,
  social_x          text,
  -- SEO global
  meta_title        text NOT NULL DEFAULT '',
  meta_description  text NOT NULL DEFAULT '',
  favicon_path      text,
  updated_at        timestamptz NOT NULL DEFAULT now()
);
```

#### `hero_slides` — carrossel (apenas imagens; headline vem de `site_settings`)

```sql
CREATE TABLE hero_slides (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image_path text NOT NULL,
  alt_text   text,
  sort_order smallint NOT NULL DEFAULT 0,
  is_active  boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX hero_slides_active_idx ON hero_slides (is_active, sort_order);
```

#### `analytics_events`

```sql
CREATE TABLE analytics_events (
  id          bigserial PRIMARY KEY,
  event_type  analytics_event_type NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  path        text NOT NULL,
  property_id uuid REFERENCES properties(id) ON DELETE SET NULL,
  session_id  text NOT NULL,                           -- UUID anônimo do cookie
  user_agent  text,
  referer     text,
  country     text,                                    -- 2 letras (Netlify geo header)
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb       -- canal de contato, filtros, etc
);
CREATE INDEX analytics_events_occurred_idx ON analytics_events (occurred_at DESC);
CREATE INDEX analytics_events_type_occurred_idx ON analytics_events (event_type, occurred_at DESC);
CREATE INDEX analytics_events_property_idx
  ON analytics_events (property_id, occurred_at DESC) WHERE property_id IS NOT NULL;
```

### RLS (Row Level Security)

RLS ligado em todas as tabelas (default deny). Policies:

- **`anon` SELECT** em:
  - `properties WHERE published_at IS NOT NULL`
  - `property_images` cujo `property_id` esteja publicado
  - `property_amenities` cujo `property_id` esteja publicado
  - `cities`, `neighborhoods` (qualquer linha)
  - `site_settings` (toda a linha)
  - `hero_slides WHERE is_active`
- **`anon` INSERT** em `analytics_events` (com `WITH CHECK` validando formato; sem SELECT/UPDATE/DELETE)
- **Sem policy** em `admin_credentials` e `auth_login_attempts` (acessadas apenas via `service_role` em Server Actions)

Server Actions do admin usam `service_role key` (server-only) para bypassar RLS quando precisam ler/escrever dados que o `anon` não pode acessar.

### Seed inicial

```sql
-- supabase/seed.sql
INSERT INTO admin_credentials (id, username, password_hash)
VALUES (1, 'admin', '<hash bcrypt cost 12 da string "123123">')
ON CONFLICT (id) DO NOTHING;

INSERT INTO site_settings (id) VALUES (1) ON CONFLICT (id) DO NOTHING;
```

### Buckets de storage

Criados na migration via SQL ou manualmente no dashboard Supabase:

- `properties` — público, max file size 10MB, MIME types `image/*`
- `site` — público, max file size 5MB, MIME types `image/*` + `image/x-icon`

## 6. Autenticação do admin

### Fluxo de login

1. Admin acessa `/admin/login` (única rota pública sob `/admin/*`)
2. Submit do form → Server Action `loginAction(username, password)`:
   - Verifica rate limit (5 falhas em 15 min por IP) consultando `auth_login_attempts`
   - Busca a única linha de `admin_credentials`
   - Compara `password` com `password_hash` via `bcrypt.compare`
   - Registra tentativa em `auth_login_attempts`
   - Em sucesso: gera JWT compacto via `jose` (HS256, payload `{ sub: "admin", iat, exp }`, assinado com `AUTH_SECRET`)
   - Define cookie HTTP-only `imoby_admin_session`, `Secure`, `SameSite=Strict`, `Path=/admin`, `Max-Age=7d`
   - Redireciona para `/admin`
3. Em falha: mensagem genérica "Credenciais inválidas" (sem distinguir username vs senha)
4. Em rate limit estourado: 429 sem revelar contagem

**Cleanup de `auth_login_attempts`:** a cada nova inserção, a server action deleta entries com `attempted_at < now() - interval '24 hours'` em best-effort (não bloqueia o login). Tabela permanece pequena sem necessidade de cron job dedicado.

### Middleware (`src/middleware.ts`)

```ts
// Matcher: ['/admin/:path*']
// Lógica:
// - Se path === '/admin/login': next() sem checagem
// - Senão: lê cookie → jose.jwtVerify(token, AUTH_SECRET)
//   - Inválido/expirado: redirect para /admin/login
//   - Válido: next()
```

### Helpers em `lib/auth/`

- `getSession()` — Server Component helper que valida o cookie
- `requireAdmin()` — joga `redirect('/admin/login')` se não autenticado (uso em Server Actions e Server Components)
- `hashPassword(plain)` / `verifyPassword(plain, hash)` — wrappers de bcrypt (cost 12)
- `signSession(payload)` / `verifySession(token)` — wrappers de `jose`

### Edição de credenciais (`/admin/conta`)

Form com campos: `username`, `senha_atual`, `nova_senha`, `confirmar_nova_senha`.

Server Action `updateCredentialsAction`:

1. `requireAdmin()`
2. `verifyPassword(senha_atual, current.password_hash)` — em falha, retorna erro
3. Valida nova senha (≥ 8 chars, igual à confirmação)
4. `UPDATE admin_credentials SET username, password_hash, updated_at = now() WHERE id = 1`
5. Sessão atual permanece válida (single-user, simples)

## 7. Integração Google Places

### Por que proxy server-side

`GOOGLE_MAPS_API_KEY` não pode ir ao client (qualquer um copia e usa). Proxy via API routes do Next.js mantém a chave server-only.

### Endpoints

> **Por que sob `/admin/api/`?** O cookie de sessão admin tem `Path=/admin`, então só é enviado em requisições para `/admin/*`. Endpoints de Places ficam sob `/admin/api/places/*` para herdar essa proteção via middleware (que cobre todo `/admin/:path*` exceto `/admin/login`) e para que o cookie seja enviado nas chamadas fetch do client.

#### `POST /admin/api/places/autocomplete`

- Body: `{ input: string, sessionToken: string }`
- Auth: protegido pelo middleware (cookie admin obrigatório)
- Restringe a Brasil: `components=country:br`
- Retorna lista de `{ description, place_id }`

#### `POST /admin/api/places/details`

- Body: `{ placeId: string, sessionToken: string }`
- Auth: protegido pelo middleware
- `fields=address_components,geometry,formatted_address,place_id` (campos cobrados — pedimos só o necessário)
- Extrai e retorna estrutura normalizada:

```ts
{
  street: string | null,           // route
  number: string | null,           // street_number
  neighborhood: string | null,     // sublocality_level_1 || sublocality || neighborhood
  city: string,                    // locality || administrative_area_level_2
  state: string,                   // administrative_area_level_1.short_name (ex: "SP")
  country: string,                 // country.short_name (ex: "BR")
  postal_code: string | null,
  latitude: number,
  longitude: number,
  formatted_address: string,
  place_id: string
}
```

### Session Tokens (redução de custo)

Frontend gera UUID por sessão de digitação. Todas as chamadas de autocomplete + a chamada final de details usam o mesmo `sessionToken`. Google cobra como uma única "session" em vez de cobrar por keystroke.

```ts
// Quando o input ganha foco:
const sessionToken = crypto.randomUUID();
// Reset quando admin reabre o autocomplete (após selecionar uma sugestão).
```

### Fluxo de cadastro de imóvel com Places

1. Admin abre `/admin/imoveis/novo`
2. Componente `PlacesAutocompleteInput` gera `sessionToken` no foco
3. Conforme digita, chama `/admin/api/places/autocomplete`
4. Admin seleciona uma sugestão → chama `/admin/api/places/details`
5. Form preenche automaticamente: `street`, `number`, `complement` (vazio), `postal_code`, `latitude`, `longitude`, `formatted_address`, `google_place_id` + payloads de cidade/bairro
6. Admin pode editar manualmente qualquer campo
7. Se Google **não retornou bairro**, mostra warning e habilita campo manual
8. Submit → Server Action `saveProperty(payload)`:
   - `requireAdmin()`
   - Valida zod schema completo
   - Em transação:
     1. Upsert cidade: `INSERT INTO cities (...) ON CONFLICT (country_code, state_code, normalized) DO UPDATE SET name=EXCLUDED.name RETURNING id`
     2. Upsert bairro: `INSERT INTO neighborhoods (...) ON CONFLICT (city_id, normalized) DO UPDATE SET name=EXCLUDED.name RETURNING id`
     3. Insert/update `properties` com `neighborhood_id`
     4. Sincroniza `property_amenities` (delete all + insert)
     5. Sincroniza `property_images` (insert novos, delete removidos)
   - `revalidatePath('/imoveis')` e `revalidatePath('/imoveis/[slug]', 'page')`

### Normalização (deduplicação)

```ts
// lib/places/normalize.ts
export function normalizeName(s: string): string {
  return s
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '') // remove combining diacritical marks
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
}
```

Garante que "São Paulo" e "Sao Paulo" colidam no `UNIQUE (country_code, state_code, normalized)` e não dupliquem.

## 8. Site público

### Layout `(public)/layout.tsx`

- **Header**: logo (`site_settings.company_logo_path`) + nav (Início, Imóveis para Alugar, Imóveis para Comprar, Sobre, Contato)
- **Footer**: nome empresa, contato (telefone, WhatsApp, email, endereço), CRECI, CNPJ, ícones de redes sociais (apenas os preenchidos), copyright

Server Component faz uma única query a `site_settings` e passa para header/footer.

### `/` — Home

Seções em ordem:

1. **Hero** — carrossel de `hero_slides WHERE is_active ORDER BY sort_order` (autoplay 5s, fade) + sobreposição central com `hero_title` e `hero_subtitle` + bloco de filtros:
   - **Tipo do imóvel** — dropdown agrupado por categoria (Residencial → tipos, Comercial → tipos, Misto → tipos), com label de categoria não-clicável
   - **Cidade** — select alimentado por cidades que têm ao menos 1 imóvel publicado
   - **Bairro** — multi-select dependente da cidade
   - Botão "Buscar imóveis" → `router.push('/imoveis?...')`
2. **Imóveis para Alugar em destaque** — query `WHERE published_at IS NOT NULL AND for_rent AND is_featured ORDER BY updated_at DESC LIMIT 8`. Grid de `PropertyCard`. Link "Ver todos" → `/imoveis?finalidade=alugar`.
3. **Imóveis para Comprar em destaque** — mesma estrutura, `for_sale AND is_featured`. Link → `/imoveis?finalidade=comprar`.
4. **Sobre nós** — duas colunas: imagem (`about_image_path`) | título + texto (markdown).
5. **Imóvel principal em destaque** — query `WHERE published_at IS NOT NULL AND is_main_featured LIMIT 1`. Layout grande com galeria, dados completos e botão WhatsApp grande. Se nenhum imóvel marcado: seção não renderiza.
6. **Footer** (no layout).

### `/imoveis` — Listagem com filtros

URL guarda os filtros: `?finalidade=alugar&categoria=residencial&tipo=apartment,house&cidade=sao-paulo&bairro=vila-madalena,pinheiros&precoMin=1000&precoMax=5000&quartos=2&banheiros=1&vagas=1&areaMin=50&areaMax=200&comodidades=pool,gym&q=texto&ordem=recentes&pagina=1`

**Layout:** sidebar esquerda (drawer no mobile) + área principal (barra de ordenação + grid + paginação 12/página).

**Filtros sidebar (todos):** finalidade, categoria, tipo, cidade, bairro, preço (range), quartos (1/2/3/4+ mín), banheiros (1/2/3+ mín), vagas (1/2/3+ mín), área (range), comodidades, busca livre, botão "Limpar filtros".

**Ordenação:** Mais recentes (default), Maior preço, Menor preço, Maior área.

**Sem resultados:** estado vazio com sugestão "limpar filtros" + link para a home.

Server Component parseia `searchParams`, monta query Supabase tipada, retorna SSR. Texto livre (`q`) usa `ILIKE` em `title + description + code`.

### `/imoveis/[slug]` — Detalhe

Slug: `apartamento-vila-madalena-sao-paulo-imb-0042` (tipo + bairro + cidade + código).

Server Component:

1. `slug = params.slug`
2. Query: `SELECT properties.*, neighborhoods.name AS neighborhood_name, cities.name AS city_name, cities.state_code FROM properties JOIN ... WHERE slug = $1 AND published_at IS NOT NULL`
3. Se não encontrado → `notFound()` (404)
4. Buscas paralelas: `property_images ORDER BY sort_order` e `property_amenities`

**Layout:**

- Galeria de fotos (carrossel principal + thumbnails; capa primeiro)
- Cabeçalho: título, código, badges "Para Alugar" / "Para Vender"
- Bloco de preços: aluguel, venda, condomínio, IPTU
- Bloco de características: quartos, suítes, banheiros, vagas, área total, área útil
- Endereço: `formatted_address` + bairro/cidade (sem mapa interativo)
- Descrição (markdown)
- Lista de comodidades (ícones + label pt-BR)
- **Botão fixo no rodapé (mobile) e lateral (desktop)**: "Falar no WhatsApp" — link `https://wa.me/<company_whatsapp>?text=<msg encoded>`. Mensagem default: `"Olá! Tenho interesse no imóvel <CÓDIGO> - <TÍTULO>. Link: <URL absoluta>"`
- **Tracking:** dispara `property_view` ao montar; `contact_click` (canal `whatsapp`) antes de seguir o link via `sendBeacon`.

### Tracking client-side

Componente `<AnalyticsTracker />` no layout público:

1. Garante cookie de sessão anônimo `imoby_session` (UUID, 30 dias, lido pelo client)
2. Dispara `page_view` em toda navegação (hook em `usePathname`)
3. Expõe função `track(event, payload)` via Context

### `POST /api/analytics/track`

- Body: `{ event_type, path, property_id?, metadata?, session_id }`
- Sem auth (público)
- Valida zod schema; ignora payloads inválidos sem erro (204)
- Captura no servidor: `user_agent`, `referer`, `country` (header `x-country` do Netlify)
- Bot filter: regex em user-agent (`/bot|crawler|spider|scraper|preview/i`) descarta antes de inserir
- Rate limit: 60 req/min por IP
- Insere em `analytics_events`
- Retorna 204 (fire-and-forget no client)

### SEO

**Root `app/layout.tsx`**: `<html lang="pt-BR">`, fontes via `next/font`, meta global de `site_settings`.

**`/imoveis/[slug]/page.tsx`** exporta `generateMetadata`:

- `title`: `"<title> | <company_name>"`
- `description`: primeiros 160 chars da descrição
- `openGraph.images`: capa do imóvel (URL absoluta)
- `twitter.card`: `summary_large_image`

**`app/sitemap.ts`**: páginas estáticas `/`, `/imoveis` + um entry por imóvel publicado com `lastmod = updated_at`.

**`app/robots.ts`**:

```
User-agent: *
Allow: /
Disallow: /admin
Sitemap: <NEXT_PUBLIC_SITE_URL>/sitemap.xml
```

### Performance e revalidação

- ISR: `export const revalidate = 60` em páginas públicas; mutations do admin chamam `revalidatePath` para refresh imediato
- `next/image` com loader customizado para Supabase Storage
- Capa do imóvel com `priority` em hero/destaque

## 9. Painel admin

### Layout `/admin/layout.tsx`

- **Sidebar fixa** (esquerda): logo "Painel", links de nav, botão "Sair" (server action que limpa o cookie)
- **Topbar** (direita): nome da imobiliária + indicador "logado como `<username>`"

**Itens da sidebar:** Dashboard, Imóveis, Conteúdo do site (sub-itens: Hero, Sobre, Empresa, Redes Sociais, SEO), Carrossel, Conta.

### `/admin` — Dashboard

KPIs (período selecionável: 7d / 30d / 90d / 12m, default 30d):

| KPI                      | Query                                                                             |
| ------------------------ | --------------------------------------------------------------------------------- |
| Visitas totais           | `COUNT(*) WHERE event_type='page_view' AND occurred_at >= now() - interval '...'` |
| Visitantes únicos        | `COUNT(DISTINCT session_id)` no período                                           |
| Visualizações de imóveis | `COUNT(*) WHERE event_type='property_view'`                                       |
| Cliques em contato       | `COUNT(*) WHERE event_type='contact_click'`                                       |
| Taxa de conversão        | `cliques / visualizações_de_imóveis` (%)                                          |
| Imóveis publicados       | `COUNT(*) FROM properties WHERE published_at IS NOT NULL`                         |
| Imóveis em rascunho      | `COUNT(*) FROM properties WHERE published_at IS NULL`                             |

**Gráfico de visitas (linha, período):** eixo X por dia, duas séries (`page_view`, `property_view`), via `recharts`.

**Tabela "Top imóveis"** (top 10 por views): código, título, views, cliques de contato, taxa de conversão. Cada linha → `/admin/imoveis/[id]`.

**Tabela "Buscas recentes"** (últimas 10 `search_submit`): filtros aplicados (formatados), data/hora.

### `/admin/imoveis` — Lista

- Filtros no topo: status, finalidade, categoria, busca livre por código/título
- Tabela paginada (25/página): foto capa, código, título, tipo, status, finalidade (badges), preço, destaque, data atualização, ações
- Ações por linha: Editar, Publicar/Despublicar (toggle), Arquivar (`status='inactive'`)
- Botão "Novo imóvel" → `/admin/imoveis/novo`

### `/admin/imoveis/novo` e `/admin/imoveis/[id]` — Formulário multi-tab

7 tabs em uma única página (mantém estado, evita perda de dados):

1. **Identificação** — categoria (radio, filtra opções de tipo), tipo (select), título, descrição (textarea com preview markdown)
2. **Comercial** — toggles `for_rent` e `for_sale` (≥1 obrigatório); inputs de preço mascarados BRL; condomínio, IPTU opcionais
3. **Características** — área total, área útil, quartos, suítes, banheiros, vagas
4. **Endereço** — `PlacesAutocompleteInput` Google + campos preenchidos editáveis; bairro manual se Google não detectou
5. **Comodidades** — checkboxes para cada `amenity` do enum, com ícones
6. **Fotos** — drag-drop (`react-dropzone`); cada foto com thumbnail, alt text editável, "Definir como capa" (radio único), botão remover, reordenação por drag; upload imediato ao Supabase Storage
7. **Exibição** — status, `is_featured`, `is_main_featured` (com aviso "substituirá o atual"); botão grande "Publicar" / "Despublicar"; "Salvar como rascunho" sempre visível

Server Action `saveProperty(payload)` descrita na seção 7.

### `/admin/conteudo/*`

Cada sub-rota é um form que opera sobre o singleton `site_settings`:

- `/admin/conteudo/hero` — `hero_title`, `hero_subtitle`
- `/admin/conteudo/sobre` — `about_title`, `about_body` (markdown), `about_image_path` (upload)
- `/admin/conteudo/empresa` — todos os campos `company_*`. WhatsApp validado em E.164 com helper de máscara.
- `/admin/conteudo/redes-sociais` — todos os `social_*` (URLs validadas)
- `/admin/conteudo/seo` — `meta_title`, `meta_description`, upload de `favicon_path`

Cada save chama `revalidatePath('/')` e `revalidatePath('/imoveis', 'layout')`.

### `/admin/carrossel`

- Lista visual: thumbnail + alt text + ordem + toggle ativo + botão remover
- Drag para reordenar (`sort_order`)
- Botão "Adicionar slide" abre modal com upload + alt text
- Server Action `saveHeroSlides(slides)` faz sync (insert/update/delete) em transação + `revalidatePath('/')`

### `/admin/conta`

Form de edição de credenciais descrito na seção 6.

### Componentes admin compartilhados

`<DataTable>`, `<FormField>`, `<ImageUploader>`, `<MarkdownEditor>`, `<MoneyInput>` (BRL), `<PhoneInput>` (BR + E.164), `<PlacesAutocompleteInput>`, `<ConfirmDialog>`.

### Validações compartilhadas (`lib/validations/`)

Zod schemas usados tanto no client (RHF) quanto na server action (revalidação no servidor — proteção mesmo se cliente burlar).

```ts
export const propertySchema = z
  .object({
    category: z.enum(['residential', 'commercial', 'mixed']),
    type: z.enum([...allTypes]),
    title: z.string().min(3).max(200),
    description: z.string().default(''),
    for_rent: z.boolean(),
    for_sale: z.boolean(),
    rent_price: z.number().positive().optional(),
    sale_price: z.number().positive().optional(),
    // ... demais campos
  })
  .refine((d) => d.for_rent || d.for_sale, { message: 'Pelo menos uma finalidade' })
  .refine((d) => !d.for_rent || d.rent_price != null, { message: 'Preço de aluguel obrigatório' })
  .refine((d) => !d.for_sale || d.sale_price != null, { message: 'Preço de venda obrigatório' })
  .refine((d) => typeMatchesCategory(d.type, d.category), {
    message: 'Tipo incompatível com categoria',
  });
```

## 10. Métricas — visão consolidada

- **Coleta** descrita na seção 8 (tracker client + endpoint público + bot filter)
- **Queries do dashboard** descritas na seção 9
- **Privacidade (LGPD)**: nenhum PII coletado. `session_id` é UUID anônimo. IP **não** é gravado.
- **Performance**: `analytics_events` cresce rápido. Índices cobrem queries do dashboard. Se passar de ~10M linhas, criar materialized view `daily_metrics` com refresh agendado via `pg_cron`.
- **Retenção**: brutos por 12 meses sem rollup; rollup só se necessário no futuro.

## 11. Configuração e deploy

### Variáveis de ambiente

`.env.example` na raiz:

```bash
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=             # server-only

# Auth admin
AUTH_SECRET=                           # 32+ bytes aleatórios (HS256)

# Google Places
GOOGLE_MAPS_API_KEY=                   # server-only

# Site
NEXT_PUBLIC_SITE_URL=https://...       # canônico (sitemap, OG, WhatsApp link)
```

Validação fail-fast em `src/lib/env.ts` (zod). Server falha no boot se variável obrigatória estiver faltando.

### Setup do Supabase (por cliente)

1. Criar projeto em supabase.com
2. Anotar `URL`, `anon key`, `service_role key`
3. `supabase link --project-ref <ref>`
4. `supabase db push` (aplica migrations)
5. `psql $DATABASE_URL -f supabase/seed.sql` (seed de admin + site_settings)
6. Criar buckets `properties` e `site` (se não foram criados via migration SQL)

Script `scripts/setup-supabase.sh` automatiza steps 4-6.

### Configuração do Netlify

**`netlify.toml`** na raiz:

```toml
[build]
  command = "npm run build"
  publish = ".next"

[[plugins]]
  package = "@netlify/plugin-nextjs"

[build.environment]
  NODE_VERSION = "20"

[[headers]]
  for = "/*"
  [headers.values]
    X-Frame-Options = "DENY"
    X-Content-Type-Options = "nosniff"
    Referrer-Policy = "strict-origin-when-cross-origin"
    Permissions-Policy = "geolocation=(), microphone=(), camera=()"
```

**Setup no painel Netlify:**

1. Conectar repo GitHub (auto-deploy em push para `main`)
2. Configurar env vars (Settings → Environment variables)
3. Configurar domínio customizado
4. Branch `main` → produção; branches/PRs → preview deploys automáticos

### Workflow de desenvolvimento local

```bash
npm install
cp .env.example .env.local
# preencher .env.local

npm run dev                  # Next.js dev em :3000

# Banco (opcional: Supabase local via Docker)
supabase start
supabase db reset            # aplica migrations + seed do zero
supabase gen types typescript --local > src/lib/supabase/types.ts

# Qualidade
npm run typecheck            # tsc --noEmit
npm run lint                 # eslint
npm run test                 # vitest (validações, formatadores, extração de address)
```

### CI (GitHub Actions)

`.github/workflows/ci.yml` em PRs e push:

1. `npm ci`
2. `npm run typecheck`
3. `npm run lint`
4. `npm run test`

Build/deploy fica com Netlify. Recomenda-se branch protection no GitHub exigindo CI verde antes de merge para `main`.

### Onboarding de novo cliente (resumido)

1. Fork ou clone do repo
2. Criar projeto Supabase + buckets
3. Aplicar migrations + seed
4. Configurar projeto no Netlify, conectar repo, configurar env vars + domínio
5. Acessar `<dominio>/admin/login` com `admin` / `123123`
6. **Trocar credenciais imediatamente** em `/admin/conta`
7. Editar conteúdo do site em `/admin/conteudo/*`
8. Subir slides do carrossel em `/admin/carrossel`
9. Cadastrar primeiros imóveis em `/admin/imoveis`

## 12. Não-objetivos (escopo explícito)

Para evitar ambiguidade, ficam **fora** do MVP:

- ❌ Multi-tenant (decidido: single-tenant por cliente)
- ❌ Mapa interativo na página de imóvel
- ❌ Recuperação de senha do admin (single user, troca manual no banco em emergência)
- ❌ Múltiplos usuários admin / permissões granulares
- ❌ Sistema de leads/CRM (botão WhatsApp é o único canal)
- ❌ Vendas online / pagamento
- ❌ Tela de gestão de cidades/bairros (geração automática via Google Places)
- ❌ CRUD de comodidades (enum fixo no banco)
- ❌ Migração para S3 (mas a abstração de storage prepara o terreno)
- ❌ Internacionalização (apenas pt-BR)
- ❌ Vídeos nas galerias (apenas imagens no MVP)

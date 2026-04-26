# Plano 1 — Foundation + Admin Auth — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Inicializar o projeto Next.js 15 + Supabase, montar o esqueleto de UI (layout público + layout admin), implementar autenticação completa do admin (`/admin/login`, middleware, edição de credenciais) e configurar deploy automatizado no Netlify com CI no GitHub.

**Architecture:** Next.js 15 (App Router) com React Server Components no público e Server Actions no admin. Auth via tabela própria `admin_credentials` (bcrypt) + cookie HTTP-only assinado com `jose` (HS256). Middleware do Next protege `/admin/*` exceto `/admin/login`. Banco Supabase Postgres com migrations versionadas. Storage abstraído atrás de uma interface (`StorageDriver`) — implementação atual: Supabase Storage. Deploy via push em `main` para Netlify (plugin oficial `@netlify/plugin-nextjs`).

**Tech Stack:** Next.js 15, React 18, TypeScript 5, TailwindCSS, shadcn/ui, Supabase (Postgres + Storage), `@supabase/supabase-js`, `@supabase/ssr`, `jose`, `bcryptjs`, `zod`, `react-hook-form`, `@hookform/resolvers/zod`, `vitest`, `eslint`, `prettier`, Netlify, GitHub Actions.

---

## File Structure

Arquivos criados/modificados neste plano (tudo a partir da raiz do repo):

### Configuração

- `package.json` — dependências e scripts
- `tsconfig.json` — TS config (gerado pelo `create-next-app`)
- `next.config.mjs` — config do Next.js
- `tailwind.config.ts` — config do Tailwind
- `postcss.config.mjs` — PostCSS para Tailwind
- `.eslintrc.json` — ESLint
- `.prettierrc` + `.prettierignore` — Prettier
- `vitest.config.ts` — Vitest
- `components.json` — shadcn/ui
- `netlify.toml` — Netlify build + headers
- `.env.example` — template de env vars
- `.gitignore` — ignores
- `.github/workflows/ci.yml` — GitHub Actions

### Supabase

- `supabase/config.toml` — Supabase CLI config
- `supabase/migrations/20260426000001_init_enums_and_admin.sql`
- `supabase/migrations/20260426000002_init_locations.sql`
- `supabase/migrations/20260426000003_init_properties.sql`
- `supabase/migrations/20260426000004_init_site_content.sql`
- `supabase/migrations/20260426000005_init_analytics.sql`
- `supabase/migrations/20260426000006_init_rls.sql`
- `supabase/migrations/20260426000007_init_storage_buckets.sql`
- `supabase/seed.sql` — admin inicial + site_settings vazio
- `scripts/setup-supabase.sh` — automação de setup

### App skeleton

- `src/app/layout.tsx` — root (lang="pt-BR", fontes)
- `src/app/globals.css` — Tailwind directives
- `src/app/(public)/layout.tsx` — header + footer público
- `src/app/(public)/page.tsx` — home placeholder
- `src/app/admin/layout.tsx` — sidebar + topbar (protegido)
- `src/app/admin/page.tsx` — dashboard placeholder
- `src/app/admin/login/page.tsx` — login form
- `src/app/admin/login/actions.ts` — login Server Action
- `src/app/admin/logout/route.ts` — logout endpoint
- `src/app/admin/conta/page.tsx` — editar credenciais
- `src/app/admin/conta/actions.ts` — Server Action de edição
- `src/middleware.ts` — protege `/admin/*`

### Bibliotecas

- `src/lib/env.ts` — validação de env via zod
- `src/lib/supabase/server.ts` — cliente Server (cookies)
- `src/lib/supabase/browser.ts` — cliente Browser
- `src/lib/supabase/service-role.ts` — cliente service-role (admin only)
- `src/lib/supabase/types.ts` — tipos gerados (gerados via `supabase gen types`)
- `src/lib/storage/index.ts` — interface `StorageDriver`
- `src/lib/storage/supabase-driver.ts` — implementação Supabase
- `src/lib/storage/get-driver.ts` — factory que retorna driver atual
- `src/lib/auth/hash.ts` — wrappers bcrypt
- `src/lib/auth/session.ts` — wrappers jose JWT
- `src/lib/auth/rate-limit.ts` — verifica login attempts
- `src/lib/auth/get-session.ts` — lê cookie e valida JWT
- `src/lib/auth/require-admin.ts` — redirect se não autenticado
- `src/lib/auth/cookie.ts` — constantes de cookie

### Componentes

- `src/components/public/site-header.tsx`
- `src/components/public/site-footer.tsx`
- `src/components/admin/admin-sidebar.tsx`
- `src/components/admin/admin-topbar.tsx`
- `src/components/admin/logout-button.tsx`
- `src/components/ui/*` — shadcn primitives (button, input, form, label, card, etc)

### Testes

- `tests/lib/env.test.ts`
- `tests/lib/auth/hash.test.ts`
- `tests/lib/auth/session.test.ts`
- `tests/lib/auth/rate-limit.test.ts`
- `tests/lib/storage/supabase-driver.test.ts`

### Documentação

- `README.md` — setup local, deploy, env vars

---

## Task 1: Inicializar projeto Next.js 15

**Files:**

- Create: tudo via `create-next-app`
- Modify: `package.json` (após init)

- [ ] **Step 1: Rodar `create-next-app`**

Run (a partir do diretório do projeto, sem subdir):

```bash
npx create-next-app@latest . --ts --eslint --tailwind --app --src-dir --import-alias "@/*" --no-turbopack --use-npm
```

Quando perguntar `Use Turbopack?`, responder **Não**.
Quando perguntar `Customize default imports?`, responder **Não** (já passamos `--import-alias`).

Expected: gera `package.json`, `tsconfig.json`, `next.config.mjs`, `tailwind.config.ts`, `postcss.config.mjs`, `src/app/`, `src/app/layout.tsx`, `src/app/page.tsx`, `src/app/globals.css`, `.eslintrc.json`, `next-env.d.ts`, `.gitignore`.

- [ ] **Step 2: Verificar versão do Next**

Run: `npx next --version`
Expected: `15.x.x` (qualquer minor da major 15).

Se retornar < 15: `npm install next@latest react@latest react-dom@latest` e voltar a verificar.

- [ ] **Step 3: Limpar conteúdo placeholder**

Substituir `src/app/page.tsx` por:

```tsx
export default function Home() {
  return null;
}
```

(Será reescrito na Task 22.)

- [ ] **Step 4: Rodar dev server e verificar boot**

Run: `npm run dev` (em background). Aguardar 5 s.
Verificar com: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000`
Expected: `200`. Parar o dev server.

- [ ] **Step 5: Commit inicial do scaffold**

```bash
git add -A
git commit -m "chore: initialize Next.js 15 project with TS + Tailwind + ESLint"
```

---

## Task 2: Instalar dependências adicionais

**Files:**

- Modify: `package.json`

- [ ] **Step 1: Instalar libs runtime**

```bash
npm install @supabase/supabase-js@^2 @supabase/ssr@^0.5 jose@^5 bcryptjs@^2 zod@^3 react-hook-form@^7 @hookform/resolvers@^3 react-markdown@^9 remark-gfm@^4 date-fns@^3 class-variance-authority@^0.7 clsx@^2 tailwind-merge@^2 lucide-react@^0.400
```

- [ ] **Step 2: Instalar libs de dev**

```bash
npm install -D @types/bcryptjs vitest@^1 @vitejs/plugin-react happy-dom prettier prettier-plugin-tailwindcss
```

- [ ] **Step 3: Verificar `package.json`**

Confirmar que `dependencies` contém: `@supabase/supabase-js`, `@supabase/ssr`, `jose`, `bcryptjs`, `zod`, `react-hook-form`, `@hookform/resolvers`, `react-markdown`, `remark-gfm`, `date-fns`, `class-variance-authority`, `clsx`, `tailwind-merge`, `lucide-react`. `devDependencies` contém: `@types/bcryptjs`, `vitest`, `@vitejs/plugin-react`, `happy-dom`, `prettier`, `prettier-plugin-tailwindcss`.

- [ ] **Step 4: Commit**

```bash
git add package.json package-lock.json
git commit -m "chore: install runtime and dev dependencies"
```

---

## Task 3: Configurar Prettier

**Files:**

- Create: `.prettierrc`
- Create: `.prettierignore`
- Modify: `package.json` (scripts)

- [ ] **Step 1: Criar `.prettierrc`**

```json
{
  "semi": true,
  "singleQuote": true,
  "trailingComma": "all",
  "printWidth": 100,
  "tabWidth": 2,
  "plugins": ["prettier-plugin-tailwindcss"]
}
```

- [ ] **Step 2: Criar `.prettierignore`**

```
node_modules
.next
.netlify
out
dist
coverage
supabase/migrations/**/*.sql
package-lock.json
```

- [ ] **Step 3: Adicionar scripts em `package.json`**

Em `"scripts"`, adicionar:

```json
"format": "prettier --write .",
"format:check": "prettier --check ."
```

- [ ] **Step 4: Rodar formatter**

Run: `npm run format`
Expected: lista de arquivos formatados.

- [ ] **Step 5: Commit**

```bash
git add .prettierrc .prettierignore package.json
git commit -m "chore: configure Prettier with Tailwind plugin"
```

---

## Task 4: Configurar Vitest

**Files:**

- Create: `vitest.config.ts`
- Create: `tests/sanity.test.ts`
- Modify: `package.json` (scripts)

- [ ] **Step 1: Criar `vitest.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import path from 'node:path';

export default defineConfig({
  test: {
    environment: 'happy-dom',
    globals: false,
    include: ['tests/**/*.test.ts', 'tests/**/*.test.tsx'],
    setupFiles: [],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
});
```

- [ ] **Step 2: Criar teste de sanidade `tests/sanity.test.ts`**

```ts
import { describe, expect, it } from 'vitest';

describe('sanity', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2);
  });
});
```

- [ ] **Step 3: Adicionar scripts em `package.json`**

```json
"test": "vitest run",
"test:watch": "vitest",
"typecheck": "tsc --noEmit"
```

- [ ] **Step 4: Rodar tests + typecheck**

Run: `npm run test`
Expected: `1 passed`.

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add vitest.config.ts tests/sanity.test.ts package.json
git commit -m "chore: configure Vitest with happy-dom and path aliases"
```

---

## Task 5: Configurar shadcn/ui

**Files:**

- Create: `components.json`
- Create: `src/lib/utils.ts`
- Create: `src/components/ui/button.tsx`, `input.tsx`, `label.tsx`, `form.tsx`, `card.tsx`

- [ ] **Step 1: Inicializar shadcn**

Run: `npx shadcn@latest init`

Responder:

- Style: `Default`
- Base color: `Slate`
- CSS variables: `Yes`

Expected: cria `components.json`, atualiza `tailwind.config.ts` (adiciona `darkMode`, `theme.extend.colors`, animações), atualiza `src/app/globals.css` (CSS vars de tema), cria `src/lib/utils.ts` com helper `cn()`.

- [ ] **Step 2: Instalar componentes base**

```bash
npx shadcn@latest add button input label form card toast sonner alert separator
```

Quando perguntar onde colocar, aceitar `src/components/ui`.

Expected: cria múltiplos arquivos em `src/components/ui/`.

- [ ] **Step 3: Verificar typecheck**

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "chore: setup shadcn/ui with base components"
```

---

## Task 6: Validação fail-fast de variáveis de ambiente (TDD)

**Files:**

- Create: `src/lib/env.ts`
- Test: `tests/lib/env.test.ts`
- Create: `.env.example`

- [ ] **Step 1: Criar `.env.example` (template)**

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Auth admin
AUTH_SECRET=

# Google Places (usado no Plano 3)
GOOGLE_MAPS_API_KEY=

# Site
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

- [ ] **Step 2: Escrever testes em `tests/lib/env.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { parseServerEnv, parseClientEnv } from '@/lib/env';

describe('parseServerEnv', () => {
  it('aceita env válido', () => {
    const env = parseServerEnv({
      NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
      SUPABASE_SERVICE_ROLE_KEY: 'service',
      AUTH_SECRET: 'a'.repeat(32),
      GOOGLE_MAPS_API_KEY: 'gmk',
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
    });
    expect(env.AUTH_SECRET).toHaveLength(32);
  });

  it('falha quando AUTH_SECRET tem menos de 32 chars', () => {
    expect(() =>
      parseServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
        SUPABASE_SERVICE_ROLE_KEY: 'service',
        AUTH_SECRET: 'short',
        GOOGLE_MAPS_API_KEY: 'gmk',
        NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
      }),
    ).toThrow();
  });

  it('falha quando NEXT_PUBLIC_SUPABASE_URL não é URL', () => {
    expect(() =>
      parseServerEnv({
        NEXT_PUBLIC_SUPABASE_URL: 'not-a-url',
        NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
        SUPABASE_SERVICE_ROLE_KEY: 'service',
        AUTH_SECRET: 'a'.repeat(32),
        GOOGLE_MAPS_API_KEY: 'gmk',
        NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
      }),
    ).toThrow();
  });
});

describe('parseClientEnv', () => {
  it('aceita apenas as variáveis públicas', () => {
    const env = parseClientEnv({
      NEXT_PUBLIC_SUPABASE_URL: 'https://x.supabase.co',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'anon',
      NEXT_PUBLIC_SITE_URL: 'http://localhost:3000',
    });
    expect(env.NEXT_PUBLIC_SUPABASE_URL).toBe('https://x.supabase.co');
  });
});
```

- [ ] **Step 3: Rodar testes (esperado FALHAR)**

Run: `npm run test -- tests/lib/env.test.ts`
Expected: FAIL (módulo não existe).

- [ ] **Step 4: Implementar `src/lib/env.ts`**

```ts
import { z } from 'zod';

const serverSchema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(1),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
  AUTH_SECRET: z.string().min(32, 'AUTH_SECRET deve ter pelo menos 32 caracteres'),
  GOOGLE_MAPS_API_KEY: z.string().min(1),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
});

const clientSchema = serverSchema.pick({
  NEXT_PUBLIC_SUPABASE_URL: true,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: true,
  NEXT_PUBLIC_SITE_URL: true,
});

export type ServerEnv = z.infer<typeof serverSchema>;
export type ClientEnv = z.infer<typeof clientSchema>;

export function parseServerEnv(source: Record<string, string | undefined>): ServerEnv {
  const result = serverSchema.safeParse(source);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid server environment variables:\n${issues}`);
  }
  return result.data;
}

export function parseClientEnv(source: Record<string, string | undefined>): ClientEnv {
  const result = clientSchema.safeParse(source);
  if (!result.success) {
    const issues = result.error.issues
      .map((i) => `  - ${i.path.join('.')}: ${i.message}`)
      .join('\n');
    throw new Error(`Invalid client environment variables:\n${issues}`);
  }
  return result.data;
}

let cachedServerEnv: ServerEnv | null = null;
export function serverEnv(): ServerEnv {
  if (cachedServerEnv) return cachedServerEnv;
  cachedServerEnv = parseServerEnv(process.env as Record<string, string | undefined>);
  return cachedServerEnv;
}

let cachedClientEnv: ClientEnv | null = null;
export function clientEnv(): ClientEnv {
  if (cachedClientEnv) return cachedClientEnv;
  cachedClientEnv = parseClientEnv({
    NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
    NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL,
  });
  return cachedClientEnv;
}
```

- [ ] **Step 5: Rodar testes (esperado PASSAR)**

Run: `npm run test -- tests/lib/env.test.ts`
Expected: `4 passed`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/env.ts tests/lib/env.test.ts .env.example
git commit -m "feat(env): add fail-fast environment variable validation with zod"
```

---

## Task 7: Inicializar Supabase CLI no projeto

**Files:**

- Create: `supabase/config.toml` (gerado por `supabase init`)
- Create: `supabase/.gitignore`
- Modify: `.gitignore` (adiciona `.env.local`)

- [ ] **Step 1: Verificar se Supabase CLI está instalado**

Run: `supabase --version`
Expected: versão exibida. Se não estiver: instalar globalmente — `npm install -g supabase` (ou seguir instruções da plataforma).

- [ ] **Step 2: Inicializar Supabase no projeto**

Run: `supabase init`

Quando perguntar se quer gerar VS Code settings: responder `n`.

Expected: cria `supabase/config.toml` e `supabase/.gitignore`.

- [ ] **Step 3: Atualizar `.gitignore` raiz**

Adicionar ao final do `.gitignore`:

```
# Local env
.env.local
.env*.local

# Supabase local
supabase/.branches
supabase/.temp
```

- [ ] **Step 4: Commit**

```bash
git add supabase/config.toml supabase/.gitignore .gitignore
git commit -m "chore: initialize Supabase CLI configuration"
```

---

## Task 8: Migration — enums e admin (`auth_login_attempts`, `admin_credentials`)

**Files:**

- Create: `supabase/migrations/20260426000001_init_enums_and_admin.sql`

- [ ] **Step 1: Escrever migration**

```sql
-- 20260426000001_init_enums_and_admin.sql

CREATE TYPE property_category AS ENUM ('residential', 'commercial', 'mixed');

CREATE TYPE property_type AS ENUM (
  'apartment', 'penthouse', 'house', 'townhouse', 'studio',
  'commercial_room', 'store', 'warehouse',
  'land', 'farm'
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

CREATE TABLE admin_credentials (
  id            int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  username      text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  updated_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE auth_login_attempts (
  id           bigserial PRIMARY KEY,
  ip           text NOT NULL,
  attempted_at timestamptz NOT NULL DEFAULT now(),
  succeeded    boolean NOT NULL
);

CREATE INDEX auth_login_attempts_ip_time_idx
  ON auth_login_attempts (ip, attempted_at DESC);
```

- [ ] **Step 2: Verificar sintaxe via dry-run local (opcional, requer Supabase local rodando)**

Se quiser testar agora, suba o Supabase local: `supabase start`. Depois `supabase db reset`. Verifique que aplica sem erro. Caso prefira deixar para a Task 14 (após escrever todas as migrations), pode pular esse step.

- [ ] **Step 3: Commit**

```bash
git add supabase/migrations/20260426000001_init_enums_and_admin.sql
git commit -m "feat(db): add enums and admin credentials tables"
```

---

## Task 9: Migration — cidades e bairros

**Files:**

- Create: `supabase/migrations/20260426000002_init_locations.sql`

- [ ] **Step 1: Escrever migration**

```sql
-- 20260426000002_init_locations.sql

CREATE TABLE cities (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name         text NOT NULL,
  state_code   text NOT NULL,
  country_code text NOT NULL DEFAULT 'BR',
  slug         text NOT NULL,
  normalized   text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now(),
  UNIQUE (country_code, state_code, normalized)
);
CREATE INDEX cities_slug_idx ON cities (slug);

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

- [ ] **Step 2: Commit**

```bash
git add supabase/migrations/20260426000002_init_locations.sql
git commit -m "feat(db): add cities and neighborhoods tables"
```

---

## Task 10: Migration — properties + relations

**Files:**

- Create: `supabase/migrations/20260426000003_init_properties.sql`

- [ ] **Step 1: Escrever migration**

```sql
-- 20260426000003_init_properties.sql

CREATE SEQUENCE property_code_seq START 1;

CREATE TABLE properties (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code              text NOT NULL UNIQUE,
  slug              text NOT NULL UNIQUE,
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
  published_at      timestamptz,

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

-- Trigger para code automático
CREATE OR REPLACE FUNCTION set_property_code() RETURNS TRIGGER AS $$
BEGIN
  IF NEW.code IS NULL OR NEW.code = '' THEN
    NEW.code := 'IMB-' || lpad(nextval('property_code_seq')::text, 4, '0');
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER properties_set_code BEFORE INSERT ON properties
  FOR EACH ROW EXECUTE FUNCTION set_property_code();

-- Trigger para updated_at
CREATE OR REPLACE FUNCTION set_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at := now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER properties_set_updated_at BEFORE UPDATE ON properties
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

-- Tabelas relacionadas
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

CREATE TABLE property_amenities (
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  amenity     amenity NOT NULL,
  PRIMARY KEY (property_id, amenity)
);
```

- [ ] **Step 2: Commit**

```bash
git add supabase/migrations/20260426000003_init_properties.sql
git commit -m "feat(db): add properties, images and amenities tables with triggers"
```

---

## Task 11: Migration — site_settings + hero_slides

**Files:**

- Create: `supabase/migrations/20260426000004_init_site_content.sql`

- [ ] **Step 1: Escrever migration**

```sql
-- 20260426000004_init_site_content.sql

CREATE TABLE site_settings (
  id                int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hero_title        text NOT NULL DEFAULT '',
  hero_subtitle     text NOT NULL DEFAULT '',
  about_title       text NOT NULL DEFAULT '',
  about_body        text NOT NULL DEFAULT '',
  about_image_path  text,
  company_name      text NOT NULL DEFAULT '',
  company_phone     text,
  company_whatsapp  text,
  company_email     text,
  company_address   text,
  company_cnpj      text,
  company_creci     text,
  company_logo_path text,
  social_instagram  text,
  social_facebook   text,
  social_youtube    text,
  social_linkedin   text,
  social_tiktok     text,
  social_x          text,
  meta_title        text NOT NULL DEFAULT '',
  meta_description  text NOT NULL DEFAULT '',
  favicon_path      text,
  updated_at        timestamptz NOT NULL DEFAULT now()
);

CREATE TRIGGER site_settings_set_updated_at BEFORE UPDATE ON site_settings
  FOR EACH ROW EXECUTE FUNCTION set_updated_at();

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

- [ ] **Step 2: Commit**

```bash
git add supabase/migrations/20260426000004_init_site_content.sql
git commit -m "feat(db): add site_settings and hero_slides tables"
```

---

## Task 12: Migration — analytics_events

**Files:**

- Create: `supabase/migrations/20260426000005_init_analytics.sql`

- [ ] **Step 1: Escrever migration**

```sql
-- 20260426000005_init_analytics.sql

CREATE TABLE analytics_events (
  id          bigserial PRIMARY KEY,
  event_type  analytics_event_type NOT NULL,
  occurred_at timestamptz NOT NULL DEFAULT now(),
  path        text NOT NULL,
  property_id uuid REFERENCES properties(id) ON DELETE SET NULL,
  session_id  text NOT NULL,
  user_agent  text,
  referer     text,
  country     text,
  metadata    jsonb NOT NULL DEFAULT '{}'::jsonb
);
CREATE INDEX analytics_events_occurred_idx ON analytics_events (occurred_at DESC);
CREATE INDEX analytics_events_type_occurred_idx ON analytics_events (event_type, occurred_at DESC);
CREATE INDEX analytics_events_property_idx
  ON analytics_events (property_id, occurred_at DESC) WHERE property_id IS NOT NULL;
```

- [ ] **Step 2: Commit**

```bash
git add supabase/migrations/20260426000005_init_analytics.sql
git commit -m "feat(db): add analytics_events table"
```

---

## Task 13: Migration — RLS policies

**Files:**

- Create: `supabase/migrations/20260426000006_init_rls.sql`

- [ ] **Step 1: Escrever migration**

```sql
-- 20260426000006_init_rls.sql

-- Enable RLS on all tables
ALTER TABLE admin_credentials      ENABLE ROW LEVEL SECURITY;
ALTER TABLE auth_login_attempts    ENABLE ROW LEVEL SECURITY;
ALTER TABLE cities                 ENABLE ROW LEVEL SECURITY;
ALTER TABLE neighborhoods          ENABLE ROW LEVEL SECURITY;
ALTER TABLE properties             ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_images        ENABLE ROW LEVEL SECURITY;
ALTER TABLE property_amenities     ENABLE ROW LEVEL SECURITY;
ALTER TABLE site_settings          ENABLE ROW LEVEL SECURITY;
ALTER TABLE hero_slides            ENABLE ROW LEVEL SECURITY;
ALTER TABLE analytics_events       ENABLE ROW LEVEL SECURITY;

-- Public SELECT policies
CREATE POLICY "anon_select_published_properties" ON properties
  FOR SELECT TO anon
  USING (published_at IS NOT NULL);

CREATE POLICY "anon_select_published_property_images" ON property_images
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_images.property_id
        AND p.published_at IS NOT NULL
    )
  );

CREATE POLICY "anon_select_published_property_amenities" ON property_amenities
  FOR SELECT TO anon
  USING (
    EXISTS (
      SELECT 1 FROM properties p
      WHERE p.id = property_amenities.property_id
        AND p.published_at IS NOT NULL
    )
  );

CREATE POLICY "anon_select_cities" ON cities
  FOR SELECT TO anon USING (true);

CREATE POLICY "anon_select_neighborhoods" ON neighborhoods
  FOR SELECT TO anon USING (true);

CREATE POLICY "anon_select_site_settings" ON site_settings
  FOR SELECT TO anon USING (true);

CREATE POLICY "anon_select_active_hero_slides" ON hero_slides
  FOR SELECT TO anon USING (is_active);

-- Public INSERT policy for analytics
CREATE POLICY "anon_insert_analytics_events" ON analytics_events
  FOR INSERT TO anon
  WITH CHECK (
    char_length(session_id) <= 64 AND
    char_length(path) <= 2048
  );

-- admin_credentials and auth_login_attempts: NO policies (only service_role)
```

- [ ] **Step 2: Commit**

```bash
git add supabase/migrations/20260426000006_init_rls.sql
git commit -m "feat(db): enable RLS and add public read policies"
```

---

## Task 14: Migration — storage buckets

**Files:**

- Create: `supabase/migrations/20260426000007_init_storage_buckets.sql`

- [ ] **Step 1: Escrever migration**

```sql
-- 20260426000007_init_storage_buckets.sql

INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES
  (
    'properties', 'properties', true, 10485760,
    ARRAY['image/jpeg','image/png','image/webp','image/avif']
  ),
  (
    'site', 'site', true, 5242880,
    ARRAY['image/jpeg','image/png','image/webp','image/avif','image/x-icon','image/vnd.microsoft.icon']
  )
ON CONFLICT (id) DO NOTHING;

-- Public read access for both buckets
CREATE POLICY "public_read_properties_bucket"
  ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'properties');

CREATE POLICY "public_read_site_bucket"
  ON storage.objects FOR SELECT TO anon
  USING (bucket_id = 'site');

-- Writes only via service_role (no policy for anon writes)
```

- [ ] **Step 2: Commit**

```bash
git add supabase/migrations/20260426000007_init_storage_buckets.sql
git commit -m "feat(db): create storage buckets with public read"
```

---

## Task 15: Aplicar migrations localmente e validar

**Files:** (nenhuma alteração de código)

- [ ] **Step 1: Subir Supabase local**

Run: `supabase start`
Expected: lista de URLs locais (API URL, DB URL, Studio URL, etc.) e chaves anon/service_role.

Anotar `API URL`, `anon key`, `service_role key`.

- [ ] **Step 2: Aplicar migrations**

Run: `supabase db reset`
Expected: derruba o banco, recria, aplica todas as 7 migrations sem erro.

- [ ] **Step 3: Verificar no Studio (opcional)**

Abrir `http://localhost:54323` no browser. Confirmar que as tabelas aparecem.

- [ ] **Step 4: Verificar buckets**

Run:

```bash
curl -s "http://127.0.0.1:54321/storage/v1/bucket" -H "apikey: <SERVICE_ROLE_KEY>"
```

Expected: JSON com dois buckets, `properties` e `site`.

- [ ] **Step 5: Sem código novo, sem commit.**

---

## Task 16: Seed inicial (admin + site_settings)

**Files:**

- Create: `supabase/seed.sql`
- Create: `scripts/generate-admin-hash.ts`

- [ ] **Step 1: Criar `scripts/generate-admin-hash.ts`**

```ts
import bcrypt from 'bcryptjs';

const password = process.argv[2] || '123123';
const hash = bcrypt.hashSync(password, 12);
console.log(hash);
```

- [ ] **Step 2: Gerar hash**

Run: `npx tsx scripts/generate-admin-hash.ts 123123`

(Se `tsx` não estiver disponível: `npm install -D tsx` e tentar novamente.)

Copiar o hash retornado (será usado no seed).

- [ ] **Step 3: Criar `supabase/seed.sql`**

Substituir `<HASH_GERADO_NO_PASSO_2>` pelo valor real:

```sql
-- supabase/seed.sql

INSERT INTO admin_credentials (id, username, password_hash)
VALUES (1, 'admin', '<HASH_GERADO_NO_PASSO_2>')
ON CONFLICT (id) DO NOTHING;

INSERT INTO site_settings (id) VALUES (1)
ON CONFLICT (id) DO NOTHING;
```

- [ ] **Step 4: Aplicar seed**

Run: `supabase db reset` (aplica migrations + seed automaticamente).

- [ ] **Step 5: Validar admin foi criado**

Run:

```bash
psql "postgresql://postgres:postgres@127.0.0.1:54322/postgres" -c "SELECT username FROM admin_credentials;"
```

Expected: linha com `admin`.

- [ ] **Step 6: Commit**

```bash
git add supabase/seed.sql scripts/generate-admin-hash.ts
git commit -m "feat(db): seed admin user and site_settings"
```

---

## Task 17: Gerar tipos TypeScript do Supabase

**Files:**

- Create: `src/lib/supabase/types.ts`
- Modify: `package.json` (script)

- [ ] **Step 1: Adicionar script em `package.json`**

```json
"db:types": "supabase gen types typescript --local > src/lib/supabase/types.ts"
```

- [ ] **Step 2: Garantir diretório existe**

Run: `mkdir -p src/lib/supabase`

- [ ] **Step 3: Gerar tipos**

Run: `npm run db:types`
Expected: cria `src/lib/supabase/types.ts` com `Database` interface contendo todas as tabelas/enums.

- [ ] **Step 4: Verificar typecheck**

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add src/lib/supabase/types.ts package.json
git commit -m "feat(supabase): generate typed Database interface"
```

---

## Task 18: Clientes Supabase (server, browser, service-role)

**Files:**

- Create: `src/lib/supabase/server.ts`
- Create: `src/lib/supabase/browser.ts`
- Create: `src/lib/supabase/service-role.ts`

- [ ] **Step 1: Criar `src/lib/supabase/server.ts`**

```ts
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { serverEnv } from '@/lib/env';
import type { Database } from './types';

export async function getSupabaseServer() {
  const env = serverEnv();
  const cookieStore = await cookies();

  return createServerClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options),
            );
          } catch {
            // Server Component context: ignore (cookies setup happens elsewhere)
          }
        },
      },
    },
  );
}
```

- [ ] **Step 2: Criar `src/lib/supabase/browser.ts`**

```ts
import { createBrowserClient } from '@supabase/ssr';
import { clientEnv } from '@/lib/env';
import type { Database } from './types';

export function getSupabaseBrowser() {
  const env = clientEnv();
  return createBrowserClient<Database>(
    env.NEXT_PUBLIC_SUPABASE_URL,
    env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  );
}
```

- [ ] **Step 3: Criar `src/lib/supabase/service-role.ts`**

```ts
import { createClient } from '@supabase/supabase-js';
import { serverEnv } from '@/lib/env';
import type { Database } from './types';

let cached: ReturnType<typeof createClient<Database>> | null = null;

export function getSupabaseServiceRole() {
  if (cached) return cached;
  const env = serverEnv();
  cached = createClient<Database>(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SERVICE_ROLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}
```

- [ ] **Step 4: Verificar typecheck**

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 5: Commit**

```bash
git add src/lib/supabase/server.ts src/lib/supabase/browser.ts src/lib/supabase/service-role.ts
git commit -m "feat(supabase): add server, browser and service-role clients"
```

---

## Task 19: Abstração de storage — interface

**Files:**

- Create: `src/lib/storage/index.ts`

- [ ] **Step 1: Criar interface**

```ts
// src/lib/storage/index.ts

export type UploadResult = { path: string; url: string };

export interface StorageDriver {
  upload(bucket: string, path: string, file: File | Blob | ArrayBuffer): Promise<UploadResult>;
  delete(bucket: string, path: string): Promise<void>;
  getPublicUrl(bucket: string, path: string): string;
  getSignedUrl(bucket: string, path: string, expiresInSeconds: number): Promise<string>;
}
```

- [ ] **Step 2: Commit**

```bash
git add src/lib/storage/index.ts
git commit -m "feat(storage): add StorageDriver interface"
```

---

## Task 20: Abstração de storage — implementação Supabase (TDD)

**Files:**

- Create: `src/lib/storage/supabase-driver.ts`
- Create: `src/lib/storage/get-driver.ts`
- Test: `tests/lib/storage/supabase-driver.test.ts`

- [ ] **Step 1: Escrever testes em `tests/lib/storage/supabase-driver.test.ts`**

```ts
import { describe, expect, it, vi } from 'vitest';
import { SupabaseStorageDriver } from '@/lib/storage/supabase-driver';

function makeMockClient() {
  const upload = vi.fn().mockResolvedValue({ data: { path: 'abc/file.png' }, error: null });
  const remove = vi.fn().mockResolvedValue({ data: null, error: null });
  const getPublicUrl = vi
    .fn()
    .mockReturnValue({
      data: { publicUrl: 'https://x.supabase.co/storage/v1/object/public/site/abc/file.png' },
    });
  const createSignedUrl = vi
    .fn()
    .mockResolvedValue({ data: { signedUrl: 'https://signed.example/x' }, error: null });
  const from = vi.fn().mockReturnValue({ upload, remove, getPublicUrl, createSignedUrl });
  return {
    client: { storage: { from } } as any,
    upload,
    remove,
    getPublicUrl,
    createSignedUrl,
    from,
  };
}

describe('SupabaseStorageDriver', () => {
  it('faz upload e retorna path + url pública', async () => {
    const m = makeMockClient();
    const driver = new SupabaseStorageDriver(m.client);
    const blob = new Blob(['hi'], { type: 'image/png' });
    const result = await driver.upload('site', 'abc/file.png', blob);
    expect(m.from).toHaveBeenCalledWith('site');
    expect(m.upload).toHaveBeenCalledWith('abc/file.png', blob, expect.any(Object));
    expect(result.path).toBe('abc/file.png');
    expect(result.url).toContain('public');
  });

  it('deleta arquivo', async () => {
    const m = makeMockClient();
    const driver = new SupabaseStorageDriver(m.client);
    await driver.delete('site', 'abc/file.png');
    expect(m.remove).toHaveBeenCalledWith(['abc/file.png']);
  });

  it('retorna URL pública', () => {
    const m = makeMockClient();
    const driver = new SupabaseStorageDriver(m.client);
    const url = driver.getPublicUrl('site', 'abc/file.png');
    expect(url).toContain('public');
  });

  it('retorna signed URL', async () => {
    const m = makeMockClient();
    const driver = new SupabaseStorageDriver(m.client);
    const url = await driver.getSignedUrl('site', 'abc/file.png', 60);
    expect(url).toBe('https://signed.example/x');
    expect(m.createSignedUrl).toHaveBeenCalledWith('abc/file.png', 60);
  });
});
```

- [ ] **Step 2: Rodar testes (esperado FALHAR)**

Run: `npm run test -- tests/lib/storage/supabase-driver.test.ts`
Expected: FAIL (módulo não existe).

- [ ] **Step 3: Implementar `src/lib/storage/supabase-driver.ts`**

```ts
import type { SupabaseClient } from '@supabase/supabase-js';
import type { StorageDriver, UploadResult } from './index';

export class SupabaseStorageDriver implements StorageDriver {
  constructor(private client: SupabaseClient) {}

  async upload(
    bucket: string,
    path: string,
    file: File | Blob | ArrayBuffer,
  ): Promise<UploadResult> {
    const { data, error } = await this.client.storage.from(bucket).upload(path, file as Blob, {
      upsert: true,
      cacheControl: '3600',
    });
    if (error) throw error;
    return { path: data.path, url: this.getPublicUrl(bucket, data.path) };
  }

  async delete(bucket: string, path: string): Promise<void> {
    const { error } = await this.client.storage.from(bucket).remove([path]);
    if (error) throw error;
  }

  getPublicUrl(bucket: string, path: string): string {
    const { data } = this.client.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async getSignedUrl(bucket: string, path: string, expiresInSeconds: number): Promise<string> {
    const { data, error } = await this.client.storage
      .from(bucket)
      .createSignedUrl(path, expiresInSeconds);
    if (error) throw error;
    return data.signedUrl;
  }
}
```

- [ ] **Step 4: Implementar `src/lib/storage/get-driver.ts`**

```ts
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { SupabaseStorageDriver } from './supabase-driver';
import type { StorageDriver } from './index';

let cached: StorageDriver | null = null;

export function getStorageDriver(): StorageDriver {
  if (cached) return cached;
  cached = new SupabaseStorageDriver(getSupabaseServiceRole());
  return cached;
}
```

- [ ] **Step 5: Rodar testes**

Run: `npm run test -- tests/lib/storage/supabase-driver.test.ts`
Expected: `4 passed`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/storage/ tests/lib/storage/
git commit -m "feat(storage): implement Supabase storage driver"
```

---

## Task 21: Auth — wrappers bcrypt (TDD)

**Files:**

- Create: `src/lib/auth/hash.ts`
- Test: `tests/lib/auth/hash.test.ts`

- [ ] **Step 1: Escrever testes em `tests/lib/auth/hash.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { hashPassword, verifyPassword } from '@/lib/auth/hash';

describe('hashPassword / verifyPassword', () => {
  it('verifyPassword retorna true para senha correta', async () => {
    const hash = await hashPassword('secret123');
    expect(await verifyPassword('secret123', hash)).toBe(true);
  });

  it('verifyPassword retorna false para senha errada', async () => {
    const hash = await hashPassword('secret123');
    expect(await verifyPassword('wrong', hash)).toBe(false);
  });

  it('hashPassword gera hashes diferentes para a mesma senha (salt diferente)', async () => {
    const a = await hashPassword('same');
    const b = await hashPassword('same');
    expect(a).not.toBe(b);
  });
});
```

- [ ] **Step 2: Rodar testes (esperado FALHAR)**

Run: `npm run test -- tests/lib/auth/hash.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implementar `src/lib/auth/hash.ts`**

```ts
import bcrypt from 'bcryptjs';

const COST = 12;

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, COST);
}

export async function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}
```

- [ ] **Step 4: Rodar testes**

Run: `npm run test -- tests/lib/auth/hash.test.ts`
Expected: `3 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth/hash.ts tests/lib/auth/hash.test.ts
git commit -m "feat(auth): add bcrypt password hashing helpers"
```

---

## Task 22: Auth — JWT session (TDD)

**Files:**

- Create: `src/lib/auth/session.ts`
- Create: `src/lib/auth/cookie.ts`
- Test: `tests/lib/auth/session.test.ts`

- [ ] **Step 1: Criar `src/lib/auth/cookie.ts`**

```ts
export const ADMIN_COOKIE_NAME = 'imoby_admin_session';
export const ADMIN_COOKIE_PATH = '/admin';
export const ADMIN_COOKIE_MAX_AGE = 60 * 60 * 24 * 7; // 7 days
```

- [ ] **Step 2: Escrever testes em `tests/lib/auth/session.test.ts`**

```ts
import { describe, expect, it } from 'vitest';
import { signSession, verifySession } from '@/lib/auth/session';

const SECRET = 'a'.repeat(32);

describe('signSession / verifySession', () => {
  it('roundtrip preserva subject', async () => {
    const token = await signSession({ sub: 'admin' }, SECRET, 60);
    const payload = await verifySession(token, SECRET);
    expect(payload.sub).toBe('admin');
  });

  it('rejeita token assinado com outra chave', async () => {
    const token = await signSession({ sub: 'admin' }, SECRET, 60);
    await expect(verifySession(token, 'b'.repeat(32))).rejects.toThrow();
  });

  it('rejeita token expirado', async () => {
    const token = await signSession({ sub: 'admin' }, SECRET, -1);
    await expect(verifySession(token, SECRET)).rejects.toThrow();
  });
});
```

- [ ] **Step 3: Rodar testes (esperado FALHAR)**

Run: `npm run test -- tests/lib/auth/session.test.ts`
Expected: FAIL.

- [ ] **Step 4: Implementar `src/lib/auth/session.ts`**

```ts
import { jwtVerify, SignJWT } from 'jose';

export type SessionPayload = { sub: string };

const ALG = 'HS256';

function getKey(secret: string): Uint8Array {
  return new TextEncoder().encode(secret);
}

export async function signSession(
  payload: SessionPayload,
  secret: string,
  expiresInSeconds: number,
): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  return new SignJWT({ sub: payload.sub })
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt(now)
    .setExpirationTime(now + expiresInSeconds)
    .sign(getKey(secret));
}

export async function verifySession(token: string, secret: string): Promise<SessionPayload> {
  const { payload } = await jwtVerify(token, getKey(secret), { algorithms: [ALG] });
  if (typeof payload.sub !== 'string') throw new Error('Invalid payload');
  return { sub: payload.sub };
}
```

- [ ] **Step 5: Rodar testes**

Run: `npm run test -- tests/lib/auth/session.test.ts`
Expected: `3 passed`.

- [ ] **Step 6: Commit**

```bash
git add src/lib/auth/session.ts src/lib/auth/cookie.ts tests/lib/auth/session.test.ts
git commit -m "feat(auth): add JWT session sign/verify helpers"
```

---

## Task 23: Auth — rate limit (TDD)

**Files:**

- Create: `src/lib/auth/rate-limit.ts`
- Test: `tests/lib/auth/rate-limit.test.ts`

- [ ] **Step 1: Escrever testes em `tests/lib/auth/rate-limit.test.ts`**

```ts
import { describe, expect, it, vi } from 'vitest';
import { isRateLimited, recordAttempt, cleanupOldAttempts } from '@/lib/auth/rate-limit';

function makeClient(failedCount: number) {
  const insert = vi.fn().mockResolvedValue({ error: null });
  const lt = vi.fn().mockResolvedValue({ error: null });
  const del = vi.fn().mockReturnValue({ lt });

  const gte = vi.fn().mockResolvedValue({ count: failedCount, error: null });
  const eqSucceeded = vi.fn().mockReturnValue({ gte });
  const eqIp = vi.fn().mockReturnValue({ eq: eqSucceeded });
  const select = vi.fn().mockReturnValue({ eq: eqIp });

  const from = vi.fn().mockImplementation(() => ({
    insert,
    select,
    delete: del,
  }));

  return { client: { from } as any, insert, from };
}

describe('rate-limit', () => {
  it('isRateLimited retorna false abaixo do limite', async () => {
    const m = makeClient(4);
    expect(await isRateLimited(m.client, '1.1.1.1', 5)).toBe(false);
  });

  it('isRateLimited retorna true no/acima do limite', async () => {
    const m = makeClient(5);
    expect(await isRateLimited(m.client, '1.1.1.1', 5)).toBe(true);
  });

  it('recordAttempt insere linha', async () => {
    const m = makeClient(0);
    await recordAttempt(m.client, '1.1.1.1', false);
    expect(m.insert).toHaveBeenCalledWith({ ip: '1.1.1.1', succeeded: false });
  });

  it('cleanupOldAttempts roda sem erro', async () => {
    const m = makeClient(0);
    await expect(cleanupOldAttempts(m.client)).resolves.not.toThrow();
  });
});
```

- [ ] **Step 2: Rodar testes (esperado FALHAR)**

Run: `npm run test -- tests/lib/auth/rate-limit.test.ts`
Expected: FAIL (módulo não existe).

- [ ] **Step 3: Implementar `src/lib/auth/rate-limit.ts`**

```ts
import type { SupabaseClient } from '@supabase/supabase-js';
import type { Database } from '@/lib/supabase/types';

const WINDOW_MINUTES = 15;
const RETENTION_HOURS = 24;

export async function isRateLimited(
  client: SupabaseClient<Database>,
  ip: string,
  maxFailedAttempts: number,
): Promise<boolean> {
  const cutoff = new Date(Date.now() - WINDOW_MINUTES * 60 * 1000).toISOString();
  const { count, error } = await client
    .from('auth_login_attempts')
    .select('*', { count: 'exact', head: true })
    .eq('ip', ip)
    .eq('succeeded', false)
    .gte('attempted_at', cutoff);
  if (error) throw error;
  return (count ?? 0) >= maxFailedAttempts;
}

export async function recordAttempt(
  client: SupabaseClient<Database>,
  ip: string,
  succeeded: boolean,
): Promise<void> {
  const { error } = await client.from('auth_login_attempts').insert({ ip, succeeded });
  if (error) throw error;
}

export async function cleanupOldAttempts(client: SupabaseClient<Database>): Promise<void> {
  const cutoff = new Date(Date.now() - RETENTION_HOURS * 60 * 60 * 1000).toISOString();
  await client.from('auth_login_attempts').delete().lt('attempted_at', cutoff);
}
```

- [ ] **Step 4: Rodar testes**

Run: `npm run test -- tests/lib/auth/rate-limit.test.ts`
Expected: `4 passed`.

- [ ] **Step 5: Commit**

```bash
git add src/lib/auth/rate-limit.ts tests/lib/auth/rate-limit.test.ts
git commit -m "feat(auth): add login rate limiting helpers"
```

---

## Task 24: Auth — getSession e requireAdmin

**Files:**

- Create: `src/lib/auth/get-session.ts`
- Create: `src/lib/auth/require-admin.ts`

- [ ] **Step 1: Criar `src/lib/auth/get-session.ts`**

```ts
import { cookies } from 'next/headers';
import { ADMIN_COOKIE_NAME } from './cookie';
import { verifySession, type SessionPayload } from './session';
import { serverEnv } from '@/lib/env';

export async function getSession(): Promise<SessionPayload | null> {
  const store = await cookies();
  const token = store.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) return null;
  try {
    const env = serverEnv();
    return await verifySession(token, env.AUTH_SECRET);
  } catch {
    return null;
  }
}
```

- [ ] **Step 2: Criar `src/lib/auth/require-admin.ts`**

```ts
import { redirect } from 'next/navigation';
import { getSession } from './get-session';

export async function requireAdmin() {
  const session = await getSession();
  if (!session) {
    redirect('/admin/login');
  }
  return session;
}
```

- [ ] **Step 3: Verificar typecheck**

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 4: Commit**

```bash
git add src/lib/auth/get-session.ts src/lib/auth/require-admin.ts
git commit -m "feat(auth): add getSession and requireAdmin helpers"
```

---

## Task 25: Middleware — proteger `/admin/*`

**Files:**

- Create: `src/middleware.ts`

- [ ] **Step 1: Criar `src/middleware.ts`**

```ts
import { NextResponse, type NextRequest } from 'next/server';
import { jwtVerify } from 'jose';
import { ADMIN_COOKIE_NAME } from '@/lib/auth/cookie';

const PUBLIC_ADMIN_PATHS = ['/admin/login'];

function getKey(): Uint8Array {
  const secret = process.env.AUTH_SECRET;
  if (!secret) throw new Error('AUTH_SECRET not configured');
  return new TextEncoder().encode(secret);
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  // Skip /admin/login (sign-in page) and /admin/api (handled by API itself if needed)
  if (PUBLIC_ADMIN_PATHS.includes(pathname)) {
    return NextResponse.next();
  }

  const token = req.cookies.get(ADMIN_COOKIE_NAME)?.value;
  if (!token) {
    return NextResponse.redirect(new URL('/admin/login', req.url));
  }

  try {
    await jwtVerify(token, getKey(), { algorithms: ['HS256'] });
    return NextResponse.next();
  } catch {
    const res = NextResponse.redirect(new URL('/admin/login', req.url));
    res.cookies.delete(ADMIN_COOKIE_NAME);
    return res;
  }
}

export const config = {
  matcher: ['/admin/:path*'],
};
```

- [ ] **Step 2: Verificar typecheck**

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 3: Commit**

```bash
git add src/middleware.ts
git commit -m "feat(auth): add middleware to protect /admin routes"
```

---

## Task 26: Layout público — header e footer com `site_settings`

**Files:**

- Create: `src/app/(public)/layout.tsx`
- Create: `src/app/(public)/page.tsx`
- Create: `src/components/public/site-header.tsx`
- Create: `src/components/public/site-footer.tsx`
- Create: `src/lib/site-settings/get-site-settings.ts`
- Modify: `src/app/layout.tsx` (lang="pt-BR")
- Modify: `src/app/page.tsx` (delete; será substituído pelo (public) group)

- [ ] **Step 1: Atualizar root `src/app/layout.tsx`**

```tsx
import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
  title: 'Imoby',
  description: 'CMS imobiliário',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={inter.variable}>
      <body className="bg-background min-h-screen font-sans antialiased">{children}</body>
    </html>
  );
}
```

- [ ] **Step 2: Remover `src/app/page.tsx`**

Run: `rm src/app/page.tsx`

(O home será movido para o grupo `(public)`.)

- [ ] **Step 3: Criar `src/lib/site-settings/get-site-settings.ts`**

```ts
import { getSupabaseServer } from '@/lib/supabase/server';
import type { Database } from '@/lib/supabase/types';

export type SiteSettings = Database['public']['Tables']['site_settings']['Row'];

export async function getSiteSettings(): Promise<SiteSettings> {
  const supabase = await getSupabaseServer();
  const { data, error } = await supabase.from('site_settings').select('*').eq('id', 1).single();
  if (error || !data) {
    throw new Error('site_settings not found — run seed');
  }
  return data;
}
```

- [ ] **Step 4: Criar `src/components/public/site-header.tsx`**

```tsx
import Link from 'next/link';
import type { SiteSettings } from '@/lib/site-settings/get-site-settings';

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold">
          {settings.company_name || 'Imobiliária'}
        </Link>
        <nav className="flex gap-6 text-sm">
          <Link href="/">Início</Link>
          <Link href="/imoveis?finalidade=alugar">Alugar</Link>
          <Link href="/imoveis?finalidade=comprar">Comprar</Link>
          <Link href="/#sobre">Sobre</Link>
        </nav>
      </div>
    </header>
  );
}
```

- [ ] **Step 5: Criar `src/components/public/site-footer.tsx`**

```tsx
import type { SiteSettings } from '@/lib/site-settings/get-site-settings';

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const socials: Array<[string | null, string]> = [
    [settings.social_instagram, 'Instagram'],
    [settings.social_facebook, 'Facebook'],
    [settings.social_youtube, 'YouTube'],
    [settings.social_linkedin, 'LinkedIn'],
    [settings.social_tiktok, 'TikTok'],
    [settings.social_x, 'X'],
  ];
  return (
    <footer className="border-t bg-slate-50 py-8 text-sm">
      <div className="container mx-auto grid gap-8 px-4 md:grid-cols-3">
        <div>
          <h3 className="mb-2 font-semibold">{settings.company_name || 'Imobiliária'}</h3>
          {settings.company_address && <p>{settings.company_address}</p>}
          {settings.company_creci && <p>CRECI: {settings.company_creci}</p>}
          {settings.company_cnpj && <p>CNPJ: {settings.company_cnpj}</p>}
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Contato</h3>
          {settings.company_phone && <p>Tel: {settings.company_phone}</p>}
          {settings.company_whatsapp && <p>WhatsApp: {settings.company_whatsapp}</p>}
          {settings.company_email && <p>E-mail: {settings.company_email}</p>}
        </div>
        <div>
          <h3 className="mb-2 font-semibold">Redes sociais</h3>
          <ul className="flex flex-col gap-1">
            {socials
              .filter(([url]) => Boolean(url))
              .map(([url, label]) => (
                <li key={label}>
                  <a href={url ?? '#'} target="_blank" rel="noopener noreferrer">
                    {label}
                  </a>
                </li>
              ))}
          </ul>
        </div>
      </div>
      <div className="container mx-auto mt-6 px-4 text-xs text-slate-500">
        © {new Date().getFullYear()} {settings.company_name || 'Imobiliária'}.
      </div>
    </footer>
  );
}
```

- [ ] **Step 6: Criar `src/app/(public)/layout.tsx`**

```tsx
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { SiteHeader } from '@/components/public/site-header';
import { SiteFooter } from '@/components/public/site-footer';

export default async function PublicLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader settings={settings} />
      <main className="flex-1">{children}</main>
      <SiteFooter settings={settings} />
    </div>
  );
}
```

- [ ] **Step 7: Criar `src/app/(public)/page.tsx`**

```tsx
export default function HomePage() {
  return (
    <div className="container mx-auto px-4 py-16">
      <h1 className="text-3xl font-bold">Em breve</h1>
      <p className="mt-2 text-slate-600">O conteúdo da home será montado nos próximos planos.</p>
    </div>
  );
}
```

- [ ] **Step 8: Verificar boot**

Subir Supabase local se ainda não estiver: `supabase start`.

Criar `.env.local` com as URLs/keys do Supabase local + um `AUTH_SECRET` qualquer:

```
NEXT_PUBLIC_SUPABASE_URL=http://127.0.0.1:54321
NEXT_PUBLIC_SUPABASE_ANON_KEY=<anon key local>
SUPABASE_SERVICE_ROLE_KEY=<service role key local>
AUTH_SECRET=<32+ caracteres aleatórios>
GOOGLE_MAPS_API_KEY=placeholder
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

Run: `npm run dev` (background). `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000`
Expected: `200`. Visualmente: header/footer aparecem com nomes vazios (settings vazio). Parar dev server.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat(public): add public layout with header/footer driven by site_settings"
```

---

## Task 27: Login admin — página + Server Action

**Files:**

- Create: `src/app/admin/login/page.tsx`
- Create: `src/app/admin/login/actions.ts`

- [ ] **Step 1: Criar `src/app/admin/login/actions.ts`**

```ts
'use server';

import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import { z } from 'zod';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { verifyPassword } from '@/lib/auth/hash';
import { signSession } from '@/lib/auth/session';
import { isRateLimited, recordAttempt, cleanupOldAttempts } from '@/lib/auth/rate-limit';
import { ADMIN_COOKIE_NAME, ADMIN_COOKIE_PATH, ADMIN_COOKIE_MAX_AGE } from '@/lib/auth/cookie';
import { serverEnv } from '@/lib/env';

const MAX_FAILED_ATTEMPTS = 5;

const schema = z.object({
  username: z.string().min(1).max(64),
  password: z.string().min(1).max(256),
});

export type LoginState = { error?: string };

export async function loginAction(_prev: LoginState, formData: FormData): Promise<LoginState> {
  const parsed = schema.safeParse({
    username: formData.get('username'),
    password: formData.get('password'),
  });
  if (!parsed.success) return { error: 'Credenciais inválidas' };

  const headerStore = await headers();
  const ip = headerStore.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';

  const sb = getSupabaseServiceRole();

  // Best-effort cleanup
  cleanupOldAttempts(sb).catch(() => {});

  if (await isRateLimited(sb, ip, MAX_FAILED_ATTEMPTS)) {
    return { error: 'Muitas tentativas. Tente novamente em alguns minutos.' };
  }

  const { data: cred, error } = await sb
    .from('admin_credentials')
    .select('username, password_hash')
    .eq('id', 1)
    .single();
  if (error || !cred) {
    await recordAttempt(sb, ip, false);
    return { error: 'Credenciais inválidas' };
  }

  if (
    cred.username !== parsed.data.username ||
    !(await verifyPassword(parsed.data.password, cred.password_hash))
  ) {
    await recordAttempt(sb, ip, false);
    return { error: 'Credenciais inválidas' };
  }

  await recordAttempt(sb, ip, true);

  const env = serverEnv();
  const token = await signSession({ sub: 'admin' }, env.AUTH_SECRET, ADMIN_COOKIE_MAX_AGE);

  const cookieStore = await cookies();
  cookieStore.set(ADMIN_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    path: ADMIN_COOKIE_PATH,
    maxAge: ADMIN_COOKIE_MAX_AGE,
  });

  redirect('/admin');
}
```

- [ ] **Step 2: Criar `src/app/admin/login/page.tsx`**

```tsx
'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card } from '@/components/ui/card';
import { loginAction, type LoginState } from './actions';

const initialState: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending ? 'Entrando…' : 'Entrar'}
    </Button>
  );
}

export default function AdminLoginPage() {
  const [state, formAction] = useFormState(loginAction, initialState);
  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-100 p-4">
      <Card className="w-full max-w-sm p-6">
        <h1 className="mb-4 text-xl font-semibold">Painel administrativo</h1>
        <form action={formAction} className="space-y-4">
          <div>
            <Label htmlFor="username">Usuário</Label>
            <Input id="username" name="username" autoComplete="username" required />
          </div>
          <div>
            <Label htmlFor="password">Senha</Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
          </div>
          {state.error && <p className="text-sm text-red-600">{state.error}</p>}
          <SubmitButton />
        </form>
      </Card>
    </div>
  );
}
```

- [ ] **Step 3: Smoke test no browser**

Run: `npm run dev`. Acessar `http://localhost:3000/admin/login`. Tentar login com credenciais erradas: deve mostrar "Credenciais inválidas". Tentar com `admin` / `123123`: deve redirecionar para `/admin` (nesse momento o middleware pode redirecionar de volta, porque não há `/admin/page.tsx` ainda — está OK; será criado na Task 30).

Parar dev server.

- [ ] **Step 4: Commit**

```bash
git add src/app/admin/login/
git commit -m "feat(auth): add admin login page and server action"
```

---

## Task 28: Logout — endpoint + componente

**Files:**

- Create: `src/app/admin/logout/route.ts`
- Create: `src/components/admin/logout-button.tsx`

- [ ] **Step 1: Criar `src/app/admin/logout/route.ts`**

```ts
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { ADMIN_COOKIE_NAME, ADMIN_COOKIE_PATH } from '@/lib/auth/cookie';

export async function POST() {
  const store = await cookies();
  store.set(ADMIN_COOKIE_NAME, '', {
    path: ADMIN_COOKIE_PATH,
    maxAge: 0,
  });
  return NextResponse.redirect(
    new URL('/admin/login', process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000'),
  );
}
```

- [ ] **Step 2: Criar `src/components/admin/logout-button.tsx`**

```tsx
import { Button } from '@/components/ui/button';

export function LogoutButton() {
  return (
    <form action="/admin/logout" method="post">
      <Button type="submit" variant="outline" size="sm">
        Sair
      </Button>
    </form>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add src/app/admin/logout/route.ts src/components/admin/logout-button.tsx
git commit -m "feat(auth): add logout endpoint and button"
```

---

## Task 29: Layout admin — sidebar e topbar (com route groups)

**Contexto:** o login não pode herdar sidebar/topbar do admin. Solução: usar dois **route groups** dentro de `/admin`:

- `(auth)` — login (sem sidebar/topbar)
- `(dashboard)` — todas as rotas protegidas (sidebar + topbar + `requireAdmin`)

Route groups com parênteses **não aparecem na URL** — o login continua em `/admin/login` e o dashboard em `/admin`.

**Files:**

- Move: `src/app/admin/login/page.tsx` → `src/app/admin/(auth)/login/page.tsx`
- Move: `src/app/admin/login/actions.ts` → `src/app/admin/(auth)/login/actions.ts`
- Create: `src/app/admin/(auth)/layout.tsx` (passthrough — sem chrome)
- Create: `src/app/admin/(dashboard)/layout.tsx` (sidebar + topbar + requireAdmin)
- Create: `src/components/admin/admin-sidebar.tsx`
- Create: `src/components/admin/admin-topbar.tsx`

- [ ] **Step 1: Mover login para grupo `(auth)`**

```bash
mkdir -p "src/app/admin/(auth)/login"
mv src/app/admin/login/page.tsx "src/app/admin/(auth)/login/page.tsx"
mv src/app/admin/login/actions.ts "src/app/admin/(auth)/login/actions.ts"
rmdir src/app/admin/login
```

- [ ] **Step 2: Criar `src/app/admin/(auth)/layout.tsx`**

```tsx
export default function AdminAuthLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
```

- [ ] **Step 3: Criar `src/components/admin/admin-sidebar.tsx`**

```tsx
import Link from 'next/link';

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/imoveis', label: 'Imóveis' },
  { href: '/admin/conteudo/hero', label: 'Conteúdo do site' },
  { href: '/admin/carrossel', label: 'Carrossel' },
  { href: '/admin/conta', label: 'Conta' },
];

export function AdminSidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r bg-white md:block">
      <div className="border-b px-4 py-4 text-base font-semibold">Painel</div>
      <nav className="flex flex-col gap-1 p-2 text-sm">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className="rounded px-3 py-2 hover:bg-slate-100">
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}
```

- [ ] **Step 4: Criar `src/components/admin/admin-topbar.tsx`**

```tsx
import { LogoutButton } from './logout-button';

type Props = { companyName: string };

export function AdminTopbar({ companyName }: Props) {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-4">
      <div className="text-sm font-medium">{companyName || 'Imobiliária'}</div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-slate-500">logado como admin</span>
        <LogoutButton />
      </div>
    </header>
  );
}
```

- [ ] **Step 5: Criar `src/app/admin/(dashboard)/layout.tsx`**

```bash
mkdir -p "src/app/admin/(dashboard)"
```

Criar o arquivo:

```tsx
import { redirect } from 'next/navigation';
import { getSession } from '@/lib/auth/get-session';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { AdminSidebar } from '@/components/admin/admin-sidebar';
import { AdminTopbar } from '@/components/admin/admin-topbar';

export default async function AdminDashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await getSession();
  if (!session) {
    redirect('/admin/login');
  }
  const settings = await getSiteSettings();
  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />
      <div className="flex flex-1 flex-col">
        <AdminTopbar companyName={settings.company_name} />
        <main className="flex-1 p-6">{children}</main>
      </div>
    </div>
  );
}
```

> Não criar `src/app/admin/layout.tsx`. Sem layout no segmento `admin`, cada route group (`(auth)` e `(dashboard)`) provê seu próprio layout. O middleware já protege todas as rotas `/admin/*` exceto `/admin/login`, então `requireAdmin` no layout é redundância defensiva.

- [ ] **Step 6: Verificar typecheck**

Run: `npm run typecheck`
Expected: sem erros.

- [ ] **Step 7: Smoke test**

Run: `npm run dev`. Acessar `/admin/login`: form sem sidebar. Logar com `admin`/`123123`: redireciona para `/admin` (404 — `/admin/(dashboard)/page.tsx` ainda não existe; será criado na próxima task).

Parar dev server.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat(admin): add admin layout with sidebar/topbar via (auth) and (dashboard) route groups"
```

---

## Task 30: Dashboard skeleton

**Files:**

- Create: `src/app/admin/(dashboard)/page.tsx`

- [ ] **Step 1: Criar dashboard placeholder**

```tsx
export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-2xl font-semibold">Dashboard</h1>
      <p className="mt-2 text-sm text-slate-600">
        Os indicadores e gráficos serão adicionados no Plano 5 (Analytics).
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Smoke test**

Run: `npm run dev`. Acessar `/admin/login`, logar com `admin`/`123123`. Deve redirecionar para `/admin` e mostrar dashboard placeholder com sidebar.

Parar dev server.

- [ ] **Step 3: Commit**

```bash
git add src/app/admin/\(dashboard\)/page.tsx
git commit -m "feat(admin): add dashboard skeleton page"
```

---

## Task 31: Editar credenciais — `/admin/conta`

**Files:**

- Create: `src/app/admin/(dashboard)/conta/page.tsx`
- Create: `src/app/admin/(dashboard)/conta/actions.ts`

- [ ] **Step 1: Criar `src/app/admin/(dashboard)/conta/actions.ts`**

```ts
'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { hashPassword, verifyPassword } from '@/lib/auth/hash';

const schema = z
  .object({
    username: z.string().min(3).max(64),
    current_password: z.string().min(1),
    new_password: z.string().min(8).max(256).optional().or(z.literal('')),
    confirm_password: z.string().optional().or(z.literal('')),
  })
  .refine((d) => !d.new_password || (d.new_password && d.new_password === d.confirm_password), {
    message: 'Confirmação não confere',
    path: ['confirm_password'],
  });

export type CredentialsState = { error?: string; success?: boolean };

export async function updateCredentialsAction(
  _prev: CredentialsState,
  formData: FormData,
): Promise<CredentialsState> {
  await requireAdmin();
  const parsed = schema.safeParse({
    username: formData.get('username'),
    current_password: formData.get('current_password'),
    new_password: formData.get('new_password') || '',
    confirm_password: formData.get('confirm_password') || '',
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Dados inválidos' };
  }

  const sb = getSupabaseServiceRole();
  const { data: cred, error } = await sb
    .from('admin_credentials')
    .select('password_hash')
    .eq('id', 1)
    .single();
  if (error || !cred) return { error: 'Não foi possível ler credenciais atuais' };

  const ok = await verifyPassword(parsed.data.current_password, cred.password_hash);
  if (!ok) return { error: 'Senha atual incorreta' };

  const update: Record<string, string> = { username: parsed.data.username };
  if (parsed.data.new_password) {
    update.password_hash = await hashPassword(parsed.data.new_password);
  }

  const { error: updErr } = await sb.from('admin_credentials').update(update).eq('id', 1);
  if (updErr) return { error: 'Falha ao atualizar' };

  revalidatePath('/admin/conta');
  return { success: true };
}
```

- [ ] **Step 2: Criar `src/app/admin/(dashboard)/conta/page.tsx`**

```tsx
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { ContaForm } from './form';

export default async function ContaPage() {
  const sb = getSupabaseServiceRole();
  const { data } = await sb.from('admin_credentials').select('username').eq('id', 1).single();
  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Conta</h1>
      <ContaForm currentUsername={data?.username || ''} />
    </div>
  );
}
```

- [ ] **Step 3: Criar form client `src/app/admin/(dashboard)/conta/form.tsx`**

```tsx
'use client';

import { useFormState, useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateCredentialsAction, type CredentialsState } from './actions';

const initial: CredentialsState = {};

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Salvando…' : 'Salvar'}
    </Button>
  );
}

export function ContaForm({ currentUsername }: { currentUsername: string }) {
  const [state, action] = useFormState(updateCredentialsAction, initial);
  return (
    <form action={action} className="space-y-4">
      <div>
        <Label htmlFor="username">Usuário</Label>
        <Input
          id="username"
          name="username"
          defaultValue={currentUsername}
          required
          minLength={3}
        />
      </div>
      <div>
        <Label htmlFor="current_password">Senha atual</Label>
        <Input id="current_password" name="current_password" type="password" required />
      </div>
      <div>
        <Label htmlFor="new_password">Nova senha (opcional)</Label>
        <Input id="new_password" name="new_password" type="password" minLength={8} />
      </div>
      <div>
        <Label htmlFor="confirm_password">Confirmar nova senha</Label>
        <Input id="confirm_password" name="confirm_password" type="password" minLength={8} />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && <p className="text-sm text-green-600">Atualizado com sucesso.</p>}
      <Submit />
    </form>
  );
}
```

- [ ] **Step 4: Smoke test**

Run: `npm run dev`. Logar. Acessar `/admin/conta`. Trocar a senha de `123123` para `newpass123` (com senha atual `123123`). Logout. Tentar logar com `newpass123` — deve funcionar. Restaurar para `123123` ao final.

Parar dev server.

- [ ] **Step 5: Commit**

```bash
git add src/app/admin/\(dashboard\)/conta/
git commit -m "feat(admin): add credentials editing page"
```

---

## Task 32: Configuração Netlify

**Files:**

- Create: `netlify.toml`

- [ ] **Step 1: Criar `netlify.toml`**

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

- [ ] **Step 2: Verificar build local**

Run: `npm run build`
Expected: build completa sem erros (todas as páginas renderizam corretamente).

- [ ] **Step 3: Commit**

```bash
git add netlify.toml
git commit -m "chore(netlify): add Netlify build configuration"
```

---

## Task 33: GitHub Actions CI

**Files:**

- Create: `.github/workflows/ci.yml`

- [ ] **Step 1: Criar `.github/workflows/ci.yml`**

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

jobs:
  ci:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: '20'
          cache: 'npm'
      - run: npm ci
      - run: npm run typecheck
      - run: npm run lint
      - run: npm run test
      - run: npm run format:check
        env:
          NEXT_PUBLIC_SUPABASE_URL: http://example.local
          NEXT_PUBLIC_SUPABASE_ANON_KEY: anon
          SUPABASE_SERVICE_ROLE_KEY: service
          AUTH_SECRET: aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa
          GOOGLE_MAPS_API_KEY: gmk
          NEXT_PUBLIC_SITE_URL: http://example.local
```

- [ ] **Step 2: Garantir que todos os scripts referenciados existem**

Verificar `package.json` — confirmar que `typecheck`, `lint`, `test`, `format:check` estão definidos. Se algum estiver faltando, adicionar:

- `lint`: `"lint": "next lint"` (já vem do create-next-app)

- [ ] **Step 3: Commit**

```bash
git add .github/workflows/ci.yml
git commit -m "ci: add GitHub Actions workflow with typecheck/lint/test/format"
```

---

## Task 34: README setup section

**Files:**

- Create: `README.md`

- [ ] **Step 1: Criar `README.md`**

````markdown
# Imoby Whitelabel

CMS imobiliário white-label single-tenant. Cada cliente recebe seu próprio deploy + Supabase + domínio.

## Stack

Next.js 15 (App Router), TypeScript, TailwindCSS, shadcn/ui, Supabase (Postgres + Storage), Netlify.

## Setup local

### Pré-requisitos

- Node.js 20+
- Supabase CLI ([install](https://supabase.com/docs/guides/cli))
- Docker (para Supabase local)

### Passos

1. **Clonar e instalar**
   ```bash
   git clone <repo>
   cd imoby-whitelabel
   npm install
   ```
````

2. **Subir Supabase local**

   ```bash
   supabase start
   ```

   Anotar `API URL`, `anon key`, `service_role key` da saída.

3. **Aplicar migrations + seed**

   ```bash
   supabase db reset
   ```

4. **Configurar `.env.local`**

   ```bash
   cp .env.example .env.local
   # Preencher os valores
   ```

   `AUTH_SECRET` precisa ter ≥ 32 caracteres aleatórios. Gere com:

   ```bash
   node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
   ```

5. **Gerar tipos TypeScript**

   ```bash
   npm run db:types
   ```

6. **Rodar dev server**

   ```bash
   npm run dev
   ```

7. **Acessar admin**
   - URL: http://localhost:3000/admin/login
   - Usuário: `admin`
   - Senha: `123123`
   - **Trocar credenciais imediatamente** em `/admin/conta`.

## Scripts

| Script                 | Descrição                 |
| ---------------------- | ------------------------- |
| `npm run dev`          | Dev server                |
| `npm run build`        | Build produção            |
| `npm run start`        | Servir build              |
| `npm run typecheck`    | Type check (tsc --noEmit) |
| `npm run lint`         | ESLint                    |
| `npm run test`         | Vitest                    |
| `npm run format`       | Prettier write            |
| `npm run format:check` | Prettier check            |
| `npm run db:types`     | Gerar tipos do Supabase   |

## Deploy

Deploy automático no Netlify via push para `main`. Configurar env vars no painel Netlify (Settings → Environment variables).

## Onboarding de novo cliente

1. Fork ou clone do repo
2. Criar projeto Supabase em supabase.com
3. `supabase link --project-ref <ref>`
4. `supabase db push`
5. Aplicar seed: `psql $DATABASE_URL -f supabase/seed.sql`
6. Conectar repo ao Netlify, configurar env vars + domínio
7. Acessar `<dominio>/admin/login`, trocar credenciais imediatamente

````

- [ ] **Step 2: Commit**

```bash
git add README.md
git commit -m "docs: add setup and deploy README"
````

---

## Task 35: Final QA — fluxo end-to-end

**Files:** (sem alterações)

- [ ] **Step 1: Limpar e reaplicar tudo do zero**

```bash
supabase stop
supabase start
supabase db reset
npm run db:types
```

- [ ] **Step 2: Build de produção**

```bash
npm run build
```

Expected: sem erros.

- [ ] **Step 3: Subir em modo prod**

```bash
npm run start
```

(em outra aba/terminal)

- [ ] **Step 4: Smoke tests manuais**

- [ ] `GET /` → 200, header e footer renderizam (vazio porque settings vazias)
- [ ] `GET /admin` → 307 redirect para `/admin/login`
- [ ] `GET /admin/conta` → 307 redirect para `/admin/login`
- [ ] `POST /admin/login` com `admin`/`123123` → 303 redirect para `/admin`
- [ ] `GET /admin` (logado) → 200, dashboard skeleton com sidebar
- [ ] `GET /admin/conta` (logado) → 200, form
- [ ] Logout → cookie limpo, `/admin` volta a redirecionar

- [ ] **Step 5: Rate limit**

5 tentativas erradas em sequência → mensagem "Muitas tentativas". Esperar 15min ou limpar `auth_login_attempts` no DB para retomar.

- [ ] **Step 6: Rodar suite de testes e checks finais**

```bash
npm run typecheck
npm run lint
npm run test
npm run format:check
```

Expected: tudo verde.

- [ ] **Step 7: Commit final do plano**

```bash
git add -A
git commit -m "chore: complete Plan 1 (Foundation + Admin Auth)"
```

---

## Resumo de cobertura do spec

Itens do spec (`docs/superpowers/specs/2026-04-26-imoby-whitelabel-cms-design.md`) cobertos por este plano:

| Seção do spec                                                                                                 | Tasks                 |
| ------------------------------------------------------------------------------------------------------------- | --------------------- |
| 2. Stack                                                                                                      | 1, 2, 5               |
| 3. Estrutura de pastas                                                                                        | 1, 17, 26, 29, 30, 31 |
| 4. Camada de storage                                                                                          | 19, 20                |
| 5. Schema do banco — enums + admin + locations + properties + site_content + analytics + RLS + buckets + seed | 8–16                  |
| 6. Autenticação do admin (login, middleware, helpers, edição credenciais)                                     | 21–25, 27, 28, 31     |
| 11. Configuração e deploy (env vars, Netlify, CI, README)                                                     | 6, 32, 33, 34         |

Itens **não** cobertos por este plano (ficam para os Planos 2–5, conforme decomposição):

- Conteúdo do site (forms admin para `site_settings`, `hero_slides`) — **Plano 2**
- Google Places + properties CRUD — **Plano 3**
- Site público (home/listing/detail) — **Plano 4**
- Analytics (tracking + dashboard) — **Plano 5**

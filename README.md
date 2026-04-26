# Imoby Whitelabel

CMS imobiliário white-label single-tenant. Cada cliente recebe seu próprio deploy + Supabase + domínio.

## Stack

Next.js 15 (App Router), TypeScript, Tailwind 4, shadcn/ui, Supabase (Postgres + Storage), Netlify.

## Setup local

### Pré-requisitos

- Node.js 20+
- Conta no [Supabase](https://supabase.com) com um projeto criado

### Passos

1. **Clonar e instalar**

   ```bash
   git clone <repo>
   cd imoby-whitelabel
   npm install
   ```

2. **Aplicar migrations no Supabase remoto**

   No dashboard do Supabase do seu projeto, abra **SQL Editor** e cole o conteúdo de cada arquivo em ordem:
   1. `supabase/migrations/20260426000001_init_enums_and_admin.sql`
   2. `supabase/migrations/20260426000002_init_locations.sql`
   3. `supabase/migrations/20260426000003_init_properties.sql`
   4. `supabase/migrations/20260426000004_init_site_content.sql`
   5. `supabase/migrations/20260426000005_init_analytics.sql`
   6. `supabase/migrations/20260426000006_init_rls.sql`
   7. `supabase/migrations/20260426000007_init_storage_buckets.sql`

   Em seguida, aplique o seed (`supabase/seed.sql`) que cria o usuário `admin` (senha `123123`) e a linha singleton em `site_settings`.

   Alternativa via CLI: `supabase link --project-ref <ref> && supabase db push`.

3. **Configurar `.env.local`**

   ```bash
   cp .env.example .env.local
   ```

   Preencher com os valores do seu projeto Supabase (Settings → API):
   - `NEXT_PUBLIC_SUPABASE_URL` — Project URL
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` — anon (public) key
   - `SUPABASE_SERVICE_ROLE_KEY` — service_role (secret) key — **server-only**
   - `AUTH_SECRET` — gere com:
     ```bash
     node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
     ```
   - `GOOGLE_MAPS_API_KEY` — placeholder por enquanto (usado no Plano 3)
   - `NEXT_PUBLIC_SITE_URL` — `http://localhost:3000` em dev

4. **Rodar dev server**

   ```bash
   npm run dev
   ```

5. **Acessar admin**
   - URL: <http://localhost:3000/admin/login>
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

## Tipos do banco

Os tipos TypeScript em `src/lib/supabase/types.ts` foram escritos à mão refletindo as migrations. Para regenerar a partir do banco real (após aplicar migrations):

```bash
supabase link --project-ref <ref>
supabase gen types typescript --linked > src/lib/supabase/types.ts
```

## Deploy

Deploy automático no Netlify via push para `main`. Configurar env vars no painel Netlify (Settings → Environment variables) com os mesmos valores do `.env.local`.

## Onboarding de novo cliente

1. Fork ou clone do repo
2. Criar projeto Supabase em supabase.com
3. Aplicar migrations e seed (passo 2 acima)
4. Conectar repo ao Netlify, configurar env vars + domínio
5. Acessar `<dominio>/admin/login`, trocar credenciais imediatamente

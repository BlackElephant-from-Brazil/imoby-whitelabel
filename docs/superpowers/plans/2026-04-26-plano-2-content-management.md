# Plano 2 — Content Management — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Permitir ao admin editar todo o conteúdo dinâmico do site (hero, sobre, perfil da empresa, redes sociais, SEO global) e gerenciar os slides do carrossel da home, com integração imediata ao site público (revalidação on-write).

**Architecture:** Server Actions tipadas via `zod` para cada bloco de `site_settings` e para `hero_slides`. Componentes compartilhados em `src/components/forms/` (`<ImageUploader>`, `<MoneyInput>`, `<PhoneInput>`, `<MarkdownArea>`, `<SortableList>`). Upload de mídia via abstração de storage existente. Drag-and-drop com `@dnd-kit/core` + `@dnd-kit/sortable`. Carrossel da home com `embla-carousel-react`. Rota `/admin/conteudo/*` ganha sub-layout com tabs internas.

**Tech Stack:** Next.js 15 Server Actions, RHF + zod, react-dropzone (já instalado), @dnd-kit/core + @dnd-kit/sortable (novo), embla-carousel-react (novo), date-fns, design tokens do Plano 1.

---

## File Structure

### Novas dependências

- `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities` — reorder do carrossel + galeria de fotos (Plano 3)
- `embla-carousel-react` — carrossel da home

### Bibliotecas

- `src/lib/format/brl.ts` — máscara/format BRL
- `src/lib/format/phone.ts` — máscara BR + E.164
- `src/lib/format/url.ts` — sanitize/validate URL
- `src/lib/site-settings/actions.ts` — Server Actions (updateHero, updateAbout, updateCompany, updateSocial, updateSeo)
- `src/lib/site-settings/schemas.ts` — zod schemas compartilhados
- `src/lib/hero-slides/actions.ts` — Server Actions (createSlide, updateSlide, deleteSlide, reorderSlides)
- `src/lib/hero-slides/get-hero-slides.ts` — query helper
- `src/lib/storage/upload-action.ts` — Server Action genérica de upload (recebe FormData, retorna path)

### Componentes admin compartilhados (`src/components/forms/`)

- `field-shell.tsx` — wrapper Label + Input + helper + error
- `submit-button.tsx` — botão com pending state via useFormStatus
- `feedback-banner.tsx` — banner success/error
- `image-uploader.tsx` — single-image upload com preview
- `markdown-area.tsx` — textarea com tab "Editar/Pré-visualizar"
- `money-input.tsx` — input com máscara BRL
- `phone-input.tsx` — input com máscara BR + conversão E.164
- `url-input.tsx` — input URL com validação inline (Plano 2 usa só prefixo https)
- `sortable-list.tsx` — wrapper @dnd-kit reutilizável

### App routes

- `src/app/admin/(dashboard)/conteudo/layout.tsx` — sub-layout com tabs (Hero / Sobre / Empresa / Redes / SEO)
- `src/app/admin/(dashboard)/conteudo/hero/page.tsx`
- `src/app/admin/(dashboard)/conteudo/sobre/page.tsx`
- `src/app/admin/(dashboard)/conteudo/empresa/page.tsx`
- `src/app/admin/(dashboard)/conteudo/redes-sociais/page.tsx`
- `src/app/admin/(dashboard)/conteudo/seo/page.tsx`
- `src/app/admin/(dashboard)/conteudo/page.tsx` — redirect para `/admin/conteudo/hero`
- `src/app/admin/(dashboard)/carrossel/page.tsx` — gestão de slides
- `src/app/admin/(dashboard)/carrossel/slide-list.tsx` — client component sortable

### Site público (integração)

- `src/components/public/hero-carousel.tsx` — embla autoplay 5s + fade, sobreposição da headline
- `src/components/public/markdown.tsx` — renderer markdown com classes typography
- `src/app/(public)/page.tsx` — atualizado para consumir slides + dados reais

### Testes

- `tests/lib/format/brl.test.ts`
- `tests/lib/format/phone.test.ts`

---

## Tasks resumidas

| #   | Task                                                             | Files                                                      | Type     |
| --- | ---------------------------------------------------------------- | ---------------------------------------------------------- | -------- |
| 1   | Instalar deps `@dnd-kit/*` + `embla-carousel-react`              | `package.json`                                             | mecânica |
| 2   | Helpers de formato (TDD: BRL + phone)                            | `lib/format/*` + tests                                     | TDD      |
| 3   | Schemas zod compartilhados de site_settings                      | `lib/site-settings/schemas.ts`                             | código   |
| 4   | Server Actions de site_settings (5 actions)                      | `lib/site-settings/actions.ts`                             | código   |
| 5   | Server Action de upload genérico                                 | `lib/storage/upload-action.ts`                             | código   |
| 6   | Componentes form base (FieldShell, SubmitButton, FeedbackBanner) | `components/forms/*`                                       | código   |
| 7   | Componente ImageUploader (single)                                | `components/forms/image-uploader.tsx`                      | código   |
| 8   | Componente MarkdownArea                                          | `components/forms/markdown-area.tsx`                       | código   |
| 9   | Componentes MoneyInput + PhoneInput                              | `components/forms/{money,phone}-input.tsx`                 | código   |
| 10  | Sub-layout `/admin/conteudo` com tabs                            | `admin/(dashboard)/conteudo/layout.tsx` + redirect         | código   |
| 11  | Página `/admin/conteudo/hero`                                    | `conteudo/hero/page.tsx` + form client                     | código   |
| 12  | Página `/admin/conteudo/sobre`                                   | `conteudo/sobre/page.tsx` + form client (markdown + image) | código   |
| 13  | Página `/admin/conteudo/empresa`                                 | `conteudo/empresa/page.tsx` + form client (phone, logo)    | código   |
| 14  | Página `/admin/conteudo/redes-sociais`                           | `conteudo/redes-sociais/page.tsx` + form client            | código   |
| 15  | Página `/admin/conteudo/seo`                                     | `conteudo/seo/page.tsx` + form client                      | código   |
| 16  | Server Actions hero_slides (CRUD + reorder)                      | `lib/hero-slides/actions.ts` + `get-hero-slides.ts`        | código   |
| 17  | Componente SortableList (@dnd-kit)                               | `components/forms/sortable-list.tsx`                       | código   |
| 18  | Página `/admin/carrossel` (lista + add modal + reorder)          | `admin/(dashboard)/carrossel/*`                            | código   |
| 19  | Componente HeroCarousel (embla, autoplay 5s)                     | `components/public/hero-carousel.tsx`                      | código   |
| 20  | Componente Markdown renderer                                     | `components/public/markdown.tsx`                           | código   |
| 21  | Atualizar home pública com slides reais + sobre markdown         | `app/(public)/page.tsx`                                    | código   |
| 22  | Build + checks finais + commit                                   | -                                                          | QA       |

---

## Decisões de design importantes

- **Upload de imagens**: a Server Action recebe `FormData` (com `File`), valida tamanho/MIME, gera path no formato `<bucket>/<context>/<uuid>.<ext>`, faz upload via `getStorageDriver()`, retorna `{ path, url }`. O client guarda o `path` num `<input type="hidden" />` para enviar no submit principal do form.
- **Bucket**: `site` para tudo de conteúdo do site (hero slides, logo, about_image, favicon).
- **MarkdownArea**: textarea controlled + toggle de preview lado a lado; renderiza com `react-markdown` + `remark-gfm`. Sem WYSIWYG por agora — minimalismo.
- **PhoneInput**: aceita formato `(11) 99999-9999`. Internamente converte para E.164 (`+5511999999999`) antes de salvar. Helper retorna ambos.
- **HeroCarousel**: embla com `autoplay` (`embla-carousel-autoplay`) + fade entre slides. Se 0 slides ativos: renderiza imagem fallback (gradient cream→sand) com headline.
- **Reorder de slides**: arraste por handle, persiste em batch via `reorderSlides([{id, sort_order}])`.
- **Revalidação**: cada Server Action chama `revalidatePath('/')` (e `revalidatePath('/imoveis', 'layout')` quando aplicável — Plano 4) para refletir no público imediatamente.
- **Tabs do `/admin/conteudo`**: tab nav simples no topo do layout, mantém visibility do contexto. Active via `usePathname`.

---

## Não cobertos neste plano (vão para outros planos)

- Validação de telefone E.164 internacional (apenas BR neste plano)
- Crop/resize de imagens server-side (apenas validação de tamanho + MIME por agora)
- Lighthouse / OG image generation
- CRUD de cidades/bairros (geração automática, Plano 3)
- Integração Google Places (Plano 3)
- CRUD de imóveis (Plano 3)
- Listagem pública e detalhe (Plano 4)
- Analytics (Plano 5)

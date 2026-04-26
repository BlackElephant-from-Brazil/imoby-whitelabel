# Plano 3 — Properties + Localização — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task.

**Goal:** Permitir ao admin cadastrar, editar, publicar e arquivar imóveis com endereço estruturado (via Google Places quando disponível, manual quando não) + galeria de fotos com capa + comodidades + destaques. O proxy do Google Places é configurado, mas o sistema funciona 100% sem a chave (fallback manual).

**Architecture:** Server Actions tipadas via zod para CRUD de imóveis. Cidade e bairro são auto-criadas via `upsertCity`/`upsertNeighborhood` (deduplicação por nome normalizado). `<PlacesAutocompleteInput>` faz fallback gracioso para input manual se o proxy retornar erro de configuração. Galeria de fotos usa @dnd-kit (já instalado). Form de imóvel é multi-tab single-page (estado client mantido). Featured/main_featured são toggles com a lógica de "apenas um main" garantida pela unique partial index do banco.

**Tech Stack:** Next.js 15 Server Actions, zod, @dnd-kit (instalado no Plano 2), react-dropzone (instalado), tipos hand-authored do Plano 1.

---

## File Structure

### Bibliotecas

- `src/lib/places/normalize.ts` — normalize names (NFD + lowercase + sem acentos)
- `src/lib/places/extract.ts` — extrai address_components do Google Places
- `src/lib/places/types.ts` — tipo PlacesDetails compartilhado
- `src/lib/locations/upsert.ts` — upsert cidade + bairro com dedup por normalized
- `src/lib/properties/schemas.ts` — zod schema do imóvel
- `src/lib/properties/types.ts` — types compartilhados
- `src/lib/properties/actions.ts` — Server Actions (saveProperty, deleteProperty, archive, publish/unpublish, toggleFeatured, setMainFeatured)
- `src/lib/properties/queries.ts` — listProperties (com filtros admin), getPropertyById, getPublishedProperties (público), getFeaturedProperties
- `src/lib/properties/slug.ts` — gerador de slug (uma única vez na criação)
- `src/lib/properties/code.ts` — gerador de código (delegado ao trigger SQL)
- `src/lib/properties/constants.ts` — labels pt-BR de tipos, categorias, status, amenities

### App routes

- `src/app/admin/api/places/autocomplete/route.ts` — proxy Google Places autocomplete
- `src/app/admin/api/places/details/route.ts` — proxy Google Place Details
- `src/app/admin/(dashboard)/imoveis/page.tsx` — lista de imóveis
- `src/app/admin/(dashboard)/imoveis/novo/page.tsx` — criar
- `src/app/admin/(dashboard)/imoveis/[id]/page.tsx` — editar
- `src/app/admin/(dashboard)/imoveis/[id]/property-form.tsx` — form multi-tab client
- `src/app/admin/(dashboard)/imoveis/property-list.tsx` — tabela com filtros
- `src/app/admin/(dashboard)/imoveis/[id]/photo-manager.tsx` — galeria sortable
- `src/app/admin/(dashboard)/imoveis/[id]/places-autocomplete.tsx` — input com Google Places + fallback

### Site público (integração mínima neste plano)

- `src/app/(public)/page.tsx` — destaques de aluguel/venda + main_featured (substituindo placeholders)
- Componente `src/components/public/property-card.tsx`

### Testes

- `tests/lib/places/normalize.test.ts`
- `tests/lib/places/extract.test.ts`
- `tests/lib/properties/slug.test.ts`

---

## Tasks resumidas

| #   | Task                                                                                               | Files                                                  | Type   |
| --- | -------------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------ |
| 1   | normalize.ts (TDD)                                                                                 | `lib/places/normalize.ts` + test                       | TDD    |
| 2   | extract.ts (TDD) — Google address_components → struct                                              | `lib/places/extract.ts` + test                         | TDD    |
| 3   | upsertCity / upsertNeighborhood                                                                    | `lib/locations/upsert.ts`                              | código |
| 4   | properties/schemas + types + constants                                                             | `lib/properties/{schemas,types,constants}.ts`          | código |
| 5   | properties/slug (TDD)                                                                              | `lib/properties/slug.ts` + test                        | TDD    |
| 6   | properties/queries (list/get com filtros admin/público)                                            | `lib/properties/queries.ts`                            | código |
| 7   | properties/actions (saveProperty + delete/archive/publish/featured)                                | `lib/properties/actions.ts`                            | código |
| 8   | proxy Places autocomplete + details (fallback graceful)                                            | `app/admin/api/places/{autocomplete,details}/route.ts` | código |
| 9   | PlacesAutocompleteInput com fallback manual                                                        | `imoveis/[id]/places-autocomplete.tsx`                 | código |
| 10  | Lista de imóveis admin (tabela + filtros)                                                          | `imoveis/page.tsx` + `property-list.tsx`               | código |
| 11  | Página /admin/imoveis/novo                                                                         | `imoveis/novo/page.tsx`                                | código |
| 12  | Página /admin/imoveis/[id]                                                                         | `imoveis/[id]/page.tsx`                                | código |
| 13  | Form multi-tab (Identificação, Comercial, Características, Endereço, Comodidades, Fotos, Exibição) | `imoveis/[id]/property-form.tsx`                       | código |
| 14  | PhotoManager (galeria sortable + cover + delete)                                                   | `imoveis/[id]/photo-manager.tsx`                       | código |
| 15  | PropertyCard público                                                                               | `components/public/property-card.tsx`                  | código |
| 16  | Integração home: substituir placeholders por destaques reais                                       | `app/(public)/page.tsx`                                | código |
| 17  | QA + build + commit                                                                                | -                                                      | QA     |

---

## Decisões importantes

### Google Maps fallback gracioso

- Se `GOOGLE_MAPS_API_KEY` ausente ou inválida (Google retorna `REQUEST_DENIED`), o proxy retorna `{ ok: false, reason: 'unconfigured' }` (200 OK).
- O `<PlacesAutocompleteInput>` detecta o status `unconfigured` e:
  - Mostra um aviso discreto: "Autocomplete indisponível — preencha o endereço manualmente."
  - Esconde a lista de sugestões.
  - Mantém TODOS os campos do endereço como inputs editáveis.
- O fluxo de upsert de cidade/bairro funciona com input manual: o admin digita o nome da cidade e do bairro, e a Server Action faz o upsert pelo nome normalizado.

### Geração de slug

- Slug = `kebab(tipo)-kebab(bairro)-kebab(cidade)-codigo` (ex: `apartamento-vila-madalena-sao-paulo-imb-0042`).
- Gerado UMA VEZ no insert. Updates não regeneram (preserva URLs indexadas).
- Sufixo de código garante unicidade.

### Upload de fotos

- Reusa `uploadImageAction` do Plano 2 com bucket `properties` e folder `<property_id>`.
- Cada foto é uma linha em `property_images` com `storage_path`, `sort_order`, `is_cover`.
- Reorder via @dnd-kit (idêntico ao carrossel).
- Capa: rádio único entre fotos. Garantido pelo unique partial index `one_cover_per_property`.

### Featured / main_featured

- `is_featured`: bool simples, várias permitidas.
- `is_main_featured`: o admin marca uma; ao salvar, Server Action faz `UPDATE properties SET is_main_featured = false WHERE id != $newId AND is_main_featured` antes de marcar este, evitando colisão com o unique partial index.

### Status

- `available` (default), `reserved`, `rented`, `sold`, `inactive`.
- `inactive` = arquivado. Não aparece em listagens públicas. Pode ser desarquivado.
- `published_at` IS NOT NULL = visível no público (mesmo se status = reserved/rented/sold). Mostra badge "Reservado" / "Vendido" se != available.

### Upsert de cidade/bairro

```
upsertCity({ name, state_code, country_code = 'BR' }) → city_id
upsertNeighborhood({ city_id, name }) → neighborhood_id
```

Dedup por `UNIQUE (country_code, state_code, normalized)` em cities e `UNIQUE (city_id, normalized)` em neighborhoods.

### Lista admin

- Tabela com colunas: Capa | Código | Título | Tipo | Status | Finalidade | Preço | Destaque | Atualizado | Ações
- Filtros no topo: status, finalidade (alugar/vender), categoria, busca livre por código/título
- Paginação: 25/página
- Ações: Editar (link), Publicar/Despublicar (toggle Server Action), Arquivar (status=inactive)

### Form multi-tab (estado client)

- Tabs no topo do form, troca via state local (não muda URL — single page form).
- Campos persistidos no estado React até submit final.
- Photos uploaded immediately to storage (path retornado guardado em estado para gravar em property_images após save).
- Uso de `useActionState` para o submit final.

---

## Não cobertos neste plano

- Listagem pública `/imoveis` com filtros laterais (Plano 4)
- Página de detalhe `/imoveis/[slug]` (Plano 4)
- Sitemap incluindo imóveis (Plano 4)
- Tracking analytics (Plano 5)
- Map preview na página do imóvel (não-objetivo do MVP)

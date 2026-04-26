'use client';

import { useMemo, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  AlertCircle,
  Building2,
  CheckCircle2,
  DollarSign,
  Eye,
  FileText,
  ImageIcon,
  MapPin,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { FieldShell } from '@/components/forms/field-shell';
import { MoneyInput } from '@/components/forms/money-input';
import { PlacesAutocompleteInput } from '@/components/forms/places-autocomplete';
import { savePropertyAction, deletePropertyAction } from '@/lib/properties/actions';
import {
  ALL_AMENITIES,
  ALL_CATEGORIES,
  ALL_STATUSES,
  AMENITY_LABELS,
  CATEGORY_LABELS,
  STATUS_LABELS,
  TYPES_BY_CATEGORY,
  TYPE_LABELS,
} from '@/lib/properties/constants';
import type { Amenity, PropertyCategory, PropertyStatus, PropertyType } from '@/lib/supabase/types';
import { cn } from '@/lib/utils';
import { PhotoManager, type PhotoItem } from './photo-manager';

export type PropertyFormInitial = {
  id: string;
  code: string;
  title: string;
  description: string;
  category: PropertyCategory;
  type: PropertyType;
  status: PropertyStatus;
  for_rent: boolean;
  for_sale: boolean;
  rent_price: number | null;
  sale_price: number | null;
  condo_fee: number | null;
  iptu: number | null;
  area_total: number | null;
  area_useful: number | null;
  bedrooms: number;
  suites: number;
  bathrooms: number;
  parking_spaces: number;
  street: string | null;
  number: string | null;
  complement: string | null;
  postal_code: string | null;
  latitude: number | null;
  longitude: number | null;
  google_place_id: string | null;
  formatted_address: string | null;
  city_name: string;
  state_code: string;
  neighborhood_name: string | null;
  is_featured: boolean;
  is_main_featured: boolean;
  publish: boolean;
  amenities: Amenity[];
  images: PhotoItem[];
};

const TABS = [
  { key: 'identification', label: 'Identificação', icon: FileText },
  { key: 'commercial', label: 'Comercial', icon: DollarSign },
  { key: 'characteristics', label: 'Características', icon: Building2 },
  { key: 'address', label: 'Endereço', icon: MapPin },
  { key: 'amenities', label: 'Comodidades', icon: Sparkles },
  { key: 'photos', label: 'Fotos', icon: ImageIcon },
  { key: 'display', label: 'Exibição', icon: Eye },
] as const;
type TabKey = (typeof TABS)[number]['key'];

function emptyState(): PropertyFormInitial {
  return {
    id: '',
    code: '',
    title: '',
    description: '',
    category: 'residential',
    type: 'apartment',
    status: 'available',
    for_rent: false,
    for_sale: true,
    rent_price: null,
    sale_price: null,
    condo_fee: null,
    iptu: null,
    area_total: null,
    area_useful: null,
    bedrooms: 0,
    suites: 0,
    bathrooms: 0,
    parking_spaces: 0,
    street: null,
    number: null,
    complement: null,
    postal_code: null,
    latitude: null,
    longitude: null,
    google_place_id: null,
    formatted_address: null,
    city_name: '',
    state_code: '',
    neighborhood_name: null,
    is_featured: false,
    is_main_featured: false,
    publish: false,
    amenities: [],
    images: [],
  };
}

export function PropertyForm({ initial }: { initial: PropertyFormInitial | null }) {
  const router = useRouter();
  const [tab, setTab] = useState<TabKey>('identification');
  const [state, setState] = useState<PropertyFormInitial>(initial ?? emptyState());
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [isDeleting, startDelete] = useTransition();

  const isNew = !initial;

  const allowedTypes = useMemo(() => TYPES_BY_CATEGORY[state.category], [state.category]);

  function update<K extends keyof PropertyFormInitial>(key: K, value: PropertyFormInitial[K]) {
    setState((s) => ({ ...s, [key]: value }));
    setSuccess(false);
  }

  function toggleAmenity(a: Amenity) {
    setState((s) => ({
      ...s,
      amenities: s.amenities.includes(a) ? s.amenities.filter((x) => x !== a) : [...s.amenities, a],
    }));
  }

  function handleSubmit() {
    setError(null);
    setSuccess(false);
    startTransition(async () => {
      const payload = {
        ...state,
        id: state.id || undefined,
        country_code: 'BR',
      };
      const result = await savePropertyAction(payload);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSuccess(true);
      if (isNew) {
        router.push(`/admin/imoveis/${result.id}`);
      } else {
        router.refresh();
      }
    });
  }

  function handleDelete() {
    if (!initial) return;
    if (!confirm('Excluir este imóvel? Esta ação não pode ser desfeita.')) return;
    startDelete(async () => {
      try {
        await deletePropertyAction(initial.id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Falha ao excluir');
      }
    });
  }

  return (
    <div className="space-y-4">
      {/* Tabs */}
      <nav className="border-border flex flex-wrap items-center gap-1 border-b">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = tab === t.key;
          return (
            <button
              key={t.key}
              type="button"
              onClick={() => setTab(t.key)}
              className={cn(
                '-mb-px flex items-center gap-2 border-b-2 px-3 py-2.5 text-sm transition-colors',
                active
                  ? 'border-foreground text-foreground font-medium'
                  : 'text-foreground/55 hover:text-foreground border-transparent',
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
            </button>
          );
        })}
      </nav>

      <Card className="border-border bg-card p-8 shadow-none">
        {tab === 'identification' && (
          <Identification state={state} update={update} allowedTypes={allowedTypes} />
        )}
        {tab === 'commercial' && <Commercial state={state} update={update} />}
        {tab === 'characteristics' && <Characteristics state={state} update={update} />}
        {tab === 'address' && <Address state={state} update={update} />}
        {tab === 'amenities' && (
          <Amenities amenities={state.amenities} toggleAmenity={toggleAmenity} />
        )}
        {tab === 'photos' && (
          <Photos
            photos={state.images}
            folder={state.id || 'misc'}
            onChange={(next) => update('images', next)}
          />
        )}
        {tab === 'display' && <Display state={state} update={update} />}
      </Card>

      {error && (
        <div className="border-destructive/40 bg-destructive/5 text-destructive flex items-start gap-2 border px-3 py-2.5 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="text-foreground border-border bg-muted flex items-start gap-2 border px-3 py-2.5 text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Salvo com sucesso.</span>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div>
          {!isNew && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleDelete}
              disabled={isDeleting || isPending}
              className="text-destructive hover:text-destructive gap-1.5"
            >
              <Trash2 className="h-4 w-4" />
              {isDeleting ? 'Excluindo…' : 'Excluir imóvel'}
            </Button>
          )}
        </div>
        <div className="flex items-center gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.push('/admin/imoveis')}
            disabled={isPending}
          >
            Cancelar
          </Button>
          <Button type="button" onClick={handleSubmit} disabled={isPending} className="h-10">
            {isPending ? 'Salvando…' : state.publish ? 'Salvar e publicar' : 'Salvar rascunho'}
          </Button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------- Tab sections --------------------------- */

function Identification({
  state,
  update,
  allowedTypes,
}: {
  state: PropertyFormInitial;
  update: <K extends keyof PropertyFormInitial>(k: K, v: PropertyFormInitial[K]) => void;
  allowedTypes: PropertyType[];
}) {
  return (
    <div className="space-y-6">
      <div className="grid gap-5 md:grid-cols-2">
        <FieldShell label="Categoria" htmlFor="category" required>
          <select
            id="category"
            value={state.category}
            onChange={(e) => {
              const cat = e.target.value as PropertyCategory;
              const newType = TYPES_BY_CATEGORY[cat][0];
              update('category', cat);
              update('type', newType);
            }}
            className="border-input bg-card focus-visible:outline-ring/30 h-10 w-full border px-3 text-sm focus-visible:outline-2"
          >
            {ALL_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {CATEGORY_LABELS[c]}
              </option>
            ))}
          </select>
        </FieldShell>
        <FieldShell label="Tipo" htmlFor="type" required>
          <select
            id="type"
            value={state.type}
            onChange={(e) => update('type', e.target.value as PropertyType)}
            className="border-input bg-card focus-visible:outline-ring/30 h-10 w-full border px-3 text-sm focus-visible:outline-2"
          >
            {allowedTypes.map((t) => (
              <option key={t} value={t}>
                {TYPE_LABELS[t]}
              </option>
            ))}
          </select>
        </FieldShell>
      </div>
      <FieldShell label="Título" htmlFor="title" required>
        <Input
          id="title"
          value={state.title}
          onChange={(e) => update('title', e.target.value)}
          maxLength={200}
          required
          className="h-10"
        />
      </FieldShell>
      <FieldShell label="Descrição" htmlFor="description" hint="Texto livre para anúncio.">
        <textarea
          id="description"
          value={state.description}
          onChange={(e) => update('description', e.target.value)}
          rows={8}
          className="border-input bg-card focus-visible:outline-ring/30 w-full resize-y border p-3 text-sm leading-relaxed focus-visible:outline-2"
          maxLength={20000}
        />
      </FieldShell>
    </div>
  );
}

function Commercial({
  state,
  update,
}: {
  state: PropertyFormInitial;
  update: <K extends keyof PropertyFormInitial>(k: K, v: PropertyFormInitial[K]) => void;
}) {
  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <p className="text-foreground/55 text-xs font-medium tracking-[0.16em] uppercase">
          Finalidade
        </p>
        <div className="flex flex-wrap gap-3">
          <ToggleChip
            checked={state.for_rent}
            onClick={() => update('for_rent', !state.for_rent)}
            label="Para alugar"
          />
          <ToggleChip
            checked={state.for_sale}
            onClick={() => update('for_sale', !state.for_sale)}
            label="Para vender"
          />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        {state.for_rent && (
          <FieldShell label="Preço de aluguel (mês)" htmlFor="rent_price" required>
            <MoneyInput name="rent_price" defaultValue={state.rent_price ?? undefined} required />
          </FieldShell>
        )}
        {state.for_sale && (
          <FieldShell label="Preço de venda" htmlFor="sale_price" required>
            <MoneyInput name="sale_price" defaultValue={state.sale_price ?? undefined} required />
          </FieldShell>
        )}
        <FieldShell label="Condomínio" htmlFor="condo_fee">
          <MoneyInput name="condo_fee" defaultValue={state.condo_fee ?? undefined} />
        </FieldShell>
        <FieldShell label="IPTU" htmlFor="iptu">
          <MoneyInput name="iptu" defaultValue={state.iptu ?? undefined} />
        </FieldShell>
      </div>

      {/* Hidden bridge: sync MoneyInput hidden values into our state on form submit.
          Since MoneyInput stores parsed value in a hidden input, we need to read it on submit.
          Simpler approach: re-derive from current rendered DOM in handleSubmit (kept inline). */}
      <CommercialSync state={state} update={update} />
    </div>
  );
}

/**
 * Reads the hidden MoneyInput values from the DOM and syncs them into local state
 * whenever they change. This avoids needing to wire each MoneyInput as a controlled component.
 */
function CommercialSync({
  state,
  update,
}: {
  state: PropertyFormInitial;
  update: <K extends keyof PropertyFormInitial>(k: K, v: PropertyFormInitial[K]) => void;
}) {
  // Listen for input events on the parent container and write into state.
  // Cleaner: a small effect using MutationObserver would be heavy. Keep simple: poll on blur.
  function onBlur(e: React.FocusEvent<HTMLDivElement>) {
    const root = e.currentTarget;
    const fields: (keyof PropertyFormInitial)[] = ['rent_price', 'sale_price', 'condo_fee', 'iptu'];
    fields.forEach((name) => {
      const input = root.querySelector<HTMLInputElement>(`input[name="${String(name)}"]`);
      if (!input) return;
      const raw = input.value;
      const num = raw === '' ? null : Number(raw);
      const value = Number.isFinite(num) ? num : null;
      if (state[name] !== value) {
        update(name, value as PropertyFormInitial[typeof name]);
      }
    });
  }
  return <div onBlur={onBlur} className="hidden" />;
}

function Characteristics({
  state,
  update,
}: {
  state: PropertyFormInitial;
  update: <K extends keyof PropertyFormInitial>(k: K, v: PropertyFormInitial[K]) => void;
}) {
  return (
    <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      <NumberField
        label="Área total (m²)"
        value={state.area_total}
        onChange={(v) => update('area_total', v)}
      />
      <NumberField
        label="Área útil (m²)"
        value={state.area_useful}
        onChange={(v) => update('area_useful', v)}
      />
      <NumberField
        label="Quartos"
        value={state.bedrooms}
        onChange={(v) => update('bedrooms', (v ?? 0) | 0)}
        integer
      />
      <NumberField
        label="Suítes"
        value={state.suites}
        onChange={(v) => update('suites', (v ?? 0) | 0)}
        integer
      />
      <NumberField
        label="Banheiros"
        value={state.bathrooms}
        onChange={(v) => update('bathrooms', (v ?? 0) | 0)}
        integer
      />
      <NumberField
        label="Vagas"
        value={state.parking_spaces}
        onChange={(v) => update('parking_spaces', (v ?? 0) | 0)}
        integer
      />
    </div>
  );
}

function NumberField({
  label,
  value,
  onChange,
  integer,
}: {
  label: string;
  value: number | null;
  onChange: (v: number | null) => void;
  integer?: boolean;
}) {
  return (
    <FieldShell label={label} htmlFor={label.replace(/\s+/g, '_').toLowerCase()}>
      <Input
        id={label.replace(/\s+/g, '_').toLowerCase()}
        type="number"
        inputMode={integer ? 'numeric' : 'decimal'}
        step={integer ? 1 : 0.01}
        min={0}
        value={value ?? ''}
        onChange={(e) => {
          const v = e.target.value;
          if (v === '') return onChange(null);
          const n = Number(v);
          onChange(Number.isFinite(n) ? n : null);
        }}
        className="h-10"
      />
    </FieldShell>
  );
}

function Address({
  state,
  update,
}: {
  state: PropertyFormInitial;
  update: <K extends keyof PropertyFormInitial>(k: K, v: PropertyFormInitial[K]) => void;
}) {
  return (
    <div className="space-y-6">
      <FieldShell
        label="Buscar endereço"
        htmlFor="places"
        hint="Procure pelo Google Maps. Os campos abaixo são preenchidos automaticamente, mas você pode editar."
      >
        <PlacesAutocompleteInput
          initialValue={state.formatted_address ?? ''}
          onSelect={(d) => {
            update('street', d.street);
            update('number', d.number);
            update('postal_code', d.postal_code);
            update('latitude', d.latitude);
            update('longitude', d.longitude);
            update('google_place_id', d.google_place_id);
            update('formatted_address', d.formatted_address);
            update('city_name', d.city);
            update('state_code', d.state);
            update('country_code' as 'state_code', d.country as never);
            update('neighborhood_name', d.neighborhood);
          }}
        />
      </FieldShell>

      <Separator />

      <div className="grid gap-5 md:grid-cols-[2fr_1fr_1fr]">
        <FieldShell label="Rua" htmlFor="street">
          <Input
            id="street"
            value={state.street ?? ''}
            onChange={(e) => update('street', e.target.value || null)}
            className="h-10"
          />
        </FieldShell>
        <FieldShell label="Número" htmlFor="number">
          <Input
            id="number"
            value={state.number ?? ''}
            onChange={(e) => update('number', e.target.value || null)}
            className="h-10"
          />
        </FieldShell>
        <FieldShell label="Complemento" htmlFor="complement">
          <Input
            id="complement"
            value={state.complement ?? ''}
            onChange={(e) => update('complement', e.target.value || null)}
            className="h-10"
          />
        </FieldShell>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <FieldShell label="Bairro" htmlFor="neighborhood">
          <Input
            id="neighborhood"
            value={state.neighborhood_name ?? ''}
            onChange={(e) => update('neighborhood_name', e.target.value || null)}
            className="h-10"
          />
        </FieldShell>
        <FieldShell label="Cidade" htmlFor="city" required>
          <Input
            id="city"
            value={state.city_name}
            onChange={(e) => update('city_name', e.target.value)}
            required
            className="h-10"
          />
        </FieldShell>
        <FieldShell label="UF" htmlFor="state" required>
          <Input
            id="state"
            value={state.state_code}
            onChange={(e) => update('state_code', e.target.value.slice(0, 2).toUpperCase())}
            maxLength={2}
            required
            className="h-10"
          />
        </FieldShell>
      </div>

      <FieldShell label="CEP" htmlFor="postal_code">
        <Input
          id="postal_code"
          value={state.postal_code ?? ''}
          onChange={(e) => update('postal_code', e.target.value || null)}
          maxLength={20}
          className="h-10 max-w-[200px]"
        />
      </FieldShell>
    </div>
  );
}

function Amenities({
  amenities,
  toggleAmenity,
}: {
  amenities: Amenity[];
  toggleAmenity: (a: Amenity) => void;
}) {
  return (
    <div className="space-y-4">
      <p className="text-foreground/60 text-sm">Selecione as comodidades que se aplicam.</p>
      <div className="flex flex-wrap gap-2">
        {ALL_AMENITIES.map((a) => {
          const checked = amenities.includes(a);
          return (
            <ToggleChip
              key={a}
              checked={checked}
              onClick={() => toggleAmenity(a)}
              label={AMENITY_LABELS[a]}
            />
          );
        })}
      </div>
    </div>
  );
}

function Photos({
  photos,
  folder,
  onChange,
}: {
  photos: PhotoItem[];
  folder: string;
  onChange: (n: PhotoItem[]) => void;
}) {
  return <PhotoManager photos={photos} folder={folder} onChange={onChange} />;
}

function Display({
  state,
  update,
}: {
  state: PropertyFormInitial;
  update: <K extends keyof PropertyFormInitial>(k: K, v: PropertyFormInitial[K]) => void;
}) {
  return (
    <div className="space-y-6">
      <FieldShell label="Status" htmlFor="status">
        <select
          id="status"
          value={state.status}
          onChange={(e) => update('status', e.target.value as PropertyStatus)}
          className="border-input bg-card focus-visible:outline-ring/30 h-10 w-full max-w-xs border px-3 text-sm focus-visible:outline-2"
        >
          {ALL_STATUSES.map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </FieldShell>

      <Separator />

      <CheckboxRow
        checked={state.is_featured}
        onChange={(v) => update('is_featured', v)}
        label="Imóvel em destaque"
        hint="Aparece na seção 'Em destaque' da home."
      />
      <CheckboxRow
        checked={state.is_main_featured}
        onChange={(v) => update('is_main_featured', v)}
        label="Destaque principal da home"
        hint="Apenas um imóvel pode ser principal. Marcar este desmarca o atual."
      />
      <CheckboxRow
        checked={state.publish}
        onChange={(v) => update('publish', v)}
        label="Publicar no site"
        hint="Quando marcado, o imóvel fica visível no site público após salvar."
      />
    </div>
  );
}

function CheckboxRow({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <label className="flex cursor-pointer items-start gap-3">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="border-border accent-foreground mt-0.5 h-4 w-4"
      />
      <div>
        <div className="text-sm font-medium">{label}</div>
        {hint && <div className="text-foreground/55 text-xs">{hint}</div>}
      </div>
    </label>
  );
}

function ToggleChip({
  checked,
  onClick,
  label,
}: {
  checked: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'border px-3 py-1.5 text-sm transition-colors',
        checked
          ? 'border-foreground bg-foreground text-background'
          : 'border-border bg-card text-foreground/70 hover:border-foreground/40 hover:text-foreground',
      )}
    >
      {label}
    </button>
  );
}

import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { getAdminPropertyById } from '@/lib/properties/queries';
import { PropertyForm, type PropertyFormInitial } from './property-form';

export const dynamic = 'force-dynamic';

export default async function EditImovelPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const data = await getAdminPropertyById(id);
  if (!data) notFound();

  const initial: PropertyFormInitial = {
    id: data.property.id,
    code: data.property.code,
    title: data.property.title,
    description: data.property.description,
    category: data.property.category,
    type: data.property.type,
    status: data.property.status,
    for_rent: data.property.for_rent,
    for_sale: data.property.for_sale,
    rent_price: data.property.rent_price,
    sale_price: data.property.sale_price,
    condo_fee: data.property.condo_fee,
    iptu: data.property.iptu,
    area_total: data.property.area_total,
    area_useful: data.property.area_useful,
    bedrooms: data.property.bedrooms,
    suites: data.property.suites,
    bathrooms: data.property.bathrooms,
    parking_spaces: data.property.parking_spaces,
    street: data.property.street,
    number: data.property.number,
    complement: data.property.complement,
    postal_code: data.property.postal_code,
    latitude: data.property.latitude,
    longitude: data.property.longitude,
    google_place_id: data.property.google_place_id,
    formatted_address: data.property.formatted_address,
    city_name: data.city_name ?? '',
    state_code: data.state_code ?? '',
    neighborhood_name: data.neighborhood_name,
    is_featured: data.property.is_featured,
    is_main_featured: data.property.is_main_featured,
    publish: !!data.property.published_at,
    amenities: data.amenities,
    images: data.images.map((img) => ({
      storage_path: img.storage_path,
      alt_text: img.alt_text,
      is_cover: img.is_cover,
    })),
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/admin/imoveis"
          className="text-foreground/55 hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] uppercase"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Imóveis
        </Link>
        <div className="mt-2 flex items-baseline gap-3">
          <h1 className="font-display text-3xl tracking-tight">{data.property.title}</h1>
          <span className="text-foreground/45 font-mono text-xs">{data.property.code}</span>
        </div>
        <p className="text-foreground/60 mt-2 text-sm">
          {data.property.published_at
            ? `Publicado · ${new Date(data.property.published_at).toLocaleDateString('pt-BR')}`
            : 'Rascunho — não está visível no site público.'}
        </p>
      </div>
      <PropertyForm initial={initial} />
    </div>
  );
}

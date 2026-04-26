import Link from 'next/link';
import Image from 'next/image';
import { BedDouble, Bath, Car, Maximize2, ImageOff } from 'lucide-react';
import { formatBRL } from '@/lib/format/brl';
import { TYPE_LABELS, STATUS_LABELS } from '@/lib/properties/constants';
import type { PropertyListItem } from '@/lib/properties/queries';
import { publicStorageUrl } from '@/lib/storage/public-url';
import { cn } from '@/lib/utils';

type Props = {
  property: PropertyListItem;
  variant?: 'grid' | 'main';
};

export function PropertyCard({ property, variant = 'grid' }: Props) {
  const cover = property.cover ? publicStorageUrl('properties', property.cover.storage_path) : null;
  const showRent = property.for_rent && property.rent_price !== null;
  const showSale = property.for_sale && property.sale_price !== null;
  const isMain = variant === 'main';

  const characteristics: { icon: typeof BedDouble; label: string; show: boolean }[] = [
    { icon: BedDouble, label: `${property.bedrooms}`, show: property.bedrooms > 0 },
    { icon: Bath, label: `${property.bathrooms}`, show: property.bathrooms > 0 },
    { icon: Car, label: `${property.parking_spaces}`, show: property.parking_spaces > 0 },
    {
      icon: Maximize2,
      label: property.area_total ? `${Math.round(property.area_total)}m²` : '',
      show: property.area_total !== null && property.area_total > 0,
    },
  ];

  return (
    <Link
      href={`/imoveis/${property.slug}`}
      className={cn(
        'group bg-card text-foreground shadow-soft hover:shadow-float relative block overflow-hidden transition-shadow duration-300',
        isMain ? 'grid lg:grid-cols-[1.5fr_1fr]' : '',
      )}
    >
      <div
        className={cn('bg-muted relative', isMain ? 'aspect-[4/3] lg:aspect-auto' : 'aspect-[4/5]')}
      >
        {cover ? (
          <Image
            src={cover}
            alt={property.cover?.alt_text || property.title}
            fill
            sizes={
              isMain
                ? '(max-width: 1024px) 100vw, 60vw'
                : '(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw'
            }
            className="object-cover transition-transform duration-700 group-hover:scale-[1.03]"
            unoptimized
          />
        ) : (
          <div className="text-foreground/30 flex h-full items-center justify-center">
            <ImageOff className="h-8 w-8" />
          </div>
        )}
        {property.status !== 'available' && (
          <span className="bg-foreground text-background absolute top-4 left-4 px-2.5 py-1 text-[10px] tracking-wide uppercase">
            {STATUS_LABELS[property.status]}
          </span>
        )}
      </div>

      <div className={cn('flex flex-col p-6', isMain && 'lg:p-10')}>
        <div className="text-foreground/55 mb-3 flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase">
          <span>{TYPE_LABELS[property.type]}</span>
          {property.neighborhood_name && (
            <>
              <span aria-hidden>·</span>
              <span>{property.neighborhood_name}</span>
            </>
          )}
        </div>

        <h3 className={cn('font-display tracking-tight', isMain ? 'mb-4 text-3xl' : 'text-xl')}>
          {property.title}
        </h3>

        {property.city_name && (
          <p className="text-foreground/55 mt-1 text-sm">
            {property.city_name}
            {property.neighborhood_name ? '' : ''}
          </p>
        )}

        <div className={cn('mt-5 space-y-1.5', isMain && 'mt-8')}>
          {showRent && (
            <div className="flex items-baseline gap-2">
              <span className="text-foreground/55 text-[11px] tracking-wide uppercase">
                Aluguel
              </span>
              <span className={cn('font-medium tabular-nums', isMain ? 'text-2xl' : 'text-lg')}>
                {formatBRL(property.rent_price)}
                <span className="text-foreground/55 ml-1 text-xs">/mês</span>
              </span>
            </div>
          )}
          {showSale && (
            <div className="flex items-baseline gap-2">
              <span className="text-foreground/55 text-[11px] tracking-wide uppercase">Venda</span>
              <span className={cn('font-medium tabular-nums', isMain ? 'text-2xl' : 'text-lg')}>
                {formatBRL(property.sale_price)}
              </span>
            </div>
          )}
        </div>

        {characteristics.some((c) => c.show) && (
          <ul
            className={cn(
              'border-border/60 text-foreground/70 mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t pt-4 text-xs',
              isMain && 'mt-8',
            )}
          >
            {characteristics
              .filter((c) => c.show)
              .map((c) => {
                const Icon = c.icon;
                return (
                  <li key={c.label + Icon.displayName} className="flex items-center gap-1.5">
                    <Icon className="text-foreground/40 h-3.5 w-3.5" />
                    {c.label}
                  </li>
                );
              })}
          </ul>
        )}

        {isMain && (
          <span className="text-foreground mt-8 inline-flex w-fit items-center text-xs font-medium tracking-[0.18em] uppercase underline underline-offset-4">
            Ver detalhes
          </span>
        )}
      </div>
    </Link>
  );
}

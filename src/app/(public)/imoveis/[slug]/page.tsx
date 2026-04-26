import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, BedDouble, Bath, Car, Maximize2, Sparkles, MapPin } from 'lucide-react';
import { getPublishedPropertyBySlug } from '@/lib/properties/public-queries';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { publicStorageUrl } from '@/lib/storage/public-url';
import { formatBRL } from '@/lib/format/brl';
import {
  AMENITY_LABELS,
  STATUS_LABELS,
  TYPE_LABELS,
  CATEGORY_LABELS,
} from '@/lib/properties/constants';
import { PublicMarkdown } from '@/components/public/markdown';
import { PropertyGallery } from './property-gallery';
import { PropertyViewTracker } from './property-view-tracker';
import { WhatsAppCTA } from './whatsapp-cta';

export const revalidate = 60;

type Params = { slug: string };

export async function generateMetadata({ params }: { params: Promise<Params> }): Promise<Metadata> {
  const { slug } = await params;
  const data = await getPublishedPropertyBySlug(slug);
  if (!data) return { title: 'Imóvel não encontrado' };
  const settings = await getSiteSettings().catch(() => null);

  const companyName = settings?.company_name || 'Imoby';
  const cover = data.images.find((i) => i.is_cover) ?? data.images[0];
  const description = data.property.description
    ? data.property.description.replace(/\s+/g, ' ').slice(0, 160)
    : `${TYPE_LABELS[data.property.type]} ${data.neighborhood_name ? `em ${data.neighborhood_name}` : ''}${data.city_name ? `, ${data.city_name}` : ''}`;

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const canonical = `${siteUrl}/imoveis/${slug}`;
  const ogImage = cover ? publicStorageUrl('properties', cover.storage_path) : undefined;

  return {
    title: `${data.property.title} | ${companyName}`,
    description,
    alternates: { canonical },
    openGraph: {
      title: data.property.title,
      description,
      url: canonical,
      type: 'website',
      images: ogImage ? [{ url: ogImage }] : undefined,
    },
    twitter: {
      card: ogImage ? 'summary_large_image' : 'summary',
      title: data.property.title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
  };
}

export default async function PropertyDetailPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const data = await getPublishedPropertyBySlug(slug);
  if (!data) notFound();

  const settings = await getSiteSettings().catch(() => null);
  const { property, images, amenities, city_name, state_code, neighborhood_name } = data;

  const photos = images.map((img) => ({
    id: img.id,
    src: publicStorageUrl('properties', img.storage_path),
    alt: img.alt_text || property.title,
  }));

  const purposeBadges: string[] = [];
  if (property.for_rent) purposeBadges.push('Para alugar');
  if (property.for_sale) purposeBadges.push('Para vender');

  const characteristics = [
    { icon: BedDouble, label: 'Quartos', value: property.bedrooms, show: property.bedrooms > 0 },
    {
      icon: BedDouble,
      label: 'Suítes',
      value: property.suites,
      show: property.suites > 0,
    },
    { icon: Bath, label: 'Banheiros', value: property.bathrooms, show: property.bathrooms > 0 },
    {
      icon: Car,
      label: 'Vagas',
      value: property.parking_spaces,
      show: property.parking_spaces > 0,
    },
    {
      icon: Maximize2,
      label: 'Área total',
      value: property.area_total ? `${property.area_total} m²` : null,
      show: !!property.area_total,
    },
    {
      icon: Maximize2,
      label: 'Área útil',
      value: property.area_useful ? `${property.area_useful} m²` : null,
      show: !!property.area_useful,
    },
  ];

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const propertyUrl = `${siteUrl}/imoveis/${slug}`;
  const whatsappMessage = `Olá! Tenho interesse no imóvel ${property.code} - ${property.title}. ${propertyUrl}`;
  const hasWhatsapp = !!settings?.company_whatsapp;

  return (
    <article className="bg-background pb-32 lg:pb-0">
      <PropertyViewTracker propertyId={property.id} path={`/imoveis/${slug}`} />
      <div className="mx-auto max-w-7xl px-6 pt-8 pb-6 lg:px-10">
        <Link
          href="/imoveis"
          className="text-foreground/55 hover:text-foreground inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.16em] uppercase"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Voltar para o catálogo
        </Link>
      </div>

      <div className="mx-auto max-w-7xl px-6 lg:px-10">
        <PropertyGallery photos={photos} />
      </div>

      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-12 lg:grid-cols-[1fr_380px] lg:gap-16 lg:px-10 lg:py-16">
        {/* Conteúdo principal */}
        <main className="space-y-10">
          <header className="space-y-4">
            <div className="text-foreground/55 flex flex-wrap items-center gap-2 text-[11px] font-medium tracking-[0.16em] uppercase">
              <span>{CATEGORY_LABELS[property.category]}</span>
              <span aria-hidden>·</span>
              <span>{TYPE_LABELS[property.type]}</span>
              <span aria-hidden>·</span>
              <span className="font-mono">{property.code}</span>
              {property.status !== 'available' && (
                <>
                  <span aria-hidden>·</span>
                  <span className="text-destructive/80">{STATUS_LABELS[property.status]}</span>
                </>
              )}
            </div>
            <h1 className="text-display-2 text-foreground">{property.title}</h1>
            {(neighborhood_name || city_name) && (
              <p className="text-foreground/65 flex items-center gap-2 text-base">
                <MapPin className="h-4 w-4" />
                {[neighborhood_name, city_name, state_code].filter(Boolean).join(', ')}
              </p>
            )}
            <div className="flex flex-wrap gap-2 pt-2">
              {purposeBadges.map((b) => (
                <span
                  key={b}
                  className="border-foreground/30 inline-flex border px-2.5 py-1 text-[10px] tracking-wide uppercase"
                >
                  {b}
                </span>
              ))}
            </div>
          </header>

          {characteristics.some((c) => c.show) && (
            <section className="border-border/60 grid grid-cols-2 gap-x-6 gap-y-5 border-y py-6 sm:grid-cols-3 md:grid-cols-6">
              {characteristics
                .filter((c) => c.show)
                .map((c) => {
                  const Icon = c.icon;
                  return (
                    <div key={c.label} className="space-y-1">
                      <div className="text-foreground/45 flex items-center gap-1.5 text-[11px] tracking-wide uppercase">
                        <Icon className="h-3.5 w-3.5" />
                        {c.label}
                      </div>
                      <div className="font-display text-foreground text-2xl tabular-nums">
                        {c.value}
                      </div>
                    </div>
                  );
                })}
            </section>
          )}

          {property.description && (
            <section>
              <h2 className="text-eyebrow mb-4">Sobre o imóvel</h2>
              <PublicMarkdown>{property.description}</PublicMarkdown>
            </section>
          )}

          {amenities.length > 0 && (
            <section>
              <h2 className="text-eyebrow mb-4">Comodidades</h2>
              <ul className="flex flex-wrap gap-2">
                {amenities.map((a) => (
                  <li
                    key={a}
                    className="border-border bg-card text-foreground/75 inline-flex items-center gap-1.5 border px-3 py-1.5 text-xs"
                  >
                    <Sparkles className="text-accent h-3.5 w-3.5" />
                    {AMENITY_LABELS[a]}
                  </li>
                ))}
              </ul>
            </section>
          )}

          {property.formatted_address && (
            <section>
              <h2 className="text-eyebrow mb-4">Endereço</h2>
              <p className="text-foreground/75">{property.formatted_address}</p>
            </section>
          )}
        </main>

        {/* Sidebar */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="bg-card border-border shadow-soft border p-8">
            <p className="text-eyebrow mb-4">Valores</p>
            <div className="space-y-4">
              {property.for_rent && property.rent_price !== null && (
                <PriceLine label="Aluguel" value={`${formatBRL(property.rent_price)}/mês`} large />
              )}
              {property.for_sale && property.sale_price !== null && (
                <PriceLine label="Venda" value={formatBRL(property.sale_price)} large />
              )}
              {property.condo_fee !== null && (
                <PriceLine label="Condomínio" value={formatBRL(property.condo_fee)} />
              )}
              {property.iptu !== null && (
                <PriceLine label="IPTU (anual)" value={formatBRL(property.iptu)} />
              )}
            </div>

            {hasWhatsapp ? (
              <div className="mt-8 hidden lg:block">
                <WhatsAppCTA
                  whatsapp={settings!.company_whatsapp!}
                  message={whatsappMessage}
                  propertyId={property.id}
                  path={`/imoveis/${slug}`}
                />
              </div>
            ) : (
              <div className="text-foreground/55 mt-8 hidden text-xs lg:block">
                {settings?.company_phone && (
                  <p>
                    Tel:{' '}
                    <a
                      href={`tel:${settings.company_phone.replace(/\D/g, '')}`}
                      className="hover:text-foreground"
                    >
                      {settings.company_phone}
                    </a>
                  </p>
                )}
                {settings?.company_email && (
                  <p className="mt-1">
                    E-mail:{' '}
                    <a href={`mailto:${settings.company_email}`} className="hover:text-foreground">
                      {settings.company_email}
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* Mobile sticky CTA */}
      {hasWhatsapp && (
        <WhatsAppCTA
          whatsapp={settings!.company_whatsapp!}
          message={whatsappMessage}
          variant="sticky"
          propertyId={property.id}
          path={`/imoveis/${slug}`}
        />
      )}
    </article>
  );
}

function PriceLine({ label, value, large }: { label: string; value: string; large?: boolean }) {
  return (
    <div>
      <div className="text-foreground/55 text-[11px] tracking-wide uppercase">{label}</div>
      <div
        className={
          large ? 'font-display mt-1 text-3xl tabular-nums' : 'mt-0.5 text-sm tabular-nums'
        }
      >
        {value}
      </div>
    </div>
  );
}

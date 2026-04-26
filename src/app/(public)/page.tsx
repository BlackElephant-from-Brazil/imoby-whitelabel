import Link from 'next/link';
import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { getActiveHeroSlides } from '@/lib/hero-slides/get-hero-slides';
import { getFeaturedProperties, getMainFeaturedProperty } from '@/lib/properties/queries';
import { publicStorageUrl } from '@/lib/storage/public-url';
import { HeroCarousel } from '@/components/public/hero-carousel';
import { PublicMarkdown } from '@/components/public/markdown';
import { PropertyCard } from '@/components/public/property-card';

export default async function HomePage() {
  const [settings, slides, rentFeatured, saleFeatured, mainFeatured] = await Promise.all([
    getSiteSettings(),
    getActiveHeroSlides(),
    getFeaturedProperties('rent', 6),
    getFeaturedProperties('sale', 6),
    getMainFeaturedProperty(),
  ]);

  const headline = settings.hero_title || 'Imóveis selecionados,\nencontrados com calma.';
  const subline =
    settings.hero_subtitle ||
    'Curadoria de propriedades para morar, investir e descansar. Cada imóvel é apresentado com tempo e cuidado.';

  const carouselSlides = slides.map((s) => ({
    id: s.id,
    src: publicStorageUrl('site', s.image_path),
    alt: s.alt_text || 'Imagem do carrossel',
  }));
  const hasCarousel = carouselSlides.length > 0;

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="relative isolate min-h-[640px] overflow-hidden lg:min-h-[760px]">
        <HeroCarousel slides={carouselSlides} />

        <div
          className={
            hasCarousel
              ? 'relative z-10 mx-auto flex h-full min-h-[640px] max-w-7xl flex-col justify-end px-6 pt-32 pb-32 text-white lg:min-h-[760px] lg:px-10 lg:pb-44'
              : 'text-foreground relative z-10 mx-auto max-w-7xl px-6 pt-24 pb-32 lg:px-10 lg:pt-36 lg:pb-44'
          }
        >
          <p className={hasCarousel ? 'text-eyebrow mb-8 !text-white/80' : 'text-eyebrow mb-8'}>
            Imobiliária boutique
          </p>
          <h1 className="text-display-1 max-w-5xl whitespace-pre-line">{headline}</h1>
          <p
            className={
              hasCarousel
                ? 'mt-8 max-w-2xl text-lg leading-relaxed text-white/85'
                : 'text-foreground/70 mt-10 max-w-2xl text-lg leading-relaxed'
            }
          >
            {subline}
          </p>
        </div>
      </section>

      {/* Filtros (placeholder até Plano 4) */}
      <section className="bg-background">
        <div className="mx-auto max-w-7xl px-6 lg:px-10">
          <div className="bg-card shadow-float relative -mt-12 grid gap-6 p-10 md:grid-cols-3 lg:gap-10 lg:p-12">
            <div>
              <p className="text-eyebrow mb-3">Tipo</p>
              <div className="text-foreground/40 text-sm">— em breve —</div>
            </div>
            <div className="border-border/60 md:border-l md:pl-10">
              <p className="text-eyebrow mb-3">Cidade</p>
              <div className="text-foreground/40 text-sm">— em breve —</div>
            </div>
            <div className="border-border/60 md:border-l md:pl-10">
              <p className="text-eyebrow mb-3">Bairro</p>
              <div className="text-foreground/40 text-sm">— em breve —</div>
            </div>
          </div>
        </div>
      </section>

      {/* Destaques Aluguel */}
      {rentFeatured.length > 0 && (
        <FeaturedSection
          eyebrow="Para alugar"
          title="Selecionados para alugar."
          properties={rentFeatured}
          ctaHref="/imoveis?finalidade=alugar"
        />
      )}

      {/* Destaques Venda */}
      {saleFeatured.length > 0 && (
        <FeaturedSection
          eyebrow="Para comprar"
          title="Selecionados para venda."
          properties={saleFeatured}
          ctaHref="/imoveis?finalidade=comprar"
        />
      )}

      {/* Sobre */}
      <section id="sobre" className="border-border/60 border-t">
        <div className="mx-auto grid max-w-7xl gap-16 px-6 py-24 lg:grid-cols-12 lg:gap-20 lg:px-10 lg:py-32">
          <div className="lg:col-span-5">
            <p className="text-eyebrow mb-6">Sobre nós</p>
            <h2 className="text-display-2 text-foreground">
              {settings.about_title || 'Atendimento próximo,\ndecisões sem pressa.'}
            </h2>
          </div>
          <div className="lg:col-span-7">
            {settings.about_image_path && (
              <div className="bg-muted shadow-soft relative mb-10 aspect-[4/5] max-w-md overflow-hidden">
                <Image
                  src={publicStorageUrl('site', settings.about_image_path)}
                  alt={settings.about_title || 'Sobre nós'}
                  fill
                  sizes="(max-width: 768px) 100vw, 480px"
                  className="object-cover"
                  unoptimized
                />
              </div>
            )}
            {settings.about_body ? (
              <PublicMarkdown>{settings.about_body}</PublicMarkdown>
            ) : (
              <p className="text-foreground/75 text-lg leading-relaxed">
                Acreditamos que escolher um imóvel é uma decisão que merece tempo e clareza.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Imóvel principal em destaque */}
      {mainFeatured && (
        <section className="bg-muted/40 border-border/60 border-t">
          <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
            <p className="text-eyebrow mb-4">Em foco</p>
            <h2 className="text-display-2 text-foreground mb-12">A escolha do mês.</h2>
            <PropertyCard property={mainFeatured} variant="main" />
          </div>
        </section>
      )}
    </div>
  );
}

function FeaturedSection({
  eyebrow,
  title,
  properties,
  ctaHref,
}: {
  eyebrow: string;
  title: string;
  properties: Awaited<ReturnType<typeof getFeaturedProperties>>;
  ctaHref: string;
}) {
  return (
    <section className="border-border/60 border-t">
      <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
        <div className="mb-12 flex flex-wrap items-end justify-between gap-6">
          <div>
            <p className="text-eyebrow mb-4">{eyebrow}</p>
            <h2 className="text-display-2 text-foreground">{title}</h2>
          </div>
          <Link
            href={ctaHref}
            className="text-foreground hover:text-foreground/70 inline-flex items-center gap-2 text-xs font-medium tracking-[0.18em] uppercase"
          >
            Ver todos
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
          {properties.slice(0, 6).map((p) => (
            <PropertyCard key={p.id} property={p} />
          ))}
        </div>
      </div>
    </section>
  );
}

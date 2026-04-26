import Image from 'next/image';
import { getSiteSettings } from '@/lib/site-settings/get-site-settings';
import { getActiveHeroSlides } from '@/lib/hero-slides/get-hero-slides';
import { publicStorageUrl } from '@/lib/storage/public-url';
import { HeroCarousel } from '@/components/public/hero-carousel';
import { PublicMarkdown } from '@/components/public/markdown';

export default async function HomePage() {
  const [settings, slides] = await Promise.all([getSiteSettings(), getActiveHeroSlides()]);

  const headline = settings.hero_title || 'Imóveis selecionados,\nencontrados com calma.';
  const subline =
    settings.hero_subtitle ||
    'Curadoria de propriedades para morar, investir e descansar. Cada imóvel é apresentado com tempo e cuidado.';

  const carouselSlides = slides.map((s) => ({
    id: s.id,
    src: publicStorageUrl('site', s.image_path),
    alt: s.alt_text || 'Imagem do carrossel',
  }));

  return (
    <div className="bg-background">
      {/* Hero */}
      <section className="relative isolate min-h-[640px] overflow-hidden lg:min-h-[760px]">
        <HeroCarousel slides={carouselSlides} />

        <div
          className={
            carouselSlides.length > 0
              ? 'relative z-10 mx-auto flex h-full min-h-[640px] max-w-7xl flex-col justify-end px-6 pt-32 pb-32 text-white lg:min-h-[760px] lg:px-10 lg:pb-44'
              : 'text-foreground relative z-10 mx-auto max-w-7xl px-6 pt-24 pb-32 lg:px-10 lg:pt-36 lg:pb-44'
          }
        >
          <p
            className={
              carouselSlides.length > 0 ? 'text-eyebrow mb-8 !text-white/80' : 'text-eyebrow mb-8'
            }
          >
            Imobiliária boutique
          </p>
          <h1 className="text-display-1 max-w-5xl whitespace-pre-line">{headline}</h1>
          <p
            className={
              carouselSlides.length > 0
                ? 'mt-8 max-w-2xl text-lg leading-relaxed text-white/85'
                : 'text-foreground/70 mt-10 max-w-2xl text-lg leading-relaxed'
            }
          >
            {subline}
          </p>
        </div>
      </section>

      {/* Filter card flutuante (será conectado no Plano 3) */}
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

      {/* Placeholder de imóveis em destaque (Plano 4) */}
      <section className="bg-muted/40 border-border/60 border-t">
        <div className="mx-auto max-w-7xl px-6 py-24 lg:px-10 lg:py-32">
          <p className="text-eyebrow mb-4">Em destaque</p>
          <h2 className="text-display-2 text-foreground mb-12">A seleção desta semana.</h2>
          <div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-card shadow-soft hover:shadow-float aspect-[4/5] transition-shadow duration-300"
              >
                <div className="text-foreground/30 flex h-full items-center justify-center text-sm">
                  Imóvel {i}
                </div>
              </div>
            ))}
          </div>
          <p className="text-foreground/50 mt-12 text-sm italic">
            Catálogo de imóveis disponível em breve.
          </p>
        </div>
      </section>
    </div>
  );
}

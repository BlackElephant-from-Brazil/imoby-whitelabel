import { getAllHeroSlides } from '@/lib/hero-slides/get-hero-slides';
import { SlideManager } from './slide-manager';

export default async function CarrosselPage() {
  const slides = await getAllHeroSlides();
  return (
    <div className="space-y-8">
      <div>
        <p className="text-foreground/55 mb-1 text-xs font-medium tracking-[0.18em] uppercase">
          Carrossel da home
        </p>
        <h1 className="font-display text-3xl tracking-tight">Slides</h1>
        <p className="text-foreground/60 mt-2 max-w-2xl text-sm">
          Imagens exibidas em sequência no banner principal da home. Arraste para reordenar,
          desative para ocultar temporariamente sem perder o slide.
        </p>
      </div>
      <SlideManager initialSlides={slides} />
    </div>
  );
}

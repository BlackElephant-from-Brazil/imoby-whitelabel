'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import Autoplay from 'embla-carousel-autoplay';
import { cn } from '@/lib/utils';

type Slide = { id: string; src: string; alt: string };

type Props = {
  slides: Slide[];
  /** Autoplay interval in ms. */
  intervalMs?: number;
};

export function HeroCarousel({ slides, intervalMs = 5500 }: Props) {
  const [emblaRef, emblaApi] = useEmblaCarousel(
    { loop: true, align: 'start', containScroll: false },
    [Autoplay({ delay: intervalMs, stopOnInteraction: false, stopOnMouseEnter: true })],
  );
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!emblaApi) return;
    const onSelect = () => setSelected(emblaApi.selectedScrollSnap());
    emblaApi.on('select', onSelect);
    onSelect();
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi]);

  if (slides.length === 0) {
    // Fallback: editorial gradient when no slides are configured
    return (
      <div
        aria-hidden
        className="from-muted via-background to-secondary absolute inset-0 bg-gradient-to-br"
      />
    );
  }

  return (
    <>
      <div className="absolute inset-0 overflow-hidden" ref={emblaRef}>
        <div className="flex h-full">
          {slides.map((s) => (
            <div key={s.id} className="relative h-full min-w-0 flex-[0_0_100%]">
              <Image
                src={s.src}
                alt={s.alt}
                fill
                priority={s === slides[0]}
                sizes="100vw"
                className="object-cover"
                unoptimized
              />
            </div>
          ))}
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-black/15 via-transparent to-black/35" />
      </div>

      {slides.length > 1 && (
        <div className="pointer-events-none absolute right-6 bottom-6 z-10 flex gap-2 lg:right-10">
          {slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              aria-label={`Ir para slide ${i + 1}`}
              onClick={() => emblaApi?.scrollTo(i)}
              className={cn(
                'pointer-events-auto h-1.5 transition-all',
                i === selected ? 'w-8 bg-white/95' : 'w-4 bg-white/45',
              )}
            />
          ))}
        </div>
      )}
    </>
  );
}

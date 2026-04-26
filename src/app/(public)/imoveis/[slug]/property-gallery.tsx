'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';
import { cn } from '@/lib/utils';

type Photo = { id: string; src: string; alt: string };

export function PropertyGallery({ photos }: { photos: Photo[] }) {
  const [emblaRef, emblaApi] = useEmblaCarousel({ loop: true });
  const [thumbsRef, thumbsApi] = useEmblaCarousel({
    containScroll: 'keepSnaps',
    dragFree: true,
  });
  const [selected, setSelected] = useState(0);

  useEffect(() => {
    if (!emblaApi || !thumbsApi) return;
    const onSelect = () => {
      const i = emblaApi.selectedScrollSnap();
      setSelected(i);
      thumbsApi.scrollTo(i);
    };
    emblaApi.on('select', onSelect);
    onSelect();
    return () => {
      emblaApi.off('select', onSelect);
    };
  }, [emblaApi, thumbsApi]);

  if (photos.length === 0) {
    return (
      <div className="bg-muted text-foreground/40 flex aspect-[16/10] items-center justify-center">
        <Maximize2 className="h-8 w-8" />
      </div>
    );
  }

  return (
    <div className="space-y-3">
      <div className="bg-muted relative overflow-hidden">
        <div ref={emblaRef} className="overflow-hidden">
          <div className="flex">
            {photos.map((p, i) => (
              <div key={p.id} className="relative aspect-[16/10] min-w-0 flex-[0_0_100%]">
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  priority={i === 0}
                  sizes="(max-width: 1024px) 100vw, 70vw"
                  className="object-cover"
                  unoptimized
                />
              </div>
            ))}
          </div>
        </div>
        {photos.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => emblaApi?.scrollPrev()}
              aria-label="Imagem anterior"
              className="bg-background/80 hover:bg-background absolute top-1/2 left-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => emblaApi?.scrollNext()}
              aria-label="Próxima imagem"
              className="bg-background/80 hover:bg-background absolute top-1/2 right-3 flex h-10 w-10 -translate-y-1/2 items-center justify-center"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="bg-background/85 text-foreground/70 absolute right-3 bottom-3 px-2.5 py-1 text-xs tabular-nums">
              {selected + 1} / {photos.length}
            </div>
          </>
        )}
      </div>

      {photos.length > 1 && (
        <div ref={thumbsRef} className="overflow-hidden">
          <div className="flex gap-2">
            {photos.map((p, i) => (
              <button
                type="button"
                key={p.id}
                onClick={() => emblaApi?.scrollTo(i)}
                className={cn(
                  'bg-muted relative aspect-[4/3] w-24 shrink-0 overflow-hidden transition-opacity',
                  i === selected ? 'ring-foreground ring-2' : 'opacity-70 hover:opacity-100',
                )}
              >
                <Image
                  src={p.src}
                  alt={p.alt}
                  fill
                  sizes="96px"
                  className="object-cover"
                  unoptimized
                />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

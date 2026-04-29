'use client';

import { useActionState, useEffect, useState, useTransition } from 'react';
import Image from 'next/image';
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { FieldShell } from '@/components/forms/field-shell';
import { ImageUploader } from '@/components/forms/image-uploader';
import { FeedbackBanner } from '@/components/forms/feedback-banner';
import { SubmitButton } from '@/components/forms/submit-button';
import {
  createSlide,
  deleteSlide,
  reorderSlides,
  updateSlide,
  type SlideActionState,
} from '@/lib/hero-slides/actions';
import type { HeroSlide } from '@/lib/hero-slides/get-hero-slides';
import { publicStorageUrl } from '@/lib/storage/public-url';
import { cn } from '@/lib/utils';

const initial: SlideActionState = {};

export function SlideManager({ initialSlides }: { initialSlides: HeroSlide[] }) {
  const [slides, setSlides] = useState<HeroSlide[]>(initialSlides);
  const [showAdd, setShowAdd] = useState(false);
  const [createState, createAction] = useActionState(createSlide, initial);
  const [pendingReorder, startReorder] = useTransition();

  useEffect(() => {
    if (createState.slide) {
      setSlides((prev) => [...prev, createState.slide!]);
    }
  }, [createState.slide]);

  // Sync after server revalidation: when initialSlides reference changes (after action),
  // reset local state.
  if (slides !== initialSlides && slides.length === 0 && initialSlides.length > 0) {
    setSlides(initialSlides);
  }

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function onDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = slides.findIndex((s) => s.id === active.id);
    const newIndex = slides.findIndex((s) => s.id === over.id);
    const next = arrayMove(slides, oldIndex, newIndex);
    setSlides(next);

    startReorder(async () => {
      await reorderSlides(next.map((s, idx) => ({ id: s.id, sort_order: idx })));
    });
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="text-foreground/60 text-sm">
          {slides.length} {slides.length === 1 ? 'slide' : 'slides'}
          {pendingReorder && (
            <span className="text-foreground/45 ml-2 italic">salvando ordem…</span>
          )}
        </div>
        <Button onClick={() => setShowAdd((v) => !v)} variant="outline" className="h-9 gap-2">
          <Plus className="h-4 w-4" />
          {showAdd ? 'Cancelar' : 'Adicionar slide'}
        </Button>
      </div>

      {showAdd && (
        <Card className="border-border bg-card p-6 shadow-none">
          <form
            action={(formData) => {
              createAction(formData);
              setShowAdd(false);
            }}
            className="space-y-5"
          >
            <FieldShell
              label="Imagem"
              htmlFor="image_path"
              hint="Recomendado 16:9, 1920×1080 ou maior."
            >
              <ImageUploader
                name="image_path"
                bucket="site"
                folder="hero"
                publicUrlFor={(p) => publicStorageUrl('site', p)}
                aspect="wide"
              />
            </FieldShell>
            <FieldShell
              label="Texto alternativo"
              htmlFor="alt_text"
              hint="Descrição para acessibilidade (opcional)."
            >
              <Input id="alt_text" name="alt_text" maxLength={200} className="h-10" />
            </FieldShell>
            <FeedbackBanner error={createState.error} />
            <SubmitButton>Criar slide</SubmitButton>
          </form>
        </Card>
      )}

      {slides.length === 0 ? (
        <Card className="border-border bg-card border-dashed p-12 text-center shadow-none">
          <p className="text-foreground/60 text-sm">
            Nenhum slide cadastrado ainda. Adicione o primeiro para começar a montar o carrossel.
          </p>
        </Card>
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
          <SortableContext items={slides.map((s) => s.id)} strategy={verticalListSortingStrategy}>
            <ul className="space-y-3">
              {slides.map((slide) => (
                <SortableSlide
                  key={slide.id}
                  slide={slide}
                  onDeleted={(id) => setSlides((prev) => prev.filter((s) => s.id !== id))}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function SortableSlide({ slide, onDeleted }: { slide: HeroSlide; onDeleted: (id: string) => void }) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: slide.id,
  });
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [active, setActive] = useState(slide.is_active);
  const [alt, setAlt] = useState(slide.alt_text ?? '');

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  function persistField(patch: { is_active?: boolean; alt_text?: string | null }) {
    startTransition(async () => {
      const result = await updateSlide({ id: slide.id, ...patch });
      if (result.error) setError(result.error);
      else setError(null);
    });
  }

  function onDelete() {
    if (!confirm('Remover este slide? A imagem também será apagada do storage.')) return;
    startTransition(async () => {
      const result = await deleteSlide(slide.id);
      if (result.error) setError(result.error);
      else onDeleted(slide.id);
    });
  }

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'border-border bg-card flex items-stretch gap-4 border p-3 transition-shadow',
        isDragging && 'shadow-float opacity-90',
      )}
    >
      <button
        type="button"
        {...attributes}
        {...listeners}
        className="text-foreground/40 hover:text-foreground/80 flex cursor-grab items-center px-1 active:cursor-grabbing"
        aria-label="Arrastar para reordenar"
      >
        <GripVertical className="h-5 w-5" />
      </button>

      <div className="bg-muted relative h-24 w-40 shrink-0 overflow-hidden">
        <Image
          src={publicStorageUrl('site', slide.image_path)}
          alt={alt || 'Slide do carrossel'}
          fill
          sizes="160px"
          className="object-cover"
          unoptimized
        />
      </div>

      <div className="flex flex-1 flex-col gap-2 py-1">
        <div className="grid gap-2 sm:grid-cols-[1fr_auto] sm:items-center">
          <div className="space-y-1">
            <Label
              htmlFor={`alt-${slide.id}`}
              className="text-[11px] font-medium tracking-wide uppercase"
            >
              Texto alternativo
            </Label>
            <Input
              id={`alt-${slide.id}`}
              value={alt}
              onChange={(e) => setAlt(e.target.value)}
              onBlur={() =>
                alt !== (slide.alt_text ?? '') && persistField({ alt_text: alt || null })
              }
              maxLength={200}
              className="h-9"
            />
          </div>

          <div className="flex items-center gap-3 sm:flex-col sm:items-end">
            <label className="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => {
                  setActive(e.target.checked);
                  persistField({ is_active: e.target.checked });
                }}
                className="border-border accent-foreground h-4 w-4"
              />
              <span>Ativo</span>
            </label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onDelete}
              disabled={isPending}
              className="text-destructive hover:text-destructive gap-1.5 px-2 text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remover
            </Button>
          </div>
        </div>
        {error && <p className="text-destructive text-xs">{error}</p>}
        {isPending && <p className="text-foreground/45 text-xs italic">salvando…</p>}
      </div>
    </li>
  );
}

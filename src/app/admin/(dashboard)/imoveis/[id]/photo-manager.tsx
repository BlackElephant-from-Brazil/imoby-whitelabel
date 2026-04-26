'use client';

import { useCallback, useState, useTransition } from 'react';
import Image from 'next/image';
import { useDropzone } from 'react-dropzone';
import {
  DndContext,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import { SortableContext, arrayMove, rectSortingStrategy, useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { GripVertical, ImagePlus, Loader2, Star, X } from 'lucide-react';
import { uploadImageAction } from '@/lib/storage/upload-action';
import { publicStorageUrl } from '@/lib/storage/public-url';
import { cn } from '@/lib/utils';

export type PhotoItem = {
  storage_path: string;
  alt_text: string | null;
  is_cover: boolean;
};

type Props = {
  photos: PhotoItem[];
  onChange: (next: PhotoItem[]) => void;
  /** Folder inside `properties` bucket. Defaults to 'misc' when no id yet. */
  folder?: string;
};

const ACCEPT = {
  'image/jpeg': [],
  'image/png': [],
  'image/webp': [],
  'image/avif': [],
};

export function PhotoManager({ photos, onChange, folder = 'misc' }: Props) {
  const [error, setError] = useState<string | null>(null);
  const [isUploading, startUpload] = useTransition();

  const onDrop = useCallback(
    (accepted: File[]) => {
      if (accepted.length === 0) return;
      setError(null);
      startUpload(async () => {
        const results = await Promise.all(
          accepted.map(async (file) => {
            const fd = new FormData();
            fd.set('bucket', 'properties');
            fd.set('folder', folder);
            fd.set('file', file);
            return uploadImageAction(fd);
          }),
        );
        const successes: PhotoItem[] = [];
        const failures: string[] = [];
        results.forEach((r) => {
          if (r.ok) {
            successes.push({ storage_path: r.path, alt_text: null, is_cover: false });
          } else {
            failures.push(r.error);
          }
        });
        if (failures.length > 0) setError(failures[0]);
        if (successes.length > 0) {
          // First-ever photo becomes cover automatically.
          const next = [...photos, ...successes];
          if (!next.some((p) => p.is_cover) && next.length > 0) {
            next[0] = { ...next[0], is_cover: true };
          }
          onChange(next);
        }
      });
    },
    [photos, folder, onChange],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    multiple: true,
  });

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = photos.findIndex((p) => p.storage_path === active.id);
    const newIndex = photos.findIndex((p) => p.storage_path === over.id);
    onChange(arrayMove(photos, oldIndex, newIndex));
  }

  function setCover(path: string) {
    onChange(photos.map((p) => ({ ...p, is_cover: p.storage_path === path })));
  }

  function remove(path: string) {
    const next = photos.filter((p) => p.storage_path !== path);
    if (!next.some((p) => p.is_cover) && next.length > 0) {
      next[0] = { ...next[0], is_cover: true };
    }
    onChange(next);
  }

  function setAlt(path: string, alt: string) {
    onChange(photos.map((p) => (p.storage_path === path ? { ...p, alt_text: alt || null } : p)));
  }

  return (
    <div className="space-y-4">
      <div
        {...getRootProps()}
        className={cn(
          'border-border hover:border-foreground/40 bg-card flex h-32 w-full cursor-pointer items-center justify-center border border-dashed text-sm transition-colors',
          isDragActive && 'border-foreground bg-muted',
          isUploading && 'opacity-70',
        )}
      >
        <input {...getInputProps()} />
        <div className="text-foreground/60 flex flex-col items-center gap-2">
          {isUploading ? (
            <Loader2 className="h-5 w-5 animate-spin" />
          ) : (
            <ImagePlus className="h-5 w-5" />
          )}
          <span className="text-xs">
            {isUploading
              ? 'Enviando…'
              : 'Arraste fotos ou clique para adicionar (JPG, PNG, WEBP, AVIF)'}
          </span>
        </div>
      </div>
      {error && <p className="text-destructive text-xs">{error}</p>}

      {photos.length > 0 && (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
          <SortableContext items={photos.map((p) => p.storage_path)} strategy={rectSortingStrategy}>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {photos.map((photo) => (
                <SortablePhoto
                  key={photo.storage_path}
                  photo={photo}
                  onSetCover={setCover}
                  onRemove={remove}
                  onSetAlt={setAlt}
                />
              ))}
            </ul>
          </SortableContext>
        </DndContext>
      )}
    </div>
  );
}

function SortablePhoto({
  photo,
  onSetCover,
  onRemove,
  onSetAlt,
}: {
  photo: PhotoItem;
  onSetCover: (path: string) => void;
  onRemove: (path: string) => void;
  onSetAlt: (path: string, alt: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: photo.storage_path,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };

  return (
    <li
      ref={setNodeRef}
      style={style}
      className={cn(
        'border-border bg-card relative flex flex-col overflow-hidden border',
        isDragging && 'shadow-float opacity-90',
        photo.is_cover && 'ring-foreground ring-2',
      )}
    >
      <div className="bg-muted relative aspect-[4/3]">
        <Image
          src={publicStorageUrl('properties', photo.storage_path)}
          alt={photo.alt_text ?? ''}
          fill
          sizes="(max-width: 640px) 50vw, 200px"
          className="object-cover"
          unoptimized
        />
        <button
          type="button"
          {...attributes}
          {...listeners}
          aria-label="Arrastar"
          className="bg-background/80 hover:bg-background absolute top-1.5 left-1.5 flex h-7 w-7 cursor-grab items-center justify-center text-xs active:cursor-grabbing"
        >
          <GripVertical className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          aria-label="Remover"
          onClick={() => onRemove(photo.storage_path)}
          className="bg-background/80 hover:bg-destructive hover:text-destructive-foreground absolute top-1.5 right-1.5 flex h-7 w-7 items-center justify-center"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        {photo.is_cover && (
          <span className="bg-foreground text-background absolute bottom-1.5 left-1.5 flex items-center gap-1 px-2 py-0.5 text-[10px] tracking-wide uppercase">
            <Star className="h-3 w-3 fill-current" />
            Capa
          </span>
        )}
      </div>
      <div className="space-y-2 p-2">
        <input
          value={photo.alt_text ?? ''}
          onChange={(e) => onSetAlt(photo.storage_path, e.target.value)}
          placeholder="Texto alternativo"
          className="border-border focus-visible:outline-ring/30 w-full border bg-transparent px-2 py-1 text-xs focus-visible:outline-2"
          maxLength={200}
        />
        <button
          type="button"
          onClick={() => onSetCover(photo.storage_path)}
          disabled={photo.is_cover}
          className={cn(
            'text-foreground/55 hover:text-foreground w-full text-left text-[11px] tracking-wide uppercase',
            photo.is_cover && 'text-foreground cursor-default',
          )}
        >
          {photo.is_cover ? 'Esta é a capa' : 'Definir como capa'}
        </button>
      </div>
    </li>
  );
}

'use client';

import { useCallback, useState, useTransition } from 'react';
import { useDropzone } from 'react-dropzone';
import Image from 'next/image';
import { ImagePlus, Loader2, X } from 'lucide-react';
import { uploadImageAction } from '@/lib/storage/upload-action';
import { cn } from '@/lib/utils';

type Props = {
  /** Hidden input name persisted on form submit (storage path). */
  name: string;
  /** Initial value (storage path). */
  defaultValue?: string | null;
  /** Bucket: 'site' or 'properties'. */
  bucket: 'site' | 'properties';
  /** Folder inside bucket (e.g. 'logo', 'hero', 'about', 'favicon'). */
  folder: string;
  /** Public URL builder (Supabase storage). */
  publicUrlFor: (path: string) => string;
  /** Aspect for the preview frame. */
  aspect?: 'square' | 'wide' | 'tall';
  className?: string;
};

const ACCEPT = {
  'image/jpeg': [],
  'image/png': [],
  'image/webp': [],
  'image/avif': [],
  'image/x-icon': [],
  'image/vnd.microsoft.icon': [],
};

export function ImageUploader({
  name,
  defaultValue,
  bucket,
  folder,
  publicUrlFor,
  aspect = 'square',
  className,
}: Props) {
  const [path, setPath] = useState<string | null>(defaultValue ?? null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const onDrop = useCallback(
    (accepted: File[]) => {
      const file = accepted[0];
      if (!file) return;
      setError(null);
      const fd = new FormData();
      fd.set('bucket', bucket);
      fd.set('folder', folder);
      fd.set('file', file);
      startTransition(async () => {
        const result = await uploadImageAction(fd);
        if (result.ok) {
          setPath(result.path);
        } else {
          setError(result.error);
        }
      });
    },
    [bucket, folder],
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: ACCEPT,
    multiple: false,
    disabled: isPending,
  });

  const aspectClass =
    aspect === 'wide' ? 'aspect-[16/9]' : aspect === 'tall' ? 'aspect-[3/4]' : 'aspect-square';

  return (
    <div className={cn('space-y-2', className)}>
      <input type="hidden" name={name} value={path ?? ''} />
      <div
        {...getRootProps()}
        className={cn(
          'border-border hover:border-foreground/40 bg-card relative flex w-full cursor-pointer items-center justify-center overflow-hidden border border-dashed text-sm transition-colors',
          aspectClass,
          isDragActive && 'border-foreground bg-muted',
          isPending && 'pointer-events-none opacity-70',
        )}
      >
        <input {...getInputProps()} />
        {path ? (
          <Image
            src={publicUrlFor(path)}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 320px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="text-foreground/55 flex flex-col items-center gap-2 px-6 text-center">
            <ImagePlus className="h-6 w-6" />
            <span className="text-xs leading-relaxed">
              Arraste uma imagem ou clique para selecionar
            </span>
          </div>
        )}
        {isPending && (
          <div className="bg-background/70 absolute inset-0 flex items-center justify-center">
            <Loader2 className="h-5 w-5 animate-spin" />
          </div>
        )}
      </div>
      {path && !isPending && (
        <button
          type="button"
          onClick={() => setPath(null)}
          className="text-foreground/60 hover:text-foreground inline-flex items-center gap-1.5 text-xs"
        >
          <X className="h-3.5 w-3.5" />
          Remover imagem
        </button>
      )}
      {error && <p className="text-destructive text-xs">{error}</p>}
    </div>
  );
}

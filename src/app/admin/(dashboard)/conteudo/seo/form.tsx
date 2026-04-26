'use client';

import { useActionState } from 'react';
import { Input } from '@/components/ui/input';
import { FieldShell } from '@/components/forms/field-shell';
import { SubmitButton } from '@/components/forms/submit-button';
import { FeedbackBanner } from '@/components/forms/feedback-banner';
import { ImageUploader } from '@/components/forms/image-uploader';
import { updateSeo, type ActionState } from '@/lib/site-settings/actions';
import { publicStorageUrl } from '@/lib/storage/public-url';

const initial: ActionState = {};

type Defaults = {
  meta_title: string;
  meta_description: string;
  favicon_path: string | null;
};

export function SeoForm({ defaults }: { defaults: Defaults }) {
  const [state, action] = useActionState(updateSeo, initial);
  return (
    <form action={action} className="space-y-6">
      <p className="text-foreground/60 text-sm">
        Esses valores aparecem no resultado dos buscadores e nas abas do navegador.
      </p>
      <FieldShell label="Meta title" htmlFor="meta_title" hint="Idealmente até 60 caracteres.">
        <Input
          id="meta_title"
          name="meta_title"
          defaultValue={defaults.meta_title}
          maxLength={120}
          className="h-10"
        />
      </FieldShell>
      <FieldShell
        label="Meta description"
        htmlFor="meta_description"
        hint="Descrição curta para snippets do Google. Idealmente 150–160 caracteres."
      >
        <textarea
          id="meta_description"
          name="meta_description"
          defaultValue={defaults.meta_description}
          maxLength={320}
          rows={3}
          className="border-border bg-card focus-visible:outline-ring/30 w-full resize-y border p-3 text-sm leading-relaxed focus-visible:outline-2"
        />
      </FieldShell>
      <FieldShell label="Favicon" htmlFor="favicon_path" hint="Imagem quadrada (ICO, PNG ou WEBP).">
        <div className="max-w-[200px]">
          <ImageUploader
            name="favicon_path"
            defaultValue={defaults.favicon_path}
            bucket="site"
            folder="favicon"
            publicUrlFor={(p) => publicStorageUrl('site', p)}
            aspect="square"
          />
        </div>
      </FieldShell>
      <FeedbackBanner error={state.error} success={state.success} />
      <SubmitButton>Salvar alterações</SubmitButton>
    </form>
  );
}

'use client';

import { useActionState } from 'react';
import { Input } from '@/components/ui/input';
import { FieldShell } from '@/components/forms/field-shell';
import { SubmitButton } from '@/components/forms/submit-button';
import { FeedbackBanner } from '@/components/forms/feedback-banner';
import { ImageUploader } from '@/components/forms/image-uploader';
import { MarkdownArea } from '@/components/forms/markdown-area';
import { updateAbout, type ActionState } from '@/lib/site-settings/actions';
import { publicStorageUrl } from '@/lib/storage/public-url';

const initial: ActionState = {};

type Props = {
  defaults: {
    about_title: string;
    about_body: string;
    about_image_path: string | null;
  };
};

export function SobreForm({ defaults }: Props) {
  const [state, action] = useActionState(updateAbout, initial);
  return (
    <form action={action} className="space-y-6">
      <div className="grid gap-6 md:grid-cols-[2fr_1fr]">
        <div className="space-y-6">
          <FieldShell label="Título" htmlFor="about_title">
            <Input
              id="about_title"
              name="about_title"
              defaultValue={defaults.about_title}
              maxLength={200}
              className="h-10"
            />
          </FieldShell>
          <FieldShell
            label="Texto"
            htmlFor="about_body"
            hint="Suporta markdown (negrito, itálico, listas, links)."
          >
            <MarkdownArea
              name="about_body"
              defaultValue={defaults.about_body}
              rows={12}
              placeholder="Conte sobre a imobiliária, seus diferenciais, valores…"
            />
          </FieldShell>
        </div>
        <FieldShell label="Imagem" htmlFor="about_image_path" hint="Recomendado 4:5 vertical.">
          <ImageUploader
            name="about_image_path"
            defaultValue={defaults.about_image_path}
            bucket="site"
            folder="about"
            publicUrlFor={(p) => publicStorageUrl('site', p)}
            aspect="tall"
          />
        </FieldShell>
      </div>
      <FeedbackBanner error={state.error} success={state.success} />
      <SubmitButton>Salvar alterações</SubmitButton>
    </form>
  );
}

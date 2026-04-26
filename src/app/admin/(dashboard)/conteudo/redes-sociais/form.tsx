'use client';

import { useActionState } from 'react';
import { Input } from '@/components/ui/input';
import { FieldShell } from '@/components/forms/field-shell';
import { SubmitButton } from '@/components/forms/submit-button';
import { FeedbackBanner } from '@/components/forms/feedback-banner';
import { updateSocial, type ActionState } from '@/lib/site-settings/actions';

const initial: ActionState = {};

const FIELDS = [
  { name: 'social_instagram', label: 'Instagram', placeholder: 'https://instagram.com/...' },
  { name: 'social_facebook', label: 'Facebook', placeholder: 'https://facebook.com/...' },
  { name: 'social_youtube', label: 'YouTube', placeholder: 'https://youtube.com/@...' },
  { name: 'social_linkedin', label: 'LinkedIn', placeholder: 'https://linkedin.com/company/...' },
  { name: 'social_tiktok', label: 'TikTok', placeholder: 'https://tiktok.com/@...' },
  { name: 'social_x', label: 'X (Twitter)', placeholder: 'https://x.com/...' },
] as const;

type Defaults = Record<(typeof FIELDS)[number]['name'], string | null>;

export function RedesForm({ defaults }: { defaults: Defaults }) {
  const [state, action] = useActionState(updateSocial, initial);
  return (
    <form action={action} className="space-y-6">
      <p className="text-foreground/60 text-sm">
        Cole a URL completa de cada rede. Apenas as preenchidas aparecem no rodapé do site.
      </p>
      <div className="grid gap-5 sm:grid-cols-2">
        {FIELDS.map((field) => (
          <FieldShell key={field.name} label={field.label} htmlFor={field.name}>
            <Input
              id={field.name}
              name={field.name}
              type="url"
              defaultValue={defaults[field.name] ?? ''}
              placeholder={field.placeholder}
              maxLength={2048}
              className="h-10"
            />
          </FieldShell>
        ))}
      </div>
      <FeedbackBanner error={state.error} success={state.success} />
      <SubmitButton>Salvar alterações</SubmitButton>
    </form>
  );
}

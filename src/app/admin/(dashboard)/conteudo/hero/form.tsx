'use client';

import { useActionState } from 'react';
import { Input } from '@/components/ui/input';
import { FieldShell } from '@/components/forms/field-shell';
import { SubmitButton } from '@/components/forms/submit-button';
import { FeedbackBanner } from '@/components/forms/feedback-banner';
import { updateHero, type ActionState } from '@/lib/site-settings/actions';

const initial: ActionState = {};

type Props = {
  defaults: { hero_title: string; hero_subtitle: string };
};

export function HeroForm({ defaults }: Props) {
  const [state, action] = useActionState(updateHero, initial);
  return (
    <form action={action} className="space-y-6">
      <FieldShell
        label="Título do hero"
        htmlFor="hero_title"
        hint="Aparece em destaque no topo da home. Use \n para quebra de linha."
      >
        <Input
          id="hero_title"
          name="hero_title"
          defaultValue={defaults.hero_title}
          maxLength={200}
          className="h-10"
        />
      </FieldShell>
      <FieldShell
        label="Subtítulo"
        htmlFor="hero_subtitle"
        hint="Frase curta de apoio sob o título."
      >
        <textarea
          id="hero_subtitle"
          name="hero_subtitle"
          defaultValue={defaults.hero_subtitle}
          maxLength={500}
          rows={3}
          className="border-border bg-card focus-visible:outline-ring/30 w-full resize-y border p-3 text-sm leading-relaxed focus-visible:outline-2"
        />
      </FieldShell>
      <FeedbackBanner error={state.error} success={state.success} />
      <SubmitButton>Salvar alterações</SubmitButton>
    </form>
  );
}

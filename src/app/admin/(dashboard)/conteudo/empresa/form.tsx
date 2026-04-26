'use client';

import { useActionState } from 'react';
import { Input } from '@/components/ui/input';
import { Separator } from '@/components/ui/separator';
import { FieldShell } from '@/components/forms/field-shell';
import { SubmitButton } from '@/components/forms/submit-button';
import { FeedbackBanner } from '@/components/forms/feedback-banner';
import { ImageUploader } from '@/components/forms/image-uploader';
import { PhoneInput } from '@/components/forms/phone-input';
import { updateCompany, type ActionState } from '@/lib/site-settings/actions';
import { publicStorageUrl } from '@/lib/storage/public-url';

const initial: ActionState = {};

type Defaults = {
  company_name: string;
  company_phone: string | null;
  company_whatsapp: string | null;
  company_email: string | null;
  company_address: string | null;
  company_cnpj: string | null;
  company_creci: string | null;
  company_logo_path: string | null;
};

export function EmpresaForm({ defaults }: { defaults: Defaults }) {
  const [state, action] = useActionState(updateCompany, initial);
  return (
    <form action={action} className="space-y-7">
      <section className="space-y-5">
        <h2 className="text-foreground/55 text-xs font-medium tracking-[0.16em] uppercase">
          Identidade
        </h2>
        <div className="grid gap-5 md:grid-cols-[2fr_1fr]">
          <div className="space-y-5">
            <FieldShell label="Nome da empresa" htmlFor="company_name" required>
              <Input
                id="company_name"
                name="company_name"
                defaultValue={defaults.company_name}
                maxLength={200}
                required
                className="h-10"
              />
            </FieldShell>
            <div className="grid gap-5 sm:grid-cols-2">
              <FieldShell label="CNPJ" htmlFor="company_cnpj">
                <Input
                  id="company_cnpj"
                  name="company_cnpj"
                  defaultValue={defaults.company_cnpj ?? ''}
                  className="h-10"
                />
              </FieldShell>
              <FieldShell label="CRECI" htmlFor="company_creci">
                <Input
                  id="company_creci"
                  name="company_creci"
                  defaultValue={defaults.company_creci ?? ''}
                  className="h-10"
                />
              </FieldShell>
            </div>
          </div>
          <FieldShell label="Logo" htmlFor="company_logo_path" hint="Quadrado, fundo transparente.">
            <ImageUploader
              name="company_logo_path"
              defaultValue={defaults.company_logo_path}
              bucket="site"
              folder="logo"
              publicUrlFor={(p) => publicStorageUrl('site', p)}
              aspect="square"
            />
          </FieldShell>
        </div>
      </section>

      <Separator />

      <section className="space-y-5">
        <h2 className="text-foreground/55 text-xs font-medium tracking-[0.16em] uppercase">
          Contato
        </h2>
        <div className="grid gap-5 sm:grid-cols-2">
          <FieldShell label="Telefone" htmlFor="company_phone">
            <PhoneInput
              id="company_phone"
              name="company_phone"
              defaultValue={defaults.company_phone}
              className="h-10"
            />
          </FieldShell>
          <FieldShell label="WhatsApp" htmlFor="company_whatsapp">
            <PhoneInput
              id="company_whatsapp"
              name="company_whatsapp"
              defaultValue={defaults.company_whatsapp}
              className="h-10"
            />
          </FieldShell>
          <FieldShell label="E-mail" htmlFor="company_email" className="sm:col-span-2">
            <Input
              id="company_email"
              name="company_email"
              type="email"
              defaultValue={defaults.company_email ?? ''}
              maxLength={254}
              className="h-10"
            />
          </FieldShell>
          <FieldShell label="Endereço" htmlFor="company_address" className="sm:col-span-2">
            <Input
              id="company_address"
              name="company_address"
              defaultValue={defaults.company_address ?? ''}
              maxLength={2048}
              className="h-10"
            />
          </FieldShell>
        </div>
      </section>

      <FeedbackBanner error={state.error} success={state.success} />
      <SubmitButton>Salvar alterações</SubmitButton>
    </form>
  );
}

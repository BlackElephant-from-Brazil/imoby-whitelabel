'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { updateCredentialsAction, type CredentialsState } from './actions';

const initial: CredentialsState = {};

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className="h-10">
      {pending ? 'Salvando…' : 'Salvar alterações'}
    </Button>
  );
}

export function ContaForm({ currentUsername }: { currentUsername: string }) {
  const [state, action] = useActionState(updateCredentialsAction, initial);
  return (
    <form action={action} className="space-y-7">
      <section className="space-y-4">
        <h2 className="text-foreground/55 text-xs font-medium tracking-[0.16em] uppercase">
          Identificação
        </h2>
        <div className="space-y-1.5">
          <Label htmlFor="username" className="text-xs font-medium tracking-wide uppercase">
            Usuário
          </Label>
          <Input
            id="username"
            name="username"
            defaultValue={currentUsername}
            required
            minLength={3}
            className="h-10"
          />
        </div>
      </section>

      <Separator />

      <section className="space-y-4">
        <div>
          <h2 className="text-foreground/55 text-xs font-medium tracking-[0.16em] uppercase">
            Segurança
          </h2>
          <p className="text-foreground/55 mt-1 text-xs">
            Confirme sua senha atual. Deixe os campos de nova senha em branco para mantê-la.
          </p>
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="current_password" className="text-xs font-medium tracking-wide uppercase">
            Senha atual
          </Label>
          <Input
            id="current_password"
            name="current_password"
            type="password"
            required
            className="h-10"
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="new_password" className="text-xs font-medium tracking-wide uppercase">
              Nova senha
            </Label>
            <Input
              id="new_password"
              name="new_password"
              type="password"
              minLength={8}
              className="h-10"
            />
          </div>
          <div className="space-y-1.5">
            <Label
              htmlFor="confirm_password"
              className="text-xs font-medium tracking-wide uppercase"
            >
              Confirmar nova senha
            </Label>
            <Input
              id="confirm_password"
              name="confirm_password"
              type="password"
              minLength={8}
              className="h-10"
            />
          </div>
        </div>
      </section>

      {state.error && (
        <div className="border-destructive/40 bg-destructive/5 text-destructive flex items-start gap-2 border px-3 py-2.5 text-sm">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.error}</span>
        </div>
      )}
      {state.success && (
        <div className="text-foreground border-border bg-muted flex items-start gap-2 border px-3 py-2.5 text-sm">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>Atualizado com sucesso.</span>
        </div>
      )}

      <Submit />
    </form>
  );
}

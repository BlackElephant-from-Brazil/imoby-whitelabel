'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { updateCredentialsAction, type CredentialsState } from './actions';

const initial: CredentialsState = {};

function Submit() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? 'Salvando…' : 'Salvar'}
    </Button>
  );
}

export function ContaForm({ currentUsername }: { currentUsername: string }) {
  const [state, action] = useActionState(updateCredentialsAction, initial);
  return (
    <form action={action} className="space-y-4">
      <div>
        <Label htmlFor="username">Usuário</Label>
        <Input
          id="username"
          name="username"
          defaultValue={currentUsername}
          required
          minLength={3}
        />
      </div>
      <div>
        <Label htmlFor="current_password">Senha atual</Label>
        <Input id="current_password" name="current_password" type="password" required />
      </div>
      <div>
        <Label htmlFor="new_password">Nova senha (opcional)</Label>
        <Input id="new_password" name="new_password" type="password" minLength={8} />
      </div>
      <div>
        <Label htmlFor="confirm_password">Confirmar nova senha</Label>
        <Input id="confirm_password" name="confirm_password" type="password" minLength={8} />
      </div>
      {state.error && <p className="text-sm text-red-600">{state.error}</p>}
      {state.success && <p className="text-sm text-green-600">Atualizado com sucesso.</p>}
      <Submit />
    </form>
  );
}

'use client';

import { useActionState } from 'react';
import { useFormStatus } from 'react-dom';
import { Lock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { loginAction, type LoginState } from './actions';

const initialState: LoginState = {};

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="h-11 w-full text-sm" disabled={pending}>
      {pending ? 'Entrando…' : 'Entrar'}
    </Button>
  );
}

export default function AdminLoginPage() {
  const [state, formAction] = useActionState(loginAction, initialState);
  return (
    <div className="bg-background flex min-h-screen items-center justify-center p-4">
      <div className="bg-card text-card-foreground shadow-float border-border/60 w-full max-w-sm border p-10">
        <div className="mb-8 flex flex-col items-center gap-3">
          <div className="bg-foreground text-background flex h-11 w-11 items-center justify-center">
            <Lock className="h-4 w-4" />
          </div>
          <div className="text-center">
            <p className="text-eyebrow mb-2">Imoby</p>
            <h1 className="font-display text-2xl tracking-tight">Painel administrativo</h1>
          </div>
        </div>

        <form action={formAction} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="username" className="text-xs font-medium tracking-wide uppercase">
              Usuário
            </Label>
            <Input
              id="username"
              name="username"
              autoComplete="username"
              required
              className="h-11"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="password" className="text-xs font-medium tracking-wide uppercase">
              Senha
            </Label>
            <Input
              id="password"
              name="password"
              type="password"
              autoComplete="current-password"
              required
              className="h-11"
            />
          </div>
          {state.error && (
            <p className="text-destructive border-destructive/40 bg-destructive/5 border px-3 py-2 text-sm">
              {state.error}
            </p>
          )}
          <SubmitButton />
        </form>
      </div>
    </div>
  );
}

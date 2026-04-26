import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { Card } from '@/components/ui/card';
import { ContaForm } from './form';

export default async function ContaPage() {
  const sb = getSupabaseServiceRole();
  const { data } = await sb.from('admin_credentials').select('username').eq('id', 1).single();
  return (
    <div className="max-w-2xl space-y-8">
      <div>
        <p className="text-foreground/55 mb-1 text-xs font-medium tracking-[0.18em] uppercase">
          Acesso
        </p>
        <h1 className="font-display text-3xl tracking-tight">Conta</h1>
        <p className="text-foreground/60 mt-2 text-sm">
          Atualize seu nome de usuário ou troque a senha de acesso ao painel.
        </p>
      </div>
      <Card className="border-border bg-card p-8 shadow-none">
        <ContaForm currentUsername={data?.username || ''} />
      </Card>
    </div>
  );
}

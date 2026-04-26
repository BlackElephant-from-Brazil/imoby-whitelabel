import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { ContaForm } from './form';

export default async function ContaPage() {
  const sb = getSupabaseServiceRole();
  const { data } = await sb.from('admin_credentials').select('username').eq('id', 1).single();
  return (
    <div className="max-w-md">
      <h1 className="mb-4 text-2xl font-semibold">Conta</h1>
      <ContaForm currentUsername={data?.username || ''} />
    </div>
  );
}

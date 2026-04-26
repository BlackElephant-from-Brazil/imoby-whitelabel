'use server';

import { z } from 'zod';
import { revalidatePath } from 'next/cache';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { hashPassword, verifyPassword } from '@/lib/auth/hash';

const schema = z
  .object({
    username: z.string().min(3).max(64),
    current_password: z.string().min(1),
    new_password: z.string().min(8).max(256).optional().or(z.literal('')),
    confirm_password: z.string().optional().or(z.literal('')),
  })
  .refine((d) => !d.new_password || d.new_password === d.confirm_password, {
    message: 'Confirmação não confere',
    path: ['confirm_password'],
  });

export type CredentialsState = { error?: string; success?: boolean };

export async function updateCredentialsAction(
  _prev: CredentialsState,
  formData: FormData,
): Promise<CredentialsState> {
  await requireAdmin();
  const parsed = schema.safeParse({
    username: formData.get('username'),
    current_password: formData.get('current_password'),
    new_password: formData.get('new_password') || '',
    confirm_password: formData.get('confirm_password') || '',
  });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message || 'Dados inválidos' };
  }

  const sb = getSupabaseServiceRole();
  const { data: cred, error } = await sb
    .from('admin_credentials')
    .select('password_hash')
    .eq('id', 1)
    .single();
  if (error || !cred) return { error: 'Não foi possível ler credenciais atuais' };

  const ok = await verifyPassword(parsed.data.current_password, cred.password_hash);
  if (!ok) return { error: 'Senha atual incorreta' };

  const update: { username: string; password_hash?: string } = {
    username: parsed.data.username,
  };
  if (parsed.data.new_password) {
    update.password_hash = await hashPassword(parsed.data.new_password);
  }

  const { error: updErr } = await sb.from('admin_credentials').update(update).eq('id', 1);
  if (updErr) return { error: 'Falha ao atualizar' };

  revalidatePath('/admin/conta');
  return { success: true };
}

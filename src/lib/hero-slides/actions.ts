'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { getStorageDriver } from '@/lib/storage/get-driver';

import type { HeroSlide } from './get-hero-slides';

export type SlideActionState = { error?: string; success?: boolean; slide?: HeroSlide };

const createSchema = z.object({
  image_path: z.string().min(1, 'Faça upload de uma imagem'),
  alt_text: z.string().trim().max(200).optional().nullable(),
});

export async function createSlide(
  _prev: SlideActionState,
  formData: FormData,
): Promise<SlideActionState> {
  await requireAdmin();
  const parsed = createSchema.safeParse({
    image_path: formData.get('image_path'),
    alt_text: formData.get('alt_text') || null,
  });
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || 'Dados inválidos' };

  const sb = getSupabaseServiceRole();
  // Append to end: max(sort_order)+1.
  const { data: max } = await sb
    .from('hero_slides')
    .select('sort_order')
    .order('sort_order', { ascending: false })
    .limit(1);
  const nextOrder = max && max.length > 0 ? (max[0].sort_order ?? 0) + 1 : 0;

  const { data: created, error } = await sb
    .from('hero_slides')
    .insert({
      image_path: parsed.data.image_path,
      alt_text: parsed.data.alt_text,
      sort_order: nextOrder,
      is_active: true,
    })
    .select()
    .single();
  if (error) return { error: 'Falha ao criar slide: ' + error.message };

  revalidatePath('/');
  revalidatePath('/admin/carrossel');
  return { success: true, slide: created };
}

const updateSchema = z.object({
  id: z.string().uuid(),
  alt_text: z.string().trim().max(200).optional().nullable(),
  is_active: z.boolean().optional(),
});

export async function updateSlide(input: {
  id: string;
  alt_text?: string | null;
  is_active?: boolean;
}): Promise<SlideActionState> {
  await requireAdmin();
  const parsed = updateSchema.safeParse(input);
  if (!parsed.success) return { error: parsed.error.issues[0]?.message || 'Dados inválidos' };

  const { id, ...patch } = parsed.data;
  const sb = getSupabaseServiceRole();
  const { error } = await sb.from('hero_slides').update(patch).eq('id', id);
  if (error) return { error: 'Falha ao atualizar: ' + error.message };
  revalidatePath('/');
  revalidatePath('/admin/carrossel');
  return { success: true };
}

export async function deleteSlide(id: string): Promise<SlideActionState> {
  await requireAdmin();
  const sb = getSupabaseServiceRole();
  // Fetch image_path so we can also delete the storage object.
  const { data: slide } = await sb.from('hero_slides').select('image_path').eq('id', id).single();

  const { error } = await sb.from('hero_slides').delete().eq('id', id);
  if (error) return { error: 'Falha ao remover: ' + error.message };

  if (slide?.image_path) {
    try {
      await getStorageDriver().delete('site', slide.image_path);
    } catch {
      // Best-effort: keep DB consistent even if storage cleanup fails.
    }
  }

  revalidatePath('/');
  revalidatePath('/admin/carrossel');
  return { success: true };
}

const reorderSchema = z.array(
  z.object({ id: z.string().uuid(), sort_order: z.number().int().min(0) }),
);

export async function reorderSlides(
  ordered: { id: string; sort_order: number }[],
): Promise<SlideActionState> {
  await requireAdmin();
  const parsed = reorderSchema.safeParse(ordered);
  if (!parsed.success) return { error: 'Ordem inválida' };

  const sb = getSupabaseServiceRole();
  // Apply updates sequentially. Volume is small (handful of slides).
  for (const row of parsed.data) {
    const { error } = await sb
      .from('hero_slides')
      .update({ sort_order: row.sort_order })
      .eq('id', row.id);
    if (error) return { error: 'Falha ao reordenar: ' + error.message };
  }
  revalidatePath('/');
  revalidatePath('/admin/carrossel');
  return { success: true };
}

'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { ensureLocation } from '@/lib/locations/upsert';
import { getStorageDriver } from '@/lib/storage/get-driver';
import { propertySchema } from './schemas';
import { TYPE_LABELS } from './constants';
import { buildPropertySlug } from './slug';
import type { PropertyInput } from './schemas';
import type { Database, PropertyStatus } from '@/lib/supabase/types';

export type SavePropertyResult = { ok: true; id: string } | { ok: false; error: string };

type ImageRowInsert = Database['public']['Tables']['property_images']['Insert'];

export async function savePropertyAction(input: PropertyInput): Promise<SavePropertyResult> {
  await requireAdmin();
  const parsed = propertySchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message || 'Dados inválidos' };
  }
  const data = parsed.data;
  const sb = getSupabaseServiceRole();

  // 1. Upsert location (city + neighborhood) and resolve neighborhood_id.
  let neighborhood_id: string | null = null;
  if (data.city_name) {
    try {
      const loc = await ensureLocation(sb, {
        city: data.city_name,
        state: data.state_code,
        country: data.country_code,
        neighborhood: data.neighborhood_name,
      });
      neighborhood_id = loc.neighborhood_id;
    } catch (err) {
      return { ok: false, error: err instanceof Error ? err.message : 'Falha ao salvar localização' };
    }
  }

  // 2. Compute is_main_featured uniqueness: clear prior main if marking this one.
  if (data.is_main_featured) {
    const filter = data.id
      ? sb
          .from('properties')
          .update({ is_main_featured: false })
          .eq('is_main_featured', true)
          .neq('id', data.id)
      : sb.from('properties').update({ is_main_featured: false }).eq('is_main_featured', true);
    const { error: clearErr } = await filter;
    if (clearErr)
      return { ok: false, error: 'Falha ao atualizar destaque principal: ' + clearErr.message };
  }

  // 3. Insert or update properties row.
  const corePatch = {
    title: data.title,
    description: data.description ?? '',
    category: data.category,
    type: data.type,
    status: data.status,
    for_rent: data.for_rent,
    for_sale: data.for_sale,
    rent_price: data.rent_price,
    sale_price: data.sale_price,
    condo_fee: data.condo_fee,
    iptu: data.iptu,
    area_total: data.area_total,
    area_useful: data.area_useful,
    bedrooms: data.bedrooms,
    suites: data.suites,
    bathrooms: data.bathrooms,
    parking_spaces: data.parking_spaces,
    street: data.street,
    number: data.number,
    complement: data.complement,
    neighborhood_id,
    postal_code: data.postal_code,
    latitude: data.latitude,
    longitude: data.longitude,
    google_place_id: data.google_place_id,
    formatted_address: data.formatted_address,
    is_featured: data.is_featured,
    is_main_featured: data.is_main_featured,
    published_at: data.publish ? new Date().toISOString() : null,
  } as const;

  let propertyId = data.id ?? null;

  if (propertyId) {
    const { error: updErr } = await sb.from('properties').update(corePatch).eq('id', propertyId);
    if (updErr) return { ok: false, error: 'Falha ao atualizar imóvel: ' + updErr.message };
  } else {
    // Insert with a temporary slug; finalize after we know the code/cities/etc.
    const tempSlug = `imovel-${Date.now()}`;
    const { data: inserted, error: insErr } = await sb
      .from('properties')
      .insert({ ...corePatch, slug: tempSlug })
      .select('id, code')
      .single();
    if (insErr || !inserted) return { ok: false, error: insErr?.message || 'Falha ao criar' };
    propertyId = inserted.id;

    // Build canonical slug now that we have the auto-generated code.
    const slug = buildPropertySlug({
      typeLabel: TYPE_LABELS[data.type],
      neighborhood: data.neighborhood_name,
      city: data.city_name,
      code: inserted.code,
    });
    const { error: slugErr } = await sb.from('properties').update({ slug }).eq('id', propertyId);
    if (slugErr) return { ok: false, error: 'Falha ao gerar slug: ' + slugErr.message };
  }

  // 4. Sync amenities (delete all + insert).
  await sb.from('property_amenities').delete().eq('property_id', propertyId);
  if (data.amenities.length > 0) {
    const { error: amenErr } = await sb
      .from('property_amenities')
      .insert(data.amenities.map((a) => ({ property_id: propertyId!, amenity: a })));
    if (amenErr) return { ok: false, error: 'Falha ao salvar comodidades: ' + amenErr.message };
  }

  // 5. Sync images: delete those not in the incoming list, upsert new ones with sort_order.
  const { data: existingImages } = await sb
    .from('property_images')
    .select('id, storage_path')
    .eq('property_id', propertyId);
  const incomingPaths = new Set(data.images.map((img) => img.storage_path));
  const toRemove = (existingImages ?? []).filter((img) => !incomingPaths.has(img.storage_path));
  if (toRemove.length > 0) {
    const ids = toRemove.map((r) => r.id);
    await sb.from('property_images').delete().in('id', ids);
    // Best-effort: clean up storage for removed images.
    const driver = getStorageDriver();
    await Promise.allSettled(toRemove.map((r) => driver.delete('properties', r.storage_path)));
  }
  // Determine which incoming images are new vs existing (by storage_path).
  const existingByPath = new Map((existingImages ?? []).map((img) => [img.storage_path, img.id]));
  // Clear is_cover on all so we can set the new one cleanly.
  await sb.from('property_images').update({ is_cover: false }).eq('property_id', propertyId);
  for (let idx = 0; idx < data.images.length; idx++) {
    const img = data.images[idx];
    const patch = {
      property_id: propertyId,
      storage_path: img.storage_path,
      alt_text: img.alt_text ?? null,
      sort_order: idx,
      is_cover: idx === 0 && !data.images.some((i) => i.is_cover) ? true : !!img.is_cover,
    } satisfies ImageRowInsert;
    const existingId = existingByPath.get(img.storage_path);
    if (existingId) {
      await sb.from('property_images').update(patch).eq('id', existingId);
    } else {
      await sb.from('property_images').insert(patch);
    }
  }

  revalidatePath('/');
  revalidatePath('/admin/imoveis');
  revalidatePath(`/admin/imoveis/${propertyId}`);
  return { ok: true, id: propertyId };
}

export async function setPropertyStatusAction(id: string, status: PropertyStatus) {
  await requireAdmin();
  const sb = getSupabaseServiceRole();
  const { error } = await sb.from('properties').update({ status }).eq('id', id);
  if (error) throw error;
  revalidatePath('/admin/imoveis');
  revalidatePath('/');
}

export async function publishPropertyAction(id: string, publish: boolean) {
  await requireAdmin();
  const sb = getSupabaseServiceRole();
  const { error } = await sb
    .from('properties')
    .update({ published_at: publish ? new Date().toISOString() : null })
    .eq('id', id);
  if (error) throw error;
  revalidatePath('/admin/imoveis');
  revalidatePath('/');
}

export async function deletePropertyAction(id: string) {
  await requireAdmin();
  const sb = getSupabaseServiceRole();
  // Fetch images to clean storage afterwards.
  const { data: images } = await sb
    .from('property_images')
    .select('storage_path')
    .eq('property_id', id);
  const { error } = await sb.from('properties').delete().eq('id', id);
  if (error) throw error;
  if (images && images.length > 0) {
    const driver = getStorageDriver();
    await Promise.allSettled(images.map((img) => driver.delete('properties', img.storage_path)));
  }
  revalidatePath('/admin/imoveis');
  revalidatePath('/');
  redirect('/admin/imoveis');
}

export async function toggleFeaturedAction(id: string, isFeatured: boolean) {
  await requireAdmin();
  const sb = getSupabaseServiceRole();
  const { error } = await sb.from('properties').update({ is_featured: isFeatured }).eq('id', id);
  if (error) throw error;
  revalidatePath('/admin/imoveis');
  revalidatePath('/');
}

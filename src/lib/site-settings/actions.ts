'use server';

import { revalidatePath } from 'next/cache';
import { z } from 'zod';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import type { Database } from '@/lib/supabase/types';
import {
  aboutSchema,
  companySchema,
  heroSchema,
  seoSchema,
  socialSchema,
} from './schemas';

type SiteSettingsUpdate = Database['public']['Tables']['site_settings']['Update'];

export type ActionState = { error?: string; success?: boolean };

const initial: ActionState = {};

function pickFormFields(formData: FormData, keys: readonly string[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const key of keys) {
    const value = formData.get(key);
    out[key] = typeof value === 'string' ? value : '';
  }
  return out;
}

async function updateSiteSettings(patch: SiteSettingsUpdate): Promise<ActionState> {
  const sb = getSupabaseServiceRole();
  const { error } = await sb.from('site_settings').update(patch).eq('id', 1);
  if (error) return { error: 'Falha ao salvar: ' + error.message };
  revalidatePath('/');
  return { success: true };
}

function describeFirstIssue(error: z.ZodError): string {
  return error.issues[0]?.message || 'Dados inválidos';
}

export async function updateHero(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = heroSchema.safeParse(pickFormFields(formData, ['hero_title', 'hero_subtitle']));
  if (!parsed.success) return { error: describeFirstIssue(parsed.error) };
  return updateSiteSettings(parsed.data);
}

export async function updateAbout(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = aboutSchema.safeParse(
    pickFormFields(formData, ['about_title', 'about_body', 'about_image_path']),
  );
  if (!parsed.success) return { error: describeFirstIssue(parsed.error) };
  return updateSiteSettings(parsed.data);
}

export async function updateCompany(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = companySchema.safeParse(
    pickFormFields(formData, [
      'company_name',
      'company_phone',
      'company_whatsapp',
      'company_email',
      'company_address',
      'company_cnpj',
      'company_creci',
      'company_logo_path',
    ]),
  );
  if (!parsed.success) return { error: describeFirstIssue(parsed.error) };
  return updateSiteSettings(parsed.data);
}

export async function updateSocial(
  _prev: ActionState,
  formData: FormData,
): Promise<ActionState> {
  await requireAdmin();
  const parsed = socialSchema.safeParse(
    pickFormFields(formData, [
      'social_instagram',
      'social_facebook',
      'social_youtube',
      'social_linkedin',
      'social_tiktok',
      'social_x',
    ]),
  );
  if (!parsed.success) return { error: describeFirstIssue(parsed.error) };
  return updateSiteSettings(parsed.data);
}

export async function updateSeo(_prev: ActionState, formData: FormData): Promise<ActionState> {
  await requireAdmin();
  const parsed = seoSchema.safeParse(
    pickFormFields(formData, ['meta_title', 'meta_description', 'favicon_path']),
  );
  if (!parsed.success) return { error: describeFirstIssue(parsed.error) };
  return updateSiteSettings(parsed.data);
}

export const initialActionState = initial;

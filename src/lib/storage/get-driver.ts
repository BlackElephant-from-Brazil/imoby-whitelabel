import { getSupabaseServiceRole } from '@/lib/supabase/service-role';
import { SupabaseStorageDriver } from './supabase-driver';
import type { StorageDriver } from './index';

let cached: StorageDriver | null = null;

export function getStorageDriver(): StorageDriver {
  if (cached) return cached;
  cached = new SupabaseStorageDriver(getSupabaseServiceRole());
  return cached;
}

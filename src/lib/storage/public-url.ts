import { clientEnv } from '@/lib/env';

/**
 * Build a public storage URL for a given bucket+path.
 * Works on both server and browser since it only needs the public Supabase URL.
 */
export function publicStorageUrl(bucket: string, path: string): string {
  const env = clientEnv();
  const base = env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, '');
  return `${base}/storage/v1/object/public/${bucket}/${path}`;
}

export function siteFile(path: string | null | undefined): string | null {
  if (!path) return null;
  return publicStorageUrl('site', path);
}

export function propertyFile(path: string | null | undefined): string | null {
  if (!path) return null;
  return publicStorageUrl('properties', path);
}

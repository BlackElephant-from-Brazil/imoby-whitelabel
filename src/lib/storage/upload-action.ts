'use server';

import { randomUUID } from 'node:crypto';
import { requireAdmin } from '@/lib/auth/require-admin';
import { getStorageDriver } from './get-driver';

export type UploadActionResult =
  | { ok: true; path: string; url: string }
  | { ok: false; error: string };

const MAX_BYTES = 10 * 1024 * 1024; // 10 MB
const ALLOWED_TYPES = new Set([
  'image/jpeg',
  'image/png',
  'image/webp',
  'image/avif',
  'image/x-icon',
  'image/vnd.microsoft.icon',
]);

const ALLOWED_BUCKETS = new Set(['site', 'properties']);

function extensionFor(mime: string, fallback = 'bin'): string {
  switch (mime) {
    case 'image/jpeg':
      return 'jpg';
    case 'image/png':
      return 'png';
    case 'image/webp':
      return 'webp';
    case 'image/avif':
      return 'avif';
    case 'image/x-icon':
    case 'image/vnd.microsoft.icon':
      return 'ico';
    default:
      return fallback;
  }
}

export async function uploadImageAction(formData: FormData): Promise<UploadActionResult> {
  await requireAdmin();

  const bucket = String(formData.get('bucket') || '');
  const folder = String(formData.get('folder') || 'misc');
  const file = formData.get('file');

  if (!ALLOWED_BUCKETS.has(bucket)) {
    return { ok: false, error: 'Bucket inválido' };
  }
  if (!(file instanceof File)) {
    return { ok: false, error: 'Arquivo ausente' };
  }
  if (file.size === 0) {
    return { ok: false, error: 'Arquivo vazio' };
  }
  if (file.size > MAX_BYTES) {
    return { ok: false, error: `Arquivo excede ${MAX_BYTES / 1024 / 1024} MB` };
  }
  if (!ALLOWED_TYPES.has(file.type)) {
    return { ok: false, error: 'Formato não suportado' };
  }

  const safeFolder = folder.replace(/[^a-z0-9_-]/gi, '').slice(0, 32) || 'misc';
  const ext = extensionFor(file.type);
  const path = `${safeFolder}/${randomUUID()}.${ext}`;

  try {
    const driver = getStorageDriver();
    const result = await driver.upload(bucket, path, file);
    return { ok: true, path: result.path, url: result.url };
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Falha no upload';
    return { ok: false, error: message };
  }
}

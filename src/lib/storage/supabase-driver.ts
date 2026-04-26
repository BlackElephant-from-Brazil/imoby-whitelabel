import type { SupabaseClient } from '@supabase/supabase-js';
import type { StorageDriver, UploadResult } from './index';

export class SupabaseStorageDriver implements StorageDriver {
  constructor(private client: SupabaseClient) {}

  async upload(
    bucket: string,
    path: string,
    file: File | Blob | ArrayBuffer,
  ): Promise<UploadResult> {
    const { data, error } = await this.client.storage.from(bucket).upload(path, file as Blob, {
      upsert: true,
      cacheControl: '3600',
    });
    if (error) throw error;
    return { path: data.path, url: this.getPublicUrl(bucket, data.path) };
  }

  async delete(bucket: string, path: string): Promise<void> {
    const { error } = await this.client.storage.from(bucket).remove([path]);
    if (error) throw error;
  }

  getPublicUrl(bucket: string, path: string): string {
    const { data } = this.client.storage.from(bucket).getPublicUrl(path);
    return data.publicUrl;
  }

  async getSignedUrl(bucket: string, path: string, expiresInSeconds: number): Promise<string> {
    const { data, error } = await this.client.storage
      .from(bucket)
      .createSignedUrl(path, expiresInSeconds);
    if (error) throw error;
    return data.signedUrl;
  }
}

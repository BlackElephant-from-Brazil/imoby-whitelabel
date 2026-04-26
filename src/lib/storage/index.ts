export type UploadResult = { path: string; url: string };

export interface StorageDriver {
  upload(bucket: string, path: string, file: File | Blob | ArrayBuffer): Promise<UploadResult>;
  delete(bucket: string, path: string): Promise<void>;
  getPublicUrl(bucket: string, path: string): string;
  getSignedUrl(bucket: string, path: string, expiresInSeconds: number): Promise<string>;
}

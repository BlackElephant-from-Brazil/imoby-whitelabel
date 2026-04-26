import type { MetadataRoute } from 'next';
import { getAllPublishedSlugs } from '@/lib/properties/public-queries';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000').replace(/\/$/, '');
  const now = new Date();

  const staticEntries: MetadataRoute.Sitemap = [
    { url: `${siteUrl}/`, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${siteUrl}/imoveis`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
  ];

  const slugs = await getAllPublishedSlugs().catch(() => []);
  const propertyEntries: MetadataRoute.Sitemap = slugs.map((s) => ({
    url: `${siteUrl}/imoveis/${s.slug}`,
    lastModified: s.updated_at ? new Date(s.updated_at) : now,
    changeFrequency: 'weekly',
    priority: 0.7,
  }));

  return [...staticEntries, ...propertyEntries];
}

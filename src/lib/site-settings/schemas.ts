import { z } from 'zod';

const optionalString = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .transform((v) => (v && v.length > 0 ? v : null));

const optionalUrl = z
  .string()
  .trim()
  .max(2048)
  .optional()
  .refine((v) => !v || /^https?:\/\//i.test(v), {
    message: 'URL deve começar com http:// ou https://',
  })
  .transform((v) => (v && v.length > 0 ? v : null));

export const heroSchema = z.object({
  hero_title: z.string().trim().max(200).default(''),
  hero_subtitle: z.string().trim().max(500).default(''),
});

export const aboutSchema = z.object({
  about_title: z.string().trim().max(200).default(''),
  about_body: z.string().trim().max(8000).default(''),
  about_image_path: optionalString,
});

export const companySchema = z.object({
  company_name: z.string().trim().max(200).default(''),
  company_phone: optionalString,
  company_whatsapp: optionalString,
  company_email: z
    .string()
    .trim()
    .max(254)
    .optional()
    .refine((v) => !v || /.+@.+\..+/.test(v), { message: 'E-mail inválido' })
    .transform((v) => (v && v.length > 0 ? v : null)),
  company_address: optionalString,
  company_cnpj: optionalString,
  company_creci: optionalString,
  company_logo_path: optionalString,
});

export const socialSchema = z.object({
  social_instagram: optionalUrl,
  social_facebook: optionalUrl,
  social_youtube: optionalUrl,
  social_linkedin: optionalUrl,
  social_tiktok: optionalUrl,
  social_x: optionalUrl,
});

export const seoSchema = z.object({
  meta_title: z.string().trim().max(120).default(''),
  meta_description: z.string().trim().max(320).default(''),
  favicon_path: optionalString,
});

export type HeroInput = z.infer<typeof heroSchema>;
export type AboutInput = z.infer<typeof aboutSchema>;
export type CompanyInput = z.infer<typeof companySchema>;
export type SocialInput = z.infer<typeof socialSchema>;
export type SeoInput = z.infer<typeof seoSchema>;

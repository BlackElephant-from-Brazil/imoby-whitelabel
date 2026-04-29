import Link from 'next/link';
import Image from 'next/image';
import { Instagram, Facebook, Youtube, Linkedin, Music2 } from 'lucide-react';
import type { SiteSettings } from '@/lib/site-settings/get-site-settings';
import { siteFile } from '@/lib/storage/public-url';

const SOCIAL_ICONS = {
  Instagram,
  Facebook,
  YouTube: Youtube,
  LinkedIn: Linkedin,
  TikTok: Music2,
  X: null,
} as const;

export function SiteFooter({ settings }: { settings: SiteSettings }) {
  const name = settings.company_name || 'Imobiliária';
  const logoUrl = siteFile(settings.company_logo_path);

  const socials = (
    [
      [settings.social_instagram, 'Instagram'],
      [settings.social_facebook, 'Facebook'],
      [settings.social_youtube, 'YouTube'],
      [settings.social_linkedin, 'LinkedIn'],
      [settings.social_tiktok, 'TikTok'],
      [settings.social_x, 'X'],
    ] as const
  ).filter(([url]) => Boolean(url));

  return (
    <footer id="contato" className="border-border/60 bg-foreground text-background border-t">
      <div className="mx-auto max-w-7xl px-6 py-20 lg:px-10">
        <div className="grid gap-16 md:grid-cols-12">
          <div className="md:col-span-5">
            {logoUrl ? (
              <Image
                src={logoUrl}
                alt={name}
                height={56}
                width={180}
                className="h-14 w-auto object-contain"
                unoptimized
              />
            ) : (
              <div className="font-display text-3xl tracking-tight">{name}</div>
            )}
            <p className="text-background/65 mt-4 max-w-sm text-sm leading-relaxed">
              {settings.about_title || 'Encontre o imóvel ideal com quem entende do mercado.'}
            </p>
          </div>

          <div className="md:col-span-3">
            <h3 className="text-background/50 mb-5 text-[11px] font-medium tracking-[0.18em] uppercase">
              Contato
            </h3>
            <ul className="space-y-3 text-sm">
              {settings.company_phone && (
                <li>
                  <a
                    href={`tel:${settings.company_phone.replace(/\D/g, '')}`}
                    className="hover:text-accent transition-colors"
                  >
                    {settings.company_phone}
                  </a>
                </li>
              )}
              {settings.company_whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${settings.company_whatsapp.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-accent transition-colors"
                  >
                    WhatsApp
                  </a>
                </li>
              )}
              {settings.company_email && (
                <li>
                  <a
                    href={`mailto:${settings.company_email}`}
                    className="hover:text-accent transition-colors"
                  >
                    {settings.company_email}
                  </a>
                </li>
              )}
              {settings.company_address && (
                <li className="text-background/65 leading-relaxed">{settings.company_address}</li>
              )}
            </ul>
          </div>

          <div className="md:col-span-2">
            <h3 className="text-background/50 mb-5 text-[11px] font-medium tracking-[0.18em] uppercase">
              Site
            </h3>
            <ul className="space-y-3 text-sm">
              <li>
                <Link href="/" className="hover:text-accent transition-colors">
                  Início
                </Link>
              </li>
              <li>
                <Link
                  href="/imoveis?finalidade=alugar"
                  className="hover:text-accent transition-colors"
                >
                  Alugar
                </Link>
              </li>
              <li>
                <Link
                  href="/imoveis?finalidade=comprar"
                  className="hover:text-accent transition-colors"
                >
                  Comprar
                </Link>
              </li>
              <li>
                <Link href="/#sobre" className="hover:text-accent transition-colors">
                  Sobre
                </Link>
              </li>
            </ul>
          </div>

          {socials.length > 0 && (
            <div className="md:col-span-2">
              <h3 className="text-background/50 mb-5 text-[11px] font-medium tracking-[0.18em] uppercase">
                Redes
              </h3>
              <ul className="flex flex-wrap gap-3">
                {socials.map(([url, label]) => {
                  const Icon = SOCIAL_ICONS[label as keyof typeof SOCIAL_ICONS];
                  return (
                    <li key={label}>
                      <a
                        href={url ?? '#'}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={label}
                        className="border-background/20 hover:border-accent hover:text-accent flex h-10 w-10 items-center justify-center border transition-colors"
                      >
                        {Icon ? <Icon className="h-4 w-4" /> : <span className="text-xs">X</span>}
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>

        <div className="border-background/15 text-background/55 mt-16 flex flex-col gap-3 border-t pt-8 text-xs md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap gap-x-6 gap-y-1">
            <span>
              © {new Date().getFullYear()} {name}
            </span>
            {settings.company_creci && <span>CRECI {settings.company_creci}</span>}
            {settings.company_cnpj && <span>CNPJ {settings.company_cnpj}</span>}
          </div>
          <span className="text-background/40 tracking-wider uppercase">Imoby Whitelabel</span>
        </div>
      </div>
    </footer>
  );
}

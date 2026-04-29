import Link from 'next/link';
import Image from 'next/image';
import type { SiteSettings } from '@/lib/site-settings/get-site-settings';
import { siteFile } from '@/lib/storage/public-url';

const NAV = [
  { href: '/imoveis?finalidade=alugar', label: 'Alugar' },
  { href: '/imoveis?finalidade=comprar', label: 'Comprar' },
  { href: '/#sobre', label: 'Sobre' },
  { href: '/#contato', label: 'Contato' },
];

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  const name = settings.company_name || 'Imobiliária';
  const logoUrl = siteFile(settings.company_logo_path);
  return (
    <header className="border-border/60 bg-background/85 sticky top-0 z-40 border-b backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-10">
        <Link href="/" className="transition-opacity hover:opacity-70">
          {logoUrl ? (
            <Image
              src={logoUrl}
              alt={name}
              height={48}
              width={160}
              className="h-12 w-auto object-contain"
              unoptimized
            />
          ) : (
            <span className="font-display text-foreground text-2xl tracking-tight">{name}</span>
          )}
        </Link>
        <nav className="hidden items-center gap-10 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-foreground/80 hover:text-foreground text-[13px] font-medium tracking-wide uppercase transition-colors"
            >
              {item.label}
            </Link>
          ))}
        </nav>
        {settings.company_whatsapp && (
          <a
            href={`https://wa.me/${settings.company_whatsapp.replace(/\D/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-foreground text-background hover:bg-foreground/90 hidden px-6 py-3 text-xs font-medium tracking-wider uppercase transition-colors md:inline-flex"
          >
            Falar agora
          </a>
        )}
      </div>
    </header>
  );
}

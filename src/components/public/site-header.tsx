import Link from 'next/link';
import type { SiteSettings } from '@/lib/site-settings/get-site-settings';

export function SiteHeader({ settings }: { settings: SiteSettings }) {
  return (
    <header className="border-b bg-white">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <Link href="/" className="text-lg font-semibold">
          {settings.company_name || 'Imobiliária'}
        </Link>
        <nav className="flex gap-6 text-sm">
          <Link href="/">Início</Link>
          <Link href="/imoveis?finalidade=alugar">Alugar</Link>
          <Link href="/imoveis?finalidade=comprar">Comprar</Link>
          <Link href="/#sobre">Sobre</Link>
        </nav>
      </div>
    </header>
  );
}

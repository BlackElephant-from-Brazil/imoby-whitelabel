'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

const TABS = [
  { href: '/admin/conteudo/hero', label: 'Hero' },
  { href: '/admin/conteudo/sobre', label: 'Sobre' },
  { href: '/admin/conteudo/empresa', label: 'Empresa' },
  { href: '/admin/conteudo/redes-sociais', label: 'Redes sociais' },
  { href: '/admin/conteudo/seo', label: 'SEO' },
];

export function ConteudoTabs() {
  const pathname = usePathname();
  return (
    <nav className="border-border flex flex-wrap items-center gap-1 border-b">
      {TABS.map((tab) => {
        const active = pathname === tab.href;
        return (
          <Link
            key={tab.href}
            href={tab.href}
            className={cn(
              'relative -mb-px border-b-2 px-4 py-2.5 text-sm transition-colors',
              active
                ? 'border-foreground text-foreground font-medium'
                : 'text-foreground/55 hover:text-foreground border-transparent',
            )}
          >
            {tab.label}
          </Link>
        );
      })}
    </nav>
  );
}

'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Building2,
  Images,
  FileText,
  UserCog,
  type LucideIcon,
} from 'lucide-react';
import { cn } from '@/lib/utils';

type NavItem = { href: string; label: string; icon: LucideIcon };

const NAV: NavItem[] = [
  { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/imoveis', label: 'Imóveis', icon: Building2 },
  { href: '/admin/conteudo/hero', label: 'Conteúdo do site', icon: FileText },
  { href: '/admin/carrossel', label: 'Carrossel', icon: Images },
  { href: '/admin/conta', label: 'Conta', icon: UserCog },
];

export function AdminSidebar() {
  const pathname = usePathname();
  return (
    <aside className="bg-sidebar text-sidebar-foreground border-sidebar-border hidden w-60 shrink-0 flex-col border-r md:flex">
      <div className="border-sidebar-border flex h-16 items-center border-b px-5">
        <span className="font-display text-xl tracking-tight">Imoby</span>
        <span className="text-sidebar-foreground/50 ml-2 text-[10px] font-medium tracking-[0.18em] uppercase">
          Painel
        </span>
      </div>
      <nav className="flex-1 space-y-0.5 p-3">
        {NAV.map((item) => {
          const Icon = item.icon;
          const active =
            pathname === item.href || (item.href !== '/admin' && pathname.startsWith(item.href));
          return (
            <Link
              key={item.href}
              href={item.href}
              className={cn(
                'flex items-center gap-3 rounded-md px-3 py-2 text-sm transition-colors',
                active
                  ? 'bg-sidebar-accent text-sidebar-accent-foreground font-medium'
                  : 'text-sidebar-foreground/75 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground',
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
      <div className="border-sidebar-border text-sidebar-foreground/50 border-t p-4 text-[10px] tracking-[0.18em] uppercase">
        Imoby Whitelabel
      </div>
    </aside>
  );
}

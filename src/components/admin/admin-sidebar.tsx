import Link from 'next/link';

const NAV = [
  { href: '/admin', label: 'Dashboard' },
  { href: '/admin/imoveis', label: 'Imóveis' },
  { href: '/admin/conteudo/hero', label: 'Conteúdo do site' },
  { href: '/admin/carrossel', label: 'Carrossel' },
  { href: '/admin/conta', label: 'Conta' },
];

export function AdminSidebar() {
  return (
    <aside className="hidden w-56 shrink-0 border-r bg-white md:block">
      <div className="border-b px-4 py-4 text-base font-semibold">Painel</div>
      <nav className="flex flex-col gap-1 p-2 text-sm">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className="rounded px-3 py-2 hover:bg-slate-100">
            {item.label}
          </Link>
        ))}
      </nav>
    </aside>
  );
}

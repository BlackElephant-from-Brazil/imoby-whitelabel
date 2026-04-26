import { LogoutButton } from './logout-button';

type Props = { companyName: string };

export function AdminTopbar({ companyName }: Props) {
  return (
    <header className="flex h-14 items-center justify-between border-b bg-white px-4">
      <div className="text-sm font-medium">{companyName || 'Imobiliária'}</div>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-slate-500">logado como admin</span>
        <LogoutButton />
      </div>
    </header>
  );
}

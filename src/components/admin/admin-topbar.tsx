import { LogoutButton } from './logout-button';

type Props = { companyName: string };

export function AdminTopbar({ companyName }: Props) {
  return (
    <header className="bg-background border-border flex h-16 items-center justify-between border-b px-6">
      <div className="flex items-baseline gap-3">
        <span className="text-foreground/50 text-[10px] font-medium tracking-[0.18em] uppercase">
          Imobiliária
        </span>
        <span className="font-display text-base">{companyName || '—'}</span>
      </div>
      <div className="flex items-center gap-4">
        <span className="text-foreground/55 hidden text-xs sm:inline">logado como admin</span>
        <LogoutButton />
      </div>
    </header>
  );
}

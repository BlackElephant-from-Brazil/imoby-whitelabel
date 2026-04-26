import { LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function LogoutButton() {
  return (
    <form action="/admin/logout" method="post">
      <Button type="submit" variant="ghost" size="sm" className="gap-2 text-xs">
        <LogOut className="h-3.5 w-3.5" />
        Sair
      </Button>
    </form>
  );
}

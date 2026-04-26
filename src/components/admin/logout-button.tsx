import { Button } from '@/components/ui/button';

export function LogoutButton() {
  return (
    <form action="/admin/logout" method="post">
      <Button type="submit" variant="outline" size="sm">
        Sair
      </Button>
    </form>
  );
}
